/** Prescription collection API: list prescriptions with items, and create one. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { createPrescription, listPrescriptions } from "@/lib/services/prescriptions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(request.url);
  return ok(
    await listPrescriptions({
      status: searchParams.get("status") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    }),
  );
}

export async function POST(request: Request) {
  const body = await readJson(request);
  try {
    const prescription = await createPrescription(body);
    if (!prescription) {
      return badRequest("انتخاب مشتری و حداقل یک قلم دارو الزامی است");
    }
    return ok({ prescription });
  } catch {
    return serverError("ثبت نسخه ناموفق بود");
  }
}
