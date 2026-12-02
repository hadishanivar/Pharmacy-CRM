/** Modal form for scheduling a new customer follow-up. */

"use client";

import { Button, Input, Modal, Select, Textarea } from "@/components/ui/primitives";
import { STAFF, TYPES, type FollowupForm } from "@/features/followups/constants";
import type { CustomerDto } from "@/lib/api/types";

export default function FollowupFormModal({
  open,
  onClose,
  onSubmit,
  error,
  form,
  update,
  customers,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  error: string;
  form: FollowupForm;
  update: <K extends keyof FollowupForm>(key: K, value: FollowupForm[K]) => void;
  customers: Pick<CustomerDto, "id" | "fullName" | "phone">[];
}) {
  return (
  <Modal open={open} onClose={onClose} title="ثبت پیگیری جدید">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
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
      </div>
      <Select
        label="نوع پیگیری"
        value={form.type}
        onChange={(e) => update("type", e.target.value)}
        options={TYPES.map((t) => ({ value: t, label: t }))}
      />
      <Input
        label="تاریخ سررسید"
        type="date"
        value={form.dueDate}
        onChange={(e) => update("dueDate", e.target.value)}
      />
      <div className="sm:col-span-2">
        <Input
          label="عنوان *"
          value={form.subject}
          onChange={(e) => update("subject", e.target.value)}
          placeholder="مثال: یادآوری تمدید نسخه انسولین"
        />
      </div>
      <div className="sm:col-span-2">
        <Textarea
          label="توضیحات"
          rows={3}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
        />
      </div>
      <Select
        label="مسئول پیگیری"
        value={form.assignedTo}
        onChange={(e) => update("assignedTo", e.target.value)}
        options={STAFF.map((s) => ({ value: s, label: s }))}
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
      <Button onClick={onSubmit}>ثبت پیگیری</Button>
    </div>
  </Modal>
  );
}
