/** Customer collection API: search/filter customers and create customer records. */

import { ensureSeeded } from "@/lib/seed";
import { badRequest, ok, readJson, serverError } from "@/lib/http/api";
import { createCustomer, listCustomers } from "@/lib/services/customers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded();
  const { searchParams } = new URL(request.url);
  const rows = await listCustomers({
    q: searchParams.get("q") ?? undefined,
    tier: searchParams.get("tier") ?? undefined,
  });
  return ok({ customers: rows });
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body.fullName || !body.phone) {
    return badRequest("نام و شماره موبایل الزامی است");
  }
  try {
    const customer = await createCustomer(body);
    if (!customer) return badRequest("نام و شماره موبایل الزامی است");
    return ok({ customer });
  } catch {
    return serverError("ثبت مشتری ناموفق بود");
  }
}
