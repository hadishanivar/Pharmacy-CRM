/** Campaign collection API: list campaigns with audience sizes, and create one. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { createCampaign, listCampaigns } from "@/lib/services/campaigns";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  return ok(await listCampaigns());
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.title || !body.message) {
    return badRequest("عنوان و متن پیام الزامی است");
  }
  try {
    const campaign = await createCampaign(body);
    if (!campaign) return badRequest("عنوان و متن پیام الزامی است");
    return ok({ campaign });
  } catch {
    return serverError("ثبت کمپین ناموفق بود");
  }
}
