/** Medicine collection API: search inventory and create medicine records. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { createMedicine, listMedicines } from "@/lib/services/medicines";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(request.url);
  const data = await listMedicines({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    filter: searchParams.get("filter") ?? undefined,
  });
  return ok(data);
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.name) return badRequest("نام دارو الزامی است");
  try {
    const medicine = await createMedicine(body);
    if (!medicine) return badRequest("نام دارو الزامی است");
    return ok({ medicine });
  } catch {
    return serverError("ثبت دارو ناموفق بود");
  }
}
