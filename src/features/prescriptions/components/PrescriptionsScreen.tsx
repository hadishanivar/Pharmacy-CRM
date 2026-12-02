/** Prescription workflow screen for reviewing and processing prescriptions. */

"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui/primitives";
import { faDate, faNumber, statusTone, toman } from "@/lib/format";
import PrescriptionFormModal from "@/features/prescriptions/components/PrescriptionFormModal";
import {
  DOSAGES,
  EMPTY_PRESCRIPTION_FORM,
  STATUSES,
  type PrescriptionForm,
} from "@/features/prescriptions/constants";
import { useApiResource } from "@/hooks/use-api-resource";
import { api } from "@/lib/api/client";
import type {
  CustomerDto,
  MedicineDto,
  PrescriptionCartItem,
  PrescriptionDto,
  PrescriptionItemDto,
} from "@/lib/api/types";

type PrescriptionListPayload = {
  prescriptions: PrescriptionDto[];
  items: PrescriptionItemDto[];
};
type CustomerListPayload = { customers: CustomerDto[] };
type MedicineListPayload = { medicines: MedicineDto[] };

const EMPTY_PRESCRIPTIONS: PrescriptionDto[] = [];
const EMPTY_ITEMS: PrescriptionItemDto[] = [];
const EMPTY_CUSTOMERS: CustomerDto[] = [];
const EMPTY_MEDICINES: MedicineDto[] = [];

export default function PrescriptionsScreen() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<PrescriptionForm>({ ...EMPTY_PRESCRIPTION_FORM });
  const [cart, setCart] = useState<PrescriptionCartItem[]>([]);
  const [pick, setPick] = useState("");

  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);

  const { data, loading, refresh } = useApiResource<PrescriptionListPayload>(
    `/api/prescriptions?${params.toString()}`,
    { delay: 250 },
  );
  const customerQuery = useApiResource<CustomerListPayload>("/api/customers");
  const medicineQuery = useApiResource<MedicineListPayload>("/api/medicines");

  const rows = data?.prescriptions ?? EMPTY_PRESCRIPTIONS;
  const items = data?.items ?? EMPTY_ITEMS;
  const customers = customerQuery.data?.customers ?? EMPTY_CUSTOMERS;
  const medicines = medicineQuery.data?.medicines ?? EMPTY_MEDICINES;

  async function changeStatus(rx: PrescriptionDto, next: string) {
    if (next === "تحویل شده") {
      if (
        !confirm(
          "با تحویل نسخه، فاکتور فروش صادر شده، موجودی انبار کسر و امتیاز مشتری افزایش می‌یابد. ادامه می‌دهید؟",
        )
      )
        return;
    }
    await api.patch(`/api/prescriptions/${rx.id}`, { status: next });
    refresh();
  }

  function addItem() {
    const medicine = medicines.find((m) => String(m.id) === pick);
    if (!medicine) return;
    if (cart.some((item) => item.medicineId === medicine.id)) return;
    setCart([
      ...cart,
      {
        medicineId: medicine.id,
        name: medicine.name,
        quantity: 1,
        dosage: DOSAGES[0],
        price: Number(medicine.price ?? 0),
      },
    ]);
    setPick("");
  }

  async function submit() {
    if (!form.customerId || cart.length === 0) {
      setError("انتخاب مشتری و حداقل یک قلم دارو الزامی است");
      return;
    }
    try {
      await api.post("/api/prescriptions", { ...form, items: cart });
      setOpen(false);
      setCart([]);
      setForm({ ...EMPTY_PRESCRIPTION_FORM });
      refresh();
    } catch {
      setError("ثبت نسخه ناموفق بود");
    }
  }

  const counts = STATUSES.map((s) => ({
    s,
    n: rows.filter((r) => r.status === s).length,
  }));
  const cartTotal = cart.reduce((a, c) => a + c.price * c.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="مدیریت نسخه‌ها"
        subtitle="از ثبت نسخه تا آماده‌سازی، تحویل و صدور فاکتور"
        action={
          <Button
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            ＋ ثبت نسخه جدید
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {counts.map((c) => (
          <button
            key={c.s}
            onClick={() => setStatus(status === c.s ? "" : c.s)}
            className={`card flex items-center justify-between p-4 text-right transition ${
              status === c.s ? "ring-2 ring-teal-400" : ""
            }`}
          >
            <div>
              <p className="text-[11px] text-slate-500">{c.s}</p>
              <p className="text-lg font-extrabold text-slate-800">{faNumber(c.n)}</p>
            </div>
            <Badge tone={statusTone(c.s)}>{c.s}</Badge>
          </button>
        ))}
      </div>

      <div className="card mb-4 p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجو بر اساس نام مشتری یا شماره نسخه"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">در حال بارگذاری…</p>
      ) : rows.length === 0 ? (
        <EmptyState text="نسخه‌ای با این مشخصات یافت نشد" />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {rows.map((rx) => {
            const rxItems = items.filter((i) => i.prescriptionId === rx.id);
            return (
              <div key={rx.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/customers/${rx.customerId}`}
                      className="text-sm font-extrabold text-slate-800 hover:text-teal-600"
                    >
                      {rx.customerName}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {rx.customerPhone}
                    </p>
                  </div>
                  <Badge tone={statusTone(rx.status)}>{rx.status}</Badge>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-[11px]">
                  <div>
                    <span className="text-slate-400">پزشک: </span>
                    <b className="text-slate-700">{rx.doctorName ?? "—"}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">تخصص: </span>
                    <b className="text-slate-700">{rx.doctorSpecialty ?? "—"}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">تاریخ: </span>
                    <b className="text-slate-700">{faDate(rx.issuedAt)}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">بیمه: </span>
                    <b className="text-slate-700">{rx.insurance}</b>
                  </div>
                </div>

                <ul className="mt-3 flex flex-col gap-1.5">
                  {rxItems.map((i) => (
                    <li
                      key={i.id}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-slate-100"
                    >
                      <span className="font-bold text-slate-700">
                        {i.medicineName}
                        <span className="mr-2 font-normal text-slate-400">
                          {i.dosage}
                        </span>
                      </span>
                      <span className="text-slate-500">
                        {faNumber(i.quantity)} عدد • {toman(Number(i.unitPrice) * i.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                {rx.notes ? (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
                    {rx.notes}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="text-sm font-extrabold text-teal-700">
                    {toman(rx.totalAmount)}
                  </span>
                  <div className="flex gap-1.5">
                    {rx.status === "در انتظار" && (
                      <Button size="sm" variant="soft" onClick={() => changeStatus(rx, "آماده")}>
                        آماده‌سازی
                      </Button>
                    )}
                    {rx.status !== "تحویل شده" && rx.status !== "لغو شده" && (
                      <Button size="sm" onClick={() => changeStatus(rx, "تحویل شده")}>
                        تحویل و صدور فاکتور
                      </Button>
                    )}
                    {rx.status !== "لغو شده" && rx.status !== "تحویل شده" && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => changeStatus(rx, "لغو شده")}
                      >
                        لغو
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PrescriptionFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={submit}
        error={error}
        form={form}
        update={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
        customers={customers}
        medicines={medicines}
        cart={cart}
        pick={pick}
        onPick={setPick}
        onAddItem={addItem}
        onCartChange={(index, patch) =>
          setCart((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
        }
        onCartRemove={(medicineId) =>
          setCart((prev) => prev.filter((item) => item.medicineId !== medicineId))
        }
        cartTotal={cartTotal}
      />
    </div>
  );
}
