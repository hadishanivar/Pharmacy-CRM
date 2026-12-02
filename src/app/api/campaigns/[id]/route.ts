/** Campaign item API: update a campaign or mark it as sent. */

import { notFound, ok, readJson } from "@/lib/http/api";
import { deleteCampaign, updateCampaign } from "@/lib/services/campaigns";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = await readJson(request);
  const result = await updateCampaign(Number(id), {
    action: body.action ? String(body.action) : undefined,
    title: body.title !== undefined ? String(body.title) : undefined,
    channel: body.channel !== undefined ? String(body.channel) : undefined,
    audience: body.audience !== undefined ? String(body.audience) : undefined,
    message: body.message !== undefined ? String(body.message) : undefined,
    status: body.status !== undefined ? String(body.status) : undefined,
    scheduledFor:
      body.scheduledFor !== undefined ? ((body.scheduledFor as string) ?? null) : undefined,
  });
  if (!result) return notFound("کمپین یافت نشد");
  if ("sentCount" in result) {
    return ok({ campaign: result.campaign, sentCount: result.sentCount });
  }
  return ok({ campaign: result.campaign });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  await deleteCampaign(Number(id));
  return ok({ ok: true });
}
