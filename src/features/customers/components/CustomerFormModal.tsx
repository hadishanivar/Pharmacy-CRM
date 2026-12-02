/** Customer create/edit dialog: a controlled form rendered inside a modal. */

"use client";

import { Button, Field, Input, Modal, Select, Textarea } from "@/components/ui/primitives";

export const INSURANCES = ["آزاد", "تأمین اجتماعی", "بیمه سلامت", "نیروهای مسلح", "بیمه تکمیلی"];

export type CustomerForm = {
  fullName: string;
  phone: string;
  nationalCode: string;
  gender: string;
  birthDate: string;
  address: string;
  insurance: string;
  insuranceNumber: string;
  chronicConditions: string;
  allergies: string;
  notes: string;
  smsOptIn: boolean;
};

export const EMPTY_CUSTOMER_FORM: CustomerForm = {
  fullName: "",
  phone: "",
  nationalCode: "",
  gender: "زن",
  birthDate: "",
  address: "",
  insurance: "آزاد",
  insuranceNumber: "",
  chronicConditions: "",
  allergies: "",
  notes: "",
  smsOptIn: true,
};

export default function CustomerFormModal({
  open,
  onClose,
  onSave,
  saving,
  error,
  form,
  update,
  isEditing,
  title,
}: {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
  error: string;
  form: CustomerForm;
  update: <K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) => void;
  isEditing: boolean;
  title: string;
}) {
  return (

  <Modal open={open} onClose={onClose} title={title} wide>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
        label="نام و نام خانوادگی *"
        value={form.fullName}
        onChange={(e) => update("fullName", e.target.value)}
      />
      <Input
        label="شماره موبایل *"
        value={form.phone}
        onChange={(e) => update("phone", e.target.value)}
        placeholder="09xxxxxxxxx"
      />
      <Input
        label="کد ملی"
        value={form.nationalCode}
        onChange={(e) => update("nationalCode", e.target.value)}
      />
      <Select
        label="جنسیت"
        value={form.gender}
        onChange={(e) => update("gender", e.target.value)}
        options={[
          { value: "زن", label: "زن" },
          { value: "مرد", label: "مرد" },
        ]}
      />
      <Input
        label="تاریخ تولد"
        type="date"
        value={form.birthDate}
        onChange={(e) => update("birthDate", e.target.value)}
      />
      <Select
        label="نوع بیمه"
        value={form.insurance}
        onChange={(e) => update("insurance", e.target.value)}
        options={INSURANCES.map((i) => ({ value: i, label: i }))}
      />
      <Input
        label="شماره بیمه"
        value={form.insuranceNumber}
        onChange={(e) => update("insuranceNumber", e.target.value)}
      />
      <Input
        label="بیماری‌های مزمن"
        value={form.chronicConditions}
        onChange={(e) => update("chronicConditions", e.target.value)}
        placeholder="دیابت، فشار خون..."
      />
      <Input
        label="حساسیت‌های دارویی"
        value={form.allergies}
        onChange={(e) => update("allergies", e.target.value)}
        placeholder="پنی‌سیلین..."
      />
      <Input
        label="آدرس"
        value={form.address}
        onChange={(e) => update("address", e.target.value)}
      />
      <div className="sm:col-span-2">
        <Textarea
          label="یادداشت داروساز"
          rows={3}
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <Field label="باشگاه مشتریان">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={form.smsOptIn}
              onChange={(e) => update("smsOptIn", e.target.checked)}
              className="h-4 w-4 accent-teal-600"
            />
            دریافت پیامک‌های اطلاع‌رسانی و تخفیف
          </label>
        </Field>
      </div>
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
      <Button onClick={onSave} disabled={saving}>
        {saving ? "در حال ذخیره…" : isEditing ? "ذخیره تغییرات" : "ثبت مشتری"}
      </Button>
    </div>
  </Modal>
  );
}
