"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { RosterError, cancelInvite, createInvite, reassignClient, setInvitationId, updateClient } from "@/lib/clients-repo";
import { getViewer, isLive } from "@/lib/live";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

async function run(fn: () => Promise<string | void>): Promise<ActionResult> {
  if (!isLive()) return { ok: false, error: "Sign-in and the database aren't set up yet." };
  try {
    const message = await fn();
    revalidatePath("/method/clients", "layout");
    return { ok: true, message: message || undefined };
  } catch (e) {
    if (e instanceof RosterError) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

async function requireViewer() {
  const v = await getViewer();
  if (!v) throw new RosterError("Please sign in again.");
  return v;
}

/** Coach invites a client: roster row + Clerk invitation email (role: client). */
export async function inviteClient(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(async () => {
    const v = await requireViewer();
    const db = getDb();
    const row = await createInvite(db, v, {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      stage: String(form.get("stage") ?? "Single"),
    });
    const h = await headers();
    const origin = h.get("origin") ?? `https://${h.get("host")}`;
    try {
      const inv = await (await clerkClient()).invitations.createInvitation({
        emailAddress: row.email,
        publicMetadata: { role: "client", clientRecordId: row.id },
        redirectUrl: `${origin}/sign-up`,
        notify: true,
      });
      await setInvitationId(db, row.id, inv.id);
    } catch (e) {
      // Don't leave a roster row behind if the invitation couldn't be sent.
      await cancelInvite(db, v, row.id).catch(() => {});
      console.error(e);
      throw new RosterError("Couldn't send the invitation. Check the email and try again.");
    }
    return `Invitation sent to ${row.email}.`;
  });
}

/** Coach cancels a pending invite (also revokes the Clerk invitation). */
export async function cancelInviteAction(id: string): Promise<ActionResult> {
  return run(async () => {
    const invitationId = await cancelInvite(getDb(), await requireViewer(), id);
    if (invitationId) await (await clerkClient()).invitations.revokeInvitation(invitationId).catch(() => {});
    return "Invitation cancelled.";
  });
}

/** Coach updates stage, current lesson, identity and note. */
export async function updateClientAction(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(async () => {
    await updateClient(getDb(), await requireViewer(), id, {
      stage: String(form.get("stage")),
      currentLesson: Number(form.get("currentLesson")),
      identity: String(form.get("identity")),
      note: String(form.get("note") ?? ""),
    });
    return "Saved.";
  });
}

/** Admin moves a client to another coach. */
export async function reassignClientAction(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(async () => {
    await reassignClient(getDb(), await requireViewer(), id, String(form.get("coachUserId")));
    return "Client reassigned.";
  });
}
