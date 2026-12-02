/**
 * Customer domain services.
 *
 * `getCustomerProfile` serves server-rendered screens; the remaining functions
 * back the customer API routes. Queries live here so route handlers and screens
 * never touch Drizzle directly.
 */

import { db } from "@/db";
import {
  customers,
  interactions,
  medicines,
  prescriptionItems,
  prescriptions,
  saleItems,
  sales,
} from "@/db/schema";
import { tierFromPoints } from "@/lib/format";
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";

/* ----------------------------- read models ----------------------------- */

function isoOrNull(value: Date | string | null) {
  if (!value) return null;
  if (typeof value === "string") return value.slice(0, 10);
  return value.toISOString();
}

export async function getCustomerProfile(customerId: number) {
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId));
  if (!customer) return null;

  const customerSales = await db
    .select()
    .from(sales)
    .where(eq(sales.customerId, customerId))
    .orderBy(desc(sales.createdAt))
    .limit(15);

  const items = customerSales.length
    ? await db
        .select()
        .from(saleItems)
        .where(inArray(saleItems.saleId, customerSales.map((s) => s.id)))
    : [];

  const rxs = await db
    .select()
    .from(prescriptions)
    .where(eq(prescriptions.customerId, customerId))
    .orderBy(desc(prescriptions.createdAt));

  const rxItems = rxs.length
    ? await db
        .select({
          prescriptionId: prescriptionItems.prescriptionId,
          quantity: prescriptionItems.quantity,
          dosage: prescriptionItems.dosage,
          name: medicines.name,
        })
        .from(prescriptionItems)
        .leftJoin(medicines, eq(medicines.id, prescriptionItems.medicineId))
        .where(inArray(prescriptionItems.prescriptionId, rxs.map((r) => r.id)))
    : [];

  const follows = await db
    .select()
    .from(interactions)
    .where(eq(interactions.customerId, customerId))
    .orderBy(desc(interactions.createdAt));

  return { customer, customerSales, items, rxs, rxItems, follows };
}

/** Directory rows for the customers screen and collection API. */
export async function listCustomers(params: { q?: string; tier?: string }) {
  const q = (params.q ?? "").trim();
  const tier = (params.tier ?? "").trim();

  const filters = [];
  if (q) {
    const like = `%${q}%`;
    filters.push(
      or(
        sql`${customers.fullName} ilike ${like}`,
        sql`${customers.phone} ilike ${like}`,
        sql`coalesce(${customers.nationalCode}, '') ilike ${like}`,
      ),
    );
  }
  if (tier) filters.push(eq(customers.loyaltyTier, tier));

  const rows = await db
    .select()
    .from(customers)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(customers.createdAt))
    .limit(200);

  /* `date` columns come back as dates; normalise so the UI never shifts days. */
  return rows.map((row) => ({
    ...row,
    birthDate: isoOrNull(row.birthDate as Date | string | null),
    lastVisitAt: row.lastVisitAt ? row.lastVisitAt.toISOString() : null,
    createdAt: row.createdAt ? row.createdAt.toISOString() : null,
  }));
}

/* ------------------------------ use cases ------------------------------ */

const EDITABLE_FIELDS = [
  "fullName",
  "phone",
  "nationalCode",
  "gender",
  "birthDate",
  "address",
  "insurance",
  "insuranceNumber",
  "chronicConditions",
  "allergies",
  "notes",
] as const;

export type CustomerBody = Record<string, unknown>;

export async function createCustomer(body: CustomerBody) {
  const fullName = String(body.fullName ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  if (!fullName || !phone) return null;

  const points = Number(body.loyaltyPoints ?? 0) || 0;
  const [row] = await db
    .insert(customers)
    .values({
      fullName,
      phone,
      nationalCode: (body.nationalCode as string) || null,
      gender: (body.gender as string) || "زن",
      birthDate: (body.birthDate as string) || null,
      address: (body.address as string) || null,
      insurance: (body.insurance as string) || "آزاد",
      insuranceNumber: (body.insuranceNumber as string) || null,
      chronicConditions: (body.chronicConditions as string) || null,
      allergies: (body.allergies as string) || null,
      loyaltyPoints: points,
      loyaltyTier: tierFromPoints(points),
      smsOptIn: body.smsOptIn !== false,
      notes: (body.notes as string) || null,
    })
    .returning();

  return row;
}

export async function updateCustomer(id: number, body: CustomerBody) {
  const patch: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in body) patch[field] = body[field] || null;
  }
  if ("smsOptIn" in body) patch.smsOptIn = Boolean(body.smsOptIn);
  if ("loyaltyPoints" in body) {
    const points = Number(body.loyaltyPoints) || 0;
    patch.loyaltyPoints = points;
    patch.loyaltyTier = tierFromPoints(points);
  }

  if (Object.keys(patch).length === 0) {
    const [row] = await db.select().from(customers).where(eq(customers.id, id));
    return row ?? null;
  }

  const [row] = await db
    .update(customers)
    .set(patch)
    .where(eq(customers.id, id))
    .returning();
  return row ?? null;
}

export async function deleteCustomer(id: number) {
  await db.delete(customers).where(eq(customers.id, id));
}
