/**
 * Sales (point of sale) service.
 *
 * Recording a sale touches four tables; the write path keeps them in a single
 * transaction so an invoice never exists without its lines, stock movement and
 * loyalty update.
 */

import { db } from "@/db";
import { customers, medicines, saleItems, sales } from "@/db/schema";
import { tierFromPoints } from "@/lib/format";
import { desc, eq, inArray, sql } from "drizzle-orm";

export type SaleLineInput = { medicineId: number; quantity: number };

export async function listSales(limit = 60) {
  const rows = await db
    .select({
      id: sales.id,
      invoiceNo: sales.invoiceNo,
      customerId: sales.customerId,
      customerName: customers.fullName,
      totalAmount: sales.totalAmount,
      discount: sales.discount,
      finalAmount: sales.finalAmount,
      paymentMethod: sales.paymentMethod,
      pointsEarned: sales.pointsEarned,
      createdAt: sales.createdAt,
    })
    .from(sales)
    .leftJoin(customers, eq(customers.id, sales.customerId))
    .orderBy(desc(sales.createdAt))
    .limit(limit);

  const ids = rows.map((row) => row.id);
  const items = ids.length
    ? await db.select().from(saleItems).where(inArray(saleItems.saleId, ids))
    : [];

  return { sales: rows, items };
}

export type CheckoutInput = {
  customerId?: number | null;
  discount?: unknown;
  paymentMethod?: unknown;
  items: SaleLineInput[];
};

export async function checkout(input: CheckoutInput) {
  const items = input.items
    .map((item) => ({
      medicineId: Number(item.medicineId),
      quantity: Math.max(1, Number(item.quantity) || 1),
    }))
    .filter((item) => Number.isFinite(item.medicineId));

  if (items.length === 0) return null;

  const meds = await db
    .select()
    .from(medicines)
    .where(inArray(medicines.id, items.map((item) => item.medicineId)));
  const medMap = new Map(meds.map((med) => [med.id, med]));

  let total = 0;
  const lines = items.map((item) => {
    const med = medMap.get(item.medicineId);
    const unitPrice = Number(med?.price ?? 0);
    total += unitPrice * item.quantity;
    return {
      medicineId: item.medicineId,
      medicineName: med?.name ?? "—",
      quantity: item.quantity,
      unitPrice: String(unitPrice),
      lineTotal: String(unitPrice * item.quantity),
    };
  });

  const discount = Math.round(Number(input.discount) || 0);
  const finalAmount = Math.max(total - discount, 0);
  const points = Math.round(finalAmount / 10000);
  const customerId = input.customerId ? Number(input.customerId) : null;

  const saleId = await db.transaction(async (tx) => {
    const [sale] = await tx
      .insert(sales)
      .values({
        invoiceNo: `INV-${Date.now().toString().slice(-8)}`,
        customerId,
        totalAmount: String(Math.round(total)),
        discount: String(discount),
        finalAmount: String(finalAmount),
        paymentMethod: (input.paymentMethod as string) || "کارتخوان",
        pointsEarned: customerId ? points : 0,
      })
      .returning();

    await tx.insert(saleItems).values(lines.map((line) => ({ ...line, saleId: sale.id })));

    for (const line of lines) {
      await tx
        .update(medicines)
        .set({ stock: sql`greatest(${medicines.stock} - ${line.quantity}, 0)` })
        .where(eq(medicines.id, line.medicineId));
    }

    if (customerId) {
      const [customer] = await tx
        .select()
        .from(customers)
        .where(eq(customers.id, customerId));
      if (customer) {
        const newPoints = customer.loyaltyPoints + points;
        await tx
          .update(customers)
          .set({
            loyaltyPoints: newPoints,
            loyaltyTier: tierFromPoints(newPoints),
            totalSpent: String(Math.round(Number(customer.totalSpent) + finalAmount)),
            visitsCount: customer.visitsCount + 1,
            lastVisitAt: new Date(),
          })
          .where(eq(customers.id, customerId));
      }
    }

    return sale.id;
  });

  return { saleId, finalAmount, points };
}
