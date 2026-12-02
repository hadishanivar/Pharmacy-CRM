/** Customer detail API: read a profile, update fields, or delete a record. */

import { badRequest, notFound, ok, readJson } from "@/lib/http/api";
import {
  deleteCustomer,
  getCustomerProfile,
  updateCustomer,
} from "@/lib/services/customers";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const profile = await getCustomerProfile(Number(id));
  if (!profile) return notFound("مشتری یافت نشد");

  // The legacy payload exposes the most recent sale's line items.
  const lastSaleItems = profile.items.filter(
    (item) => item.saleId === profile.customerSales[0]?.id,
  );

  return ok({
    customer: profile.customer,
    sales: profile.customerSales,
    lastSaleItems,
    prescriptions: profile.rxs,
    interactions: profile.follows,
  });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = await readJson(request);
  const customer = await updateCustomer(Number(id), body);
  if (!customer) return badRequest("مشتری یافت نشد");
  return ok({ customer });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  await deleteCustomer(Number(id));
  return ok({ ok: true });
}
