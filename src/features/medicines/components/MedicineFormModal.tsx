/** Add/edit dialog for an inventory item, including stock and expiry fields. */

"use client";

import { Button, Input, Modal, Select } from "@/components/ui/primitives";
import { MEDICINE_FORMS, type MedicineForm } from "@/features/medicines/constants";

export default function MedicineFormModal({
  open,
  onClose,
  onSave,
  error,
  form,
  update,
  title,
  isEditing,
}: {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  error: string;
  form: MedicineForm;
  update: <K extends keyof MedicineForm>(key: K, value: MedicineForm[K]) => void;
  title: string;
  isEditing: boolean;
}) {
  return (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    wide
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
        label="نام تجاری *"
        value={form.name}
        onChange={(e) => update("name", e.target.value)}
      />
      <Input
        label="نام ژنریک"
        value={form.genericName}
        onChange={(e) => update("genericName", e.target.value)}
      />
      <Input
        label="دسته‌بندی"
        value={form.category}
        onChange={(e) => update("category", e.target.value)}
      />
      <Input
        label="شرکت سازنده"
        value={form.manufacturer}
        onChange={(e) => update("manufacturer", e.target.value)}
      />
      <Select
        label="شکل دارویی"
        value={form.form}
        onChange={(e) => update("form", e.target.value)}
        options={MEDICINE_FORMS.map((f) => ({ value: f, label: f }))}
      />
      <Input
        label="قیمت (تومان)"
        type="number"
        value={form.price}
        onChange={(e) => update("price", e.target.value)}
      />
      <Input
        label="موجودی"
        type="number"
        value={form.stock}
        onChange={(e) => update("stock", e.target.value)}
      />
      <Input
        label="نقطه سفارش مجدد"
        type="number"
        value={form.reorderLevel}
        onChange={(e) => update("reorderLevel", e.target.value)}
      />
      <Input
        label="تاریخ انقضا"
        type="date"
        value={form.expiryDate}
        onChange={(e) => update("expiryDate", e.target.value)}
      />
      <Input
        label="بارکد"
        value={form.barcode}
        onChange={(e) => update("barcode", e.target.value)}
      />
      <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:col-span-2">
        <input
          type="checkbox"
          checked={form.requiresPrescription}
          onChange={(e) => update("requiresPrescription", e.target.checked)}
          className="h-4 w-4 accent-teal-600"
        />
        فروش این قلم نیازمند نسخه پزشک است
      </label>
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
      <Button onClick={onSave}>{isEditing ? "ذخیره تغییرات" : "افزودن"}</Button>
    </div>
  </Modal>
  );
}
