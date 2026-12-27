import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema/users";
import { syncClerkUser } from "@/lib/server/account";

export async function POST(request: NextRequest) {
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET) return Response.json({ error: "Webhook is not configured." }, { status: 503 });
  let event: Awaited<ReturnType<typeof verifyWebhook>>;
  try { event = await verifyWebhook(request); }
  catch { return Response.json({ error: "Invalid webhook signature." }, { status: 400 }); }
  try {
    if (event.type === "user.deleted" && event.data.id) {
      await getDb().delete(users).where(eq(users.clerkId, event.data.id));
    } else if (event.type === "user.created" || event.type === "user.updated") {
      const client = await clerkClient();
      try { await syncClerkUser(await client.users.getUser(event.data.id)); }
      catch (error) { if ((error as { status?: number }).status !== 404) throw error; }
    }
    return Response.json({ received: true });
  } catch { return Response.json({ error: "User synchronization failed." }, { status: 500 }); }
}
