/**
 * Demo data seeding for local development and previews.
 *
 * `runSeed` is destructive (it truncates application tables) and is only meant
 * for development databases. `ensureSeeded` runs it lazily the first time a page
 * or API route touches an empty database.
 */

import { db } from "@/db";
import {
  campaigns,
  customers,
  interactions,
  medicines,
  prescriptionItems,
  prescriptions,
  saleItems,
  sales,
} from "@/db/schema";
import { sql } from "drizzle-orm";
import { tierFromPoints } from "@/lib/format";
import { CUSTOMERS, DOCTORS, MEDICINES, iso, rng, shift } from "./dataset";

/**
 * Rebuilds the demo dataset from deterministic sample records.
 * WARNING: this starts by truncating application tables; never run against production data.
 */
export async function runSeed() {
  await db.execute(
    sql`truncate table ${saleItems}, ${sales}, ${prescriptionItems}, ${prescriptions}, ${interactions}, ${campaigns}, ${medicines}, ${customers} restart identity cascade`,
  );

  const rand = rng(20260215);

  /* ------------------------------ داروها ------------------------------ */
  const medRows = await db
    .insert(medicines)
    .values(
      MEDICINES.map((m, i) => ({
        name: m[0],
        genericName: m[1],
        category: m[2],
        manufacturer: m[3],
        form: m[4],
        price: String(m[5]),
        stock: m[6],
        reorderLevel: m[7],
        expiryDate: iso(shift(m[8])),
        requiresPrescription: m[9],
        barcode: `62610${String(100000 + i * 37)}`,
      })),
    )
    .returning();

  /* ----------------------------- مشتریان ------------------------------ */
  const customerRows = await db
    .insert(customers)
    .values(
      CUSTOMERS.map((c, i) => {
        const points = Math.round(rand() * 2100);
        return {
          fullName: c[0],
          phone: c[1],
          nationalCode: String(1200000000 + i * 7654321),
          gender: c[2],
          birthDate: c[3],
          address: "تهران، خیابان ولیعصر، کوچه " + (i + 3),
          insurance: c[4],
          insuranceNumber: String(9900000 + i * 1234),
          chronicConditions: c[5],
          allergies: c[6],
          loyaltyTier: tierFromPoints(points),
          loyaltyPoints: points,
          smsOptIn: i % 7 !== 0,
          notes: c[7],
        };
      }),
    )
    .returning();

  /* ------------------------------ فروش -------------------------------- */
  type Totals = { spent: number; visits: number; last: Date | null };
  const totals = new Map<number, Totals>();

  /* ۱۵۰ فاکتور در ۱۸۰ روز، با وزن بیشتر برای هفته‌های اخیر تا روند نمودارها واقعی باشد */
  for (let i = 0; i < 150; i++) {
    const r = rand();
    const daysAgo = i < 2 ? 0 : Math.floor(Math.pow(r, 1.8) * 178) + 2;
    const createdAt = shift(-daysAgo);
    createdAt.setHours(9 + Math.floor(rand() * 11), Math.floor(rand() * 60), 0, 0);

    /* سه پرونده آخر عمداً کم‌تحرک‌اند تا گزارش «کاندید کمپین بازگشت» داده داشته باشد */
    const activeRows = customerRows.slice(0, customerRows.length - 3);
    const customer = activeRows[Math.floor(rand() * activeRows.length)];
    const itemCount = 1 + Math.floor(rand() * 4);
    const picked = new Set<number>();
    const items: {
      medicineId: number;
      medicineName: string;
      quantity: number;
      unitPrice: string;
      lineTotal: string;
    }[] = [];
    let total = 0;

    for (let k = 0; k < itemCount; k++) {
      const med = medRows[Math.floor(rand() * medRows.length)];
      if (picked.has(med.id)) continue;
      picked.add(med.id);
      const qty = 1 + Math.floor(rand() * 3);
      const unit = Number(med.price);
      const line = unit * qty;
      total += line;
      items.push({
        medicineId: med.id,
        medicineName: med.name,
        quantity: qty,
        unitPrice: String(unit),
        lineTotal: String(line),
      });
    }
    if (!items.length) continue;

    const discount = rand() > 0.72 ? Math.round((total * 0.1) / 1000) * 1000 : 0;
    const finalAmount = total - discount;
    const points = Math.round(finalAmount / 10000);

    const [sale] = await db
      .insert(sales)
      .values({
        invoiceNo: `INV-${14040000 + i}`,
        customerId: customer.id,
        totalAmount: String(total),
        discount: String(discount),
        finalAmount: String(finalAmount),
        paymentMethod: ["کارتخوان", "نقدی", "آنلاین", "اعتباری"][
          Math.floor(rand() * 4)
        ],
        pointsEarned: points,
        createdAt,
      })
      .returning();

    await db
      .insert(saleItems)
      .values(items.map((it) => ({ ...it, saleId: sale.id })));

    const prev = totals.get(customer.id) ?? { spent: 0, visits: 0, last: null };
    totals.set(customer.id, {
      spent: prev.spent + finalAmount,
      visits: prev.visits + 1,
      last: !prev.last || createdAt > prev.last ? createdAt : prev.last,
    });
  }

  /* رول‌آپ خرید برای سه پرونده کم‌تحرک که فاکتوری در بازه فروش ندارند */
  {
    const churned = customerRows.slice(-3);
    const gaps = [68, 94, 126];
    for (let ci = 0; ci < churned.length; ci++) {
      totals.set(churned[ci].id, {
        spent: Math.round((0.8 + rand() * 2.4) * 1_000_000),
        visits: 2 + Math.floor(rand() * 6),
        last: shift(-gaps[ci]),
      });
    }
  }

  for (const [customerId, t] of totals) {
    await db
      .update(customers)
      .set({
        totalSpent: String(Math.round(t.spent)),
        visitsCount: t.visits,
        lastVisitAt: t.last,
      })
      .where(sql`${customers.id} = ${customerId}`);
  }

  /* ----------------------------- نسخه‌ها ------------------------------- */
  const statuses = ["در انتظار", "آماده", "تحویل شده", "تحویل شده", "لغو شده"];
  for (let i = 0; i < 16; i++) {
    const customer = customerRows[Math.floor(rand() * customerRows.length)];
    const doctor = DOCTORS[Math.floor(rand() * DOCTORS.length)];
    const status = statuses[Math.floor(rand() * statuses.length)];
    const rxMeds = medRows.filter((m) => m.requiresPrescription);
    const items: {
      medicineId: number;
      quantity: number;
      dosage: string;
      unitPrice: string;
    }[] = [];
    let total = 0;
    const n = 1 + Math.floor(rand() * 3);
    const used = new Set<number>();
    for (let k = 0; k < n; k++) {
      const med = rxMeds[Math.floor(rand() * rxMeds.length)];
      if (used.has(med.id)) continue;
      used.add(med.id);
      const qty = 1 + Math.floor(rand() * 2);
      total += Number(med.price) * qty;
      items.push({
        medicineId: med.id,
        quantity: qty,
        dosage: ["هر ۸ ساعت یک عدد", "روزی یک عدد صبح ناشتا", "شب‌ها قبل خواب", "هر ۱۲ ساعت"][
          Math.floor(rand() * 4)
        ],
        unitPrice: String(med.price),
      });
    }
    if (!items.length) continue;

    const [rx] = await db
      .insert(prescriptions)
      .values({
        customerId: customer.id,
        doctorName: doctor[0],
        doctorSpecialty: doctor[1],
        insurance: customer.insurance,
        status,
        totalAmount: String(total),
        issuedAt: iso(shift(-Math.floor(rand() * 20))),
        notes: rand() > 0.6 ? "بیمه تکمیلی نیز اعمال شود" : null,
        createdAt: shift(-Math.floor(rand() * 20)),
      })
      .returning();

    await db
      .insert(prescriptionItems)
      .values(items.map((it) => ({ ...it, prescriptionId: rx.id })));
  }

  /* ---------------------------- پیگیری‌ها ------------------------------ */
  const followTypes = ["تماس", "پیامک", "تمدید دارو", "تبریک تولد", "مشاوره"];
  const subjects = [
    "یادآوری تمدید نسخه ماهانه",
    "پیگیری عوارض دارویی",
    "اطلاع‌رسانی رسیدن داروی سفارشی",
    "تبریک تولد و ارسال کد تخفیف",
    "مشاوره مصرف مکمل",
    "یادآوری تست قند خون",
  ];
  const followUpMessages: Record<string, string> = {
    "یادآوری تمدید نسخه ماهانه":
      "نسخه ماهانه شما در حال اتمام است؛ برای تمدید و تحویل دارو با داروخانه تماس بگیرید.",
    "پیگیری عوارض دارویی":
      "پس از شروع داروی جدید، وضعیت علائم و هرگونه عارضه را بررسی و در پرونده ثبت کنید.",
    "اطلاع‌رسانی رسیدن داروی سفارشی":
      "داروی سفارشی شما موجود شد؛ تا پایان هفته برای تحویل مراجعه کنید.",
    "تبریک تولد و ارسال کد تخفیف":
      "کد تخفیف تولد برای خرید بعدی فعال شد؛ در فاکتور بعدی اعمال می‌شود.",
    "مشاوره مصرف مکمل":
      "دوز و زمان مصرف مکمل‌ها را بازبینی و تداخل احتمالی را بررسی کنید.",
    "یادآوری تست قند خون":
      "زمان انجام تست قند خون و ارائه نتیجه برای تنظیم دوز دارو فرا رسیده است.",
  };

  /* دو پیگیری سررسید امروز برای نمایش صف کاری واقعی در داشبورد */
  const duePlan = [0, 0, 2, -1, -3, 5, 7, 1, -2, 4, 9, -6, 11, 3];

  await db.insert(interactions).values(
    duePlan.map((offset, i) => {
      const customer = customerRows[Math.floor(rand() * customerRows.length)];
      const subject = subjects[i % subjects.length];
      const done = i > 5 && rand() > 0.55;
      return {
        customerId: customer.id,
        type: followTypes[i % followTypes.length],
        subject,
        message: followUpMessages[subject] ?? "پیگیری وضعیت درمان و مصرف صحیح دارو.",
        dueDate: iso(shift(offset)),
        status: done ? "انجام شد" : "باز",
        assignedTo: ["دکتر سارا رضایی", "دکتر امین فرهادی", "خانم نیکو"][
          Math.floor(rand() * 3)
        ],
        completedAt: done ? shift(-1) : null,
      };
    }),
  );

  /* ----------------------------- کمپین‌ها ------------------------------ */
  await db.insert(campaigns).values([
    {
      title: "تخفیف ۲۰٪ مکمل‌های ویتامینی",
      channel: "پیامک",
      audience: "مشتریان طلایی",
      message: "مشتری گرامی، تا پایان هفته ۲۰٪ تخفیف روی تمام مکمل‌ها. داروخانه مهر",
      status: "ارسال شده",
      scheduledFor: iso(shift(-6)),
      sentCount: 412,
    },
    {
      title: "یادآوری واکسن آنفولانزا",
      channel: "پیامک",
      audience: "بیماران مزمن",
      message: "واکسن آنفولانزا موجود شد. جهت رزرو با داروخانه مهر تماس بگیرید.",
      status: "زمان‌بندی شده",
      scheduledFor: iso(shift(4)),
      sentCount: 0,
    },
    {
      title: "باشگاه مشتریان - امتیاز دو برابر",
      channel: "پیامک",
      audience: "همه مشتریان",
      message: "این هفته امتیاز خریدهای شما دو برابر محاسبه می‌شود.",
      status: "پیش‌نویس",
      scheduledFor: iso(shift(9)),
      sentCount: 0,
    },
    {
      title: "پیگیری بیماران دیابتی",
      channel: "تماس",
      audience: "بیماران دیابتی",
      message: "تماس جهت بررسی روند مصرف انسولین و نوار تست.",
      status: "ارسال شده",
      scheduledFor: iso(shift(-14)),
      sentCount: 63,
    },
  ]);

  return { customers: customerRows.length, medicines: medRows.length };
}

let seedPromise: Promise<unknown> | null = null;

/** Ensures demo records exist for local previews; see runSeed before changing this flow. */
export async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const res = await db.execute<{ count: string }>(
        sql`select count(*)::text as count from ${customers}`,
      );
      const count = Number(res.rows?.[0]?.count ?? "0");
      if (count === 0) await runSeed();
    } catch {
      seedPromise = null;
    }
  })();
  return seedPromise;
}
