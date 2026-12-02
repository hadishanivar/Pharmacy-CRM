/** Follow-up collection API: list the queue and create reminders. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { createInteraction, listInteractions } from "@/lib/services/interactions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(request.url);
  const rows = await listInteractions({
    status: searchParams.get("status") ?? undefined,
    scope: searchParams.get("scope") ?? undefined,
  });
  return ok({ interactions: rows });
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.customerId || !body.subject) {
    return badRequest("انتخاب مشتری و عنوان پیگیری الزامی است");
  }
  try {
    const interaction = await createInteraction(body);
    if (!interaction) return badRequest("انتخاب مشتری و عنوان پیگیری الزامی است");
    return ok({ interaction });
  } catch {
    return serverError("ثبت پیگیری ناموفق بود");
  }
}
