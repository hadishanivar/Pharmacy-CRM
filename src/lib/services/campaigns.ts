/** Campaign service: list campaigns, size their audiences and send them. */

import { db } from "@/db";
import { campaigns, customers } from "@/db/schema";
import { AUDIENCES, optInFilter } from "@/lib/domain/audiences";
import { desc, eq, sql } from "drizzle-orm";

export async function listCampaigns() {
  const rows = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));

  const counts: Record<string, number> = {};
  for (const audience of AUDIENCES) {
    const res = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(customers)
      .where(optInFilter(audience));
    counts[audience] = Number(res[0]?.c ?? 0);
  }

  return { campaigns: rows, audiences: AUDIENCES, audienceCounts: counts };
}

export async function createCampaign(body: Record<string, unknown>) {
  const title = String(body.title ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (!title || !message) return null;

  const [row] = await db
    .insert(campaigns)
    .values({
      title,
      message,
      channel: (body.channel as string) || "پیامک",
      audience: (body.audience as string) || "همه مشتریان",
      status: (body.status as string) || "پیش‌نویس",
      scheduledFor: (body.scheduledFor as string) || null,
    })
    .returning();
  return row;
}

export type CampaignUpdate = {
  action?: string;
  title?: string;
  channel?: string;
  audience?: string;
  message?: string;
  status?: string;
  scheduledFor?: string | null;
};

/** Returns `null` when the campaign does not exist. */
export async function updateCampaign(id: number, body: CampaignUpdate) {
  const [existing] = await db.select().from(campaigns).where(eq(campaigns.id, id));
  if (!existing) return null;

  if (body.action === "send") {
    const res = await db
      .select({ c: sql<string>`count(*)::text` })
      .from(customers)
      .where(optInFilter(existing.audience));
    const sentCount = Number(res[0]?.c ?? 0);
    const [row] = await db
      .update(campaigns)
      .set({ status: "ارسال شده", sentCount })
      .where(eq(campaigns.id, id))
      .returning();
    return { campaign: row, sentCount };
  }

  const patch: Record<string, unknown> = {};
  for (const field of ["title", "channel", "audience", "message", "status"] as const) {
    if (body[field] !== undefined) patch[field] = body[field];
  }
  if (body.scheduledFor !== undefined) patch.scheduledFor = body.scheduledFor || null;

  const [row] = await db
    .update(campaigns)
    .set(patch)
    .where(eq(campaigns.id, id))
    .returning();
  return { campaign: row };
}

export async function deleteCampaign(id: number) {
  await db.delete(campaigns).where(eq(campaigns.id, id));
}
