/** Multi-item prescription dialog: patient, doctor, medicine cart, and notes. */

"use client";

import { Button, Input, Modal, Select, Textarea } from "@/components/ui/primitives";
import { DOSAGES, type PrescriptionForm } from "@/features/prescriptions/constants";
import type { CustomerDto, MedicineDto, PrescriptionCartItem } from "@/lib/api/types";
import { toman } from "@/lib/format";

export default function PrescriptionFormModal({
  open,
  onClose,
  onSubmit,
  error,
  form,
  update,
  customers,
  medicines,
  cart,
  pick,
  onPick,
  onAddItem,
  onCartChange,
  onCartRemove,
  cartTotal,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  error: string;
  form: PrescriptionForm;
  update: <K extends keyof PrescriptionForm>(key: K, value: PrescriptionForm[K]) => void;
  customers: Pick<CustomerDto, "id" | "fullName" | "phone">[];
  medicines: Pick<MedicineDto, "id" | "name" | "requiresPrescription">[];
  cart: PrescriptionCartItem[];
  pick: string;
  onPick: (value: string) => void;
  onAddItem: () => void;
  onCartChange: (index: number, patch: Partial<PrescriptionCartItem>) => void;
  onCartRemove: (medicineId: number) => void;
  cartTotal: number;
}) {
  return (
  <Modal open={open} onClose={onClose} title="ثبت نسخه جدید" wide>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Select
        label="مشتری *"
        value={form.customerId}
        onChange={(e) => update("customerId", e.target.value)}
        options={[
          { value: "", label: "انتخاب کنید..." },
          ...customers.map((c) => ({
            value: String(c.id),
            label: `${c.fullName} — ${c.phone}`,
          })),
        ]}
      />
      <Input
        label="تاریخ نسخه"
        type="date"
        value={form.issuedAt}
        onChange={(e) => update("issuedAt", e.target.value)}
      />
      <Input
        label="نام پزشک"
        value={form.doctorName}
        onChange={(e) => update("doctorName", e.target.value)}
        placeholder="دکتر ..."
      />
      <Input
        label="تخصص"
        value={form.doctorSpecialty}
        onChange={(e) => update("doctorSpecialty", e.target.value)}
        placeholder="داخلی، قلب، اطفال..."
      />
    </div>

    <div className="mt-5 rounded-2xl border border-slate-200 p-4">
      <p className="mb-3 text-xs font-extrabold text-slate-700">اقلام نسخه</p>
      <div className="flex flex-wrap gap-2">
        <select
          value={pick}
          onChange={(e) => onPick(e.target.value)}
          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-500"
        >
          <option value="">انتخاب دارو...</option>
          {medicines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.requiresPrescription ? "نسخه‌ای" : "OTC"})
            </option>
          ))}
        </select>
        <Button variant="soft" onClick={onAddItem}>
          افزودن
        </Button>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        {cart.length === 0 && (
          <p className="py-4 text-center text-xs text-slate-400">
            هنوز دارویی اضافه نشده است
          </p>
        )}
        {cart.map((c, idx) => (
          <div
            key={c.medicineId}
            className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3"
          >
            <span className="min-w-[140px] flex-1 text-xs font-bold text-slate-700">
              {c.name}
            </span>
            <input
              type="number"
              min={1}
              value={c.quantity}
              onChange={(e) => onCartChange(idx, { quantity: Math.max(1, Number(e.target.value)) })}
              className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            />
            <select
              value={c.dosage}
              onChange={(e) => onCartChange(idx, { dosage: e.target.value })}
              className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            >
              {DOSAGES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <span className="text-xs font-bold text-teal-700">
              {toman(c.price * c.quantity)}
            </span>
            <button
              onClick={() => onCartRemove(c.medicineId)}
              className="rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600"
            >
              حذف
            </button>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <p className="mt-3 text-left text-sm font-extrabold text-slate-800">
          جمع کل: {toman(cartTotal)}
        </p>
      )}
    </div>

    <div className="mt-4">
      <Textarea
        label="یادداشت"
        rows={2}
        value={form.notes}
        onChange={(e) => update("notes", e.target.value)}
      />
    </div>

    {error ? (
      <p className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600">
        {error}
      </p>
    ) : null}

    <div className="mt-5 flex justify-end gap-2">
      <Button variant="ghost" onClick={onClose}>
        انصراف
      </Button>
      <Button onClick={onSubmit}>ثبت نسخه</Button>
    </div>
  </Modal>
  );
}
