/** Follow-up (interaction) service: queues, creation and completion. */

import { db } from "@/db";
import { customers, interactions } from "@/db/schema";
import { and, asc, eq, sql } from "drizzle-orm";

export type InteractionScope = "today" | "overdue" | "";

export async function listInteractions(params: {
  status?: string;
  scope?: string;
}) {
  const status = (params.status ?? "").trim();
  const scope = (params.scope ?? "").trim();

  const conditions = [];
  if (status) conditions.push(eq(interactions.status, status));
  if (scope === "today") conditions.push(sql`${interactions.dueDate} = current_date`);
  if (scope === "overdue") {
    conditions.push(
      sql`${interactions.dueDate} < current_date and ${interactions.status} = 'باز'`,
    );
  }

  return db
    .select({
      id: interactions.id,
      customerId: interactions.customerId,
      customerName: customers.fullName,
      customerPhone: customers.phone,
      type: interactions.type,
      subject: interactions.subject,
      message: interactions.message,
      dueDate: interactions.dueDate,
      status: interactions.status,
      assignedTo: interactions.assignedTo,
      createdAt: interactions.createdAt,
      completedAt: interactions.completedAt,
    })
    .from(interactions)
    .leftJoin(customers, eq(customers.id, interactions.customerId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(interactions.status), asc(interactions.dueDate))
    .limit(200);
}

export async function createInteraction(body: Record<string, unknown>) {
  if (!body.customerId || !body.subject) return null;

  const [row] = await db
    .insert(interactions)
    .values({
      customerId: Number(body.customerId),
      type: (body.type as string) || "تماس",
      subject: String(body.subject),
      message: (body.message as string) || null,
      dueDate: (body.dueDate as string) || new Date().toISOString().slice(0, 10),
      status: (body.status as string) || "باز",
      assignedTo: (body.assignedTo as string) || "دکتر سارا رضایی",
    })
    .returning();
  return row;
}

export async function updateInteraction(
  id: number,
  body: {
    status?: string;
    subject?: string;
    message?: string | null;
    dueDate?: string | null;
    assignedTo?: string;
  },
) {
  const patch: Record<string, unknown> = {};
  if (body.status) {
    patch.status = body.status;
    patch.completedAt = body.status === "انجام شد" ? new Date() : null;
  }
  if (body.subject !== undefined) patch.subject = body.subject;
  if (body.message !== undefined) patch.message = body.message || null;
  if (body.dueDate !== undefined) patch.dueDate = body.dueDate || null;
  if (body.assignedTo) patch.assignedTo = body.assignedTo;

  const [row] = await db
    .update(interactions)
    .set(patch)
    .where(eq(interactions.id, id))
    .returning();
  return row ?? null;
}

export async function deleteInteraction(id: number) {
  await db.delete(interactions).where(eq(interactions.id, id));
}
