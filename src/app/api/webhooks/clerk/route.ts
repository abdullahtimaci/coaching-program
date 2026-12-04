// Clerk -> portal database user sync.
// Clerk dashboard > Webhooks > Add endpoint: <site>/api/webhooks/clerk,
// events user.created, user.updated, user.deleted. Signing secret -> CLERK_WEBHOOK_SIGNING_SECRET.
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { parseRole } from "@/lib/access";

export async function POST(req: NextRequest) {
  let evt;
  try {
    evt = await verifyWebhook(req);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const db = getDb();
  const { users } = schema;

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const u = evt.data;
    const email = u.email_addresses.find((e) => e.id === u.primary_email_address_id)?.email_address ?? null;
    const row = {
      clerkUserId: u.id,
      role: parseRole(u.public_metadata?.role, "client"),
      name: [u.first_name, u.last_name].filter(Boolean).join(" ") || null,
      email,
    };
    await db.insert(users).values(row).onConflictDoUpdate({
      target: users.clerkUserId,
      set: { role: row.role, name: row.name, email: row.email },
    });
  } else if (evt.type === "user.deleted" && evt.data.id) {
    await db.delete(users).where(eq(users.clerkUserId, evt.data.id));
  }

  return new Response("ok");
}
