/** Prescription item API: move a prescription through its workflow. */

import { notFound, ok, readJson } from "@/lib/http/api";
import { deletePrescription, updatePrescription } from "@/lib/services/prescriptions";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = await readJson(request);
  const result = await updatePrescription(Number(id), {
    status: body.status ? String(body.status) : undefined,
    notes: "notes" in body ? ((body.notes as string) ?? null) : undefined,
    doctorName: "doctorName" in body ? ((body.doctorName as string) ?? null) : undefined,
    paymentMethod: body.paymentMethod ? String(body.paymentMethod) : undefined,
  });

  if (!result.found) return notFound("نسخه یافت نشد");
  if (result.dispensed) return ok({ ok: true, dispensed: true });
  return ok({ prescription: result.prescription });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  await deletePrescription(Number(id));
  return ok({ ok: true });
}
