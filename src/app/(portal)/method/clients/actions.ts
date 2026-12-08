"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { RosterError, cancelInvite, createInvite, reassignClient, setInvitationId, updateClient } from "@/lib/clients-repo";
import { createCoupleInvite } from "@/lib/couples-repo";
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

/** Sends the Clerk invitation for one roster row (role: client) and records its ID. */
async function sendInvitation(db: ReturnType<typeof getDb>, row: { id: string; email: string }) {
  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const inv = await (await clerkClient()).invitations.createInvitation({
    emailAddress: row.email,
    publicMetadata: { role: "client", clientRecordId: row.id },
    redirectUrl: `${origin}/sign-up`,
    notify: true,
  });
  await setInvitationId(db, row.id, inv.id);
  return inv.id;
}

/**
 * Coach invites a client: roster row + Clerk invitation email (role: client).
 * Stage "Couple" invites both partners and links them as a couple (Couples Program).
 */
export async function inviteClient(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(async () => {
    const v = await requireViewer();
    const db = getDb();
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const stage = String(form.get("stage") ?? "Single");

    if (stage === "Couple") {
      const partner = { name: String(form.get("partnerName") ?? ""), email: String(form.get("partnerEmail") ?? "") };
      if (!partner.name.trim() || !partner.email.trim()) throw new RosterError("Add the partner's name and email for a couple.");
      const { a, b } = await createCoupleInvite(db, v, { name, email }, partner);
      const sent: string[] = [];
      try {
        for (const row of [a, b]) sent.push(await sendInvitation(db, row));
      } catch (e) {
        // Don't leave a half-invited couple behind.
        const client = await clerkClient();
        for (const id of sent) await client.invitations.revokeInvitation(id).catch(() => {});
        for (const row of [a, b]) await cancelInvite(db, v, row.id).catch(() => {});
        console.error(e);
        throw new RosterError("Couldn't send the invitations. Check both emails and try again.");
      }
      return `Invitations sent to ${a.email} and ${b.email}.`;
    }

    const row = await createInvite(db, v, { name, email, stage });
    try {
      await sendInvitation(db, row);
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
    const invitationIds = await cancelInvite(getDb(), await requireViewer(), id);
    const client = await clerkClient();
    for (const inv of invitationIds) await client.invitations.revokeInvitation(inv).catch(() => {});
    return invitationIds.length > 1 ? "Both partners' invitations cancelled." : "Invitation cancelled.";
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

/**
 * Admin moves a client to another coach, after the confirmation step. The coach the admin saw
 * is checked on the server so a stale page can't move the client twice. Logged.
 */
export async function reassignClientAction(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  return run(async () => {
    const moved = await reassignClient(
      getDb(), await requireViewer(), id, String(form.get("coachUserId")), String(form.get("expectedCoachUserId")),
    );
    return moved > 1 ? "Both partners reassigned. Logged." : "Client reassigned. Logged.";
  });
}
