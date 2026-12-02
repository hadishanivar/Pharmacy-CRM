/** Follow-up item API: edit or delete an interaction. */

import { notFound, ok, readJson } from "@/lib/http/api";
import { deleteInteraction, updateInteraction } from "@/lib/services/interactions";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const body = await readJson(request);
  const interaction = await updateInteraction(Number(id), {
    status: body.status ? String(body.status) : undefined,
    subject: body.subject !== undefined ? String(body.subject) : undefined,
    message: body.message !== undefined ? ((body.message as string) ?? null) : undefined,
    dueDate: body.dueDate !== undefined ? ((body.dueDate as string) ?? null) : undefined,
    assignedTo: body.assignedTo ? String(body.assignedTo) : undefined,
  });
  if (!interaction) return notFound("پیگیری یافت نشد");
  return ok({ interaction });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  await deleteInteraction(Number(id));
  return ok({ ok: true });
}
