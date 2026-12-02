/** Medicine inventory service: search, create, edit, stock adjustment and delete. */

import { db } from "@/db";
import { medicines } from "@/db/schema";
import { and, asc, eq, or, sql } from "drizzle-orm";

export type MedicineBody = Record<string, unknown>;

export async function listMedicines(params: {
  q?: string;
  category?: string;
  filter?: string;
}) {
  const q = (params.q ?? "").trim();
  const category = (params.category ?? "").trim();
  const filter = (params.filter ?? "").trim();

  const conditions = [];
  if (q) {
    const like = `%${q}%`;
    conditions.push(
      or(
        sql`${medicines.name} ilike ${like}`,
        sql`coalesce(${medicines.genericName}, '') ilike ${like}`,
        sql`coalesce(${medicines.barcode}, '') ilike ${like}`,
      ),
    );
  }
  if (category) conditions.push(eq(medicines.category, category));
  if (filter === "low")
    conditions.push(sql`${medicines.stock} <= ${medicines.reorderLevel}`);
  if (filter === "expiring")
    conditions.push(sql`${medicines.expiryDate} <= current_date + interval '180 days'`);

  const rows = await db
    .select()
    .from(medicines)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(medicines.name))
    .limit(400);

  const categories = await db
    .selectDistinct({ category: medicines.category })
    .from(medicines)
    .orderBy(asc(medicines.category));

  return { medicines: rows, categories: categories.map((c) => c.category) };
}

export async function createMedicine(body: MedicineBody) {
  const name = String(body.name ?? "").trim();
  if (!name) return null;

  const [row] = await db
    .insert(medicines)
    .values({
      name,
      genericName: (body.genericName as string) || null,
      category: (body.category as string) || "عمومی",
      manufacturer: (body.manufacturer as string) || null,
      form: (body.form as string) || "قرص",
      price: String(Math.round(Number(body.price) || 0)),
      stock: Number(body.stock) || 0,
      reorderLevel: Number(body.reorderLevel) || 20,
      expiryDate: (body.expiryDate as string) || null,
      requiresPrescription: Boolean(body.requiresPrescription),
      barcode: (body.barcode as string) || null,
    })
    .returning();
  return row;
}

const EDITABLE_FIELDS = [
  "name",
  "genericName",
  "category",
  "manufacturer",
  "form",
  "barcode",
  "expiryDate",
] as const;

export async function updateMedicine(id: number, body: MedicineBody) {
  if (typeof body.addStock === "number") {
    const [row] = await db
      .update(medicines)
      .set({ stock: sql`${medicines.stock} + ${Math.round(body.addStock)}` })
      .where(eq(medicines.id, id))
      .returning();
    return row ?? null;
  }

  const patch: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in body) patch[field] = body[field] || null;
  }
  if ("price" in body) patch.price = String(Math.round(Number(body.price) || 0));
  if ("stock" in body) patch.stock = Number(body.stock) || 0;
  if ("reorderLevel" in body) patch.reorderLevel = Number(body.reorderLevel) || 0;
  if ("requiresPrescription" in body)
    patch.requiresPrescription = Boolean(body.requiresPrescription);

  const [row] = await db
    .update(medicines)
    .set(patch)
    .where(eq(medicines.id, id))
    .returning();
  return row ?? null;
}

/** Returns false when the medicine is referenced by invoices/stock history. */
export async function deleteMedicine(id: number) {
  try {
    await db.delete(medicines).where(eq(medicines.id, id));
    return true;
  } catch {
    return false;
  }
}
