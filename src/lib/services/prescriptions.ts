/**
 * Prescription service: the dispensing workflow.
 *
 * Moving a prescription to «تحویل شده» is a multi-table write (invoice, items,
 * stock, loyalty points, status), so it runs inside one transaction.
 */

import { db } from "@/db";
import {
  customers,
  medicines,
  prescriptionItems,
  prescriptions,
  saleItems,
  sales,
} from "@/db/schema";
import { tierFromPoints } from "@/lib/format";
import { and, desc, eq, inArray, sql } from "drizzle-orm";

export type PrescriptionItemInput = {
  medicineId: number;
  quantity: number;
  dosage?: string;
};

export const PRESCRIPTION_STATUSES = ["در انتظار", "آماده", "تحویل شده", "لغو شده"] as const;

export async function listPrescriptions(params: { status?: string; q?: string }) {
  const status = (params.status ?? "").trim();
  const q = (params.q ?? "").trim();

  const conditions = [];
  if (status) conditions.push(eq(prescriptions.status, status));
  if (q) conditions.push(sql`${customers.fullName} ilike ${`%${q}%`}`);

  const rows = await db
    .select({
      id: prescriptions.id,
      customerId: prescriptions.customerId,
      customerName: customers.fullName,
      customerPhone: customers.phone,
      doctorName: prescriptions.doctorName,
      doctorSpecialty: prescriptions.doctorSpecialty,
      insurance: prescriptions.insurance,
      status: prescriptions.status,
      notes: prescriptions.notes,
      totalAmount: prescriptions.totalAmount,
      issuedAt: prescriptions.issuedAt,
      createdAt: prescriptions.createdAt,
    })
    .from(prescriptions)
    .leftJoin(customers, eq(customers.id, prescriptions.customerId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(prescriptions.createdAt))
    .limit(200);

  const ids = rows.map((row) => row.id);
  const items = ids.length
    ? await db
        .select({
          id: prescriptionItems.id,
          prescriptionId: prescriptionItems.prescriptionId,
          medicineId: prescriptionItems.medicineId,
          quantity: prescriptionItems.quantity,
          dosage: prescriptionItems.dosage,
          unitPrice: prescriptionItems.unitPrice,
          medicineName: medicines.name,
        })
        .from(prescriptionItems)
        .leftJoin(medicines, eq(medicines.id, prescriptionItems.medicineId))
        .where(inArray(prescriptionItems.prescriptionId, ids))
    : [];

  return { prescriptions: rows, items };
}

export async function createPrescription(body: Record<string, unknown>) {
  const customerId = Number(body.customerId);
  const items = (Array.isArray(body.items) ? body.items : []) as PrescriptionItemInput[];
  if (!customerId || items.length === 0) return null;

  const meds = await db
    .select()
    .from(medicines)
    .where(inArray(medicines.id, items.map((item) => Number(item.medicineId))));
  const priceMap = new Map(meds.map((med) => [med.id, Number(med.price)]));

  let total = 0;
  for (const item of items) {
    total += (priceMap.get(Number(item.medicineId)) ?? 0) * (Number(item.quantity) || 1);
  }

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId));

  const [rx] = await db
    .insert(prescriptions)
    .values({
      customerId,
      doctorName: (body.doctorName as string) || null,
      doctorSpecialty: (body.doctorSpecialty as string) || null,
      insurance: (body.insurance as string) || customer?.insurance || "آزاد",
      status: (body.status as string) || "در انتظار",
      notes: (body.notes as string) || null,
      totalAmount: String(Math.round(total)),
      issuedAt: (body.issuedAt as string) || new Date().toISOString().slice(0, 10),
    })
    .returning();

  await db.insert(prescriptionItems).values(
    items.map((item) => ({
      prescriptionId: rx.id,
      medicineId: Number(item.medicineId),
      quantity: Number(item.quantity) || 1,
      dosage: item.dosage || null,
      unitPrice: String(priceMap.get(Number(item.medicineId)) ?? 0),
    })),
  );

  return rx;
}

export type PrescriptionPatch = {
  status?: string;
  notes?: string | null;
  doctorName?: string | null;
  paymentMethod?: string;
};

export async function updatePrescription(id: number, body: PrescriptionPatch) {
  const [existing] = await db.select().from(prescriptions).where(eq(prescriptions.id, id));
  if (!existing) return { found: false as const };

  const status = String(body.status ?? "");
  const isDispensing = status === "تحویل شده" && existing.status !== "تحویل شده";

  if (isDispensing) {
    const items = await db
      .select({
        medicineId: prescriptionItems.medicineId,
        quantity: prescriptionItems.quantity,
        unitPrice: prescriptionItems.unitPrice,
        name: medicines.name,
      })
      .from(prescriptionItems)
      .leftJoin(medicines, eq(medicines.id, prescriptionItems.medicineId))
      .where(eq(prescriptionItems.prescriptionId, id));

    const total = items.reduce(
      (acc, item) => acc + Number(item.unitPrice) * item.quantity,
      0,
    );
    const points = Math.round(total / 10000);

    await db.transaction(async (tx) => {
      const [sale] = await tx
        .insert(sales)
        .values({
          invoiceNo: `RX-${Date.now().toString().slice(-8)}`,
          customerId: existing.customerId,
          prescriptionId: id,
          totalAmount: String(Math.round(total)),
          discount: "0",
          finalAmount: String(Math.round(total)),
          paymentMethod: body.paymentMethod || "بیمه/کارتخوان",
          pointsEarned: points,
        })
        .returning();

      if (items.length) {
        await tx.insert(saleItems).values(
          items.map((item) => ({
            saleId: sale.id,
            medicineId: item.medicineId,
            medicineName: item.name ?? "—",
            quantity: item.quantity,
            unitPrice: String(item.unitPrice),
            lineTotal: String(Number(item.unitPrice) * item.quantity),
          })),
        );

        for (const item of items) {
          await tx
            .update(medicines)
            .set({ stock: sql`greatest(${medicines.stock} - ${item.quantity}, 0)` })
            .where(eq(medicines.id, item.medicineId));
        }
      }

      if (existing.customerId) {
        const [customer] = await tx
          .select()
          .from(customers)
          .where(eq(customers.id, existing.customerId));
        if (customer) {
          const newPoints = customer.loyaltyPoints + points;
          await tx
            .update(customers)
            .set({
              loyaltyPoints: newPoints,
              loyaltyTier: tierFromPoints(newPoints),
              totalSpent: String(Math.round(Number(customer.totalSpent) + total)),
              visitsCount: customer.visitsCount + 1,
              lastVisitAt: new Date(),
            })
            .where(eq(customers.id, customer.id));
        }
      }

      await tx.update(prescriptions).set({ status }).where(eq(prescriptions.id, id));
    });

    return { found: true as const, dispensed: true as const };
  }

  const patch: Record<string, unknown> = {};
  if (status) patch.status = status;
  if ("notes" in body) patch.notes = body.notes || null;
  if ("doctorName" in body) patch.doctorName = body.doctorName || null;

  if (Object.keys(patch).length === 0) {
    return { found: true as const, prescription: existing };
  }

  const [row] = await db
    .update(prescriptions)
    .set(patch)
    .where(eq(prescriptions.id, id))
    .returning();
  return { found: true as const, prescription: row };
}

export async function deletePrescription(id: number) {
  await db.delete(prescriptions).where(eq(prescriptions.id, id));
}
