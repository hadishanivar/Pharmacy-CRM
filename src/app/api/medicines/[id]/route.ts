/** Medicine item API: edit medicine data, adjust stock, or delete an unused medicine. */

import { badRequest, notFound, ok, readJson } from "@/lib/http/api";
import { deleteMedicine, updateMedicine } from "@/lib/services/medicines";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = await readJson(request);
  const medicine = await updateMedicine(Number(id), body);
  if (!medicine) return notFound("دارو یافت نشد");
  return ok({ medicine });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const removed = await deleteMedicine(Number(id));
  if (!removed) {
    return badRequest("این دارو در فاکتورها استفاده شده و قابل حذف نیست");
  }
  return ok({ ok: true });
}
