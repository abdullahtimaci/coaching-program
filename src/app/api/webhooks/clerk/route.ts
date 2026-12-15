// Clerk -> portal database user sync.
// Clerk dashboard > Webhooks > Add endpoint: <site>/api/webhooks/clerk,
// events user.created, user.updated, user.deleted. Signing secret -> CLERK_WEBHOOK_SIGNING_SECRET.
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getDb, schema } from "@/db";
import { parseRole } from "@/lib/access";
import { linkClientAccount, upsertUser } from "@/lib/clients-repo";

export async function POST(req: NextRequest) {
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const db = getDb();

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const u = evt.data;
    const email = u.email_addresses.find((e) => e.id === u.primary_email_address_id)?.email_address ?? null;
    const role = parseRole(u.public_metadata?.role, "client");
    await upsertUser(db, {
      clerkUserId: u.id,
      role,
      name: [u.first_name, u.last_name].filter(Boolean).join(" ") || null,
      email,
    });
    // An invited client just signed up: attach them to their coach's roster row.
    if (evt.type === "user.created" && role === "client") {
      await linkClientAccount(db, { clerkUserId: u.id, email, clientRecordId: u.public_metadata?.clientRecordId });
    }
  } else if (evt.type === "user.deleted" && evt.data.id) {
    await db.delete(schema.users).where(eq(schema.users.clerkUserId, evt.data.id));
  }

  return new Response("ok");
}
