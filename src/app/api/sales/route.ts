/** Sales API: list recent invoices and record a new sale. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { checkout, listSales } from "@/lib/services/sales";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  return ok(await listSales());
}

export async function POST(request: Request) {
  const body = await readJson(request);
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) return badRequest("سبد فروش خالی است");

  try {
    const result = await checkout({
      customerId: body.customerId ? Number(body.customerId) : null,
      discount: body.discount,
      paymentMethod: body.paymentMethod,
      items: items as { medicineId: number; quantity: number }[],
    });
    if (!result) return badRequest("سبد فروش خالی است");
    return ok({ ok: true, ...result });
  } catch {
    return serverError("ثبت فاکتور ناموفق بود");
  }
}
