/** New-campaign dialog: audience sizes are passed in so the sender sees reach. */

"use client";

import { Button, Input, Modal, Select, Textarea } from "@/components/ui/primitives";
import { faNumber } from "@/lib/format";
import {
  CAMPAIGN_STATUSES,
  CHANNELS,
  type CampaignForm,
} from "@/features/campaigns/constants";

export default function CampaignFormModal({
  open,
  onClose,
  onSubmit,
  error,
  form,
  update,
  audiences,
  counts,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  error: string;
  form: CampaignForm;
  update: <K extends keyof CampaignForm>(key: K, value: CampaignForm[K]) => void;
  audiences: string[];
  counts: Record<string, number>;
}) {
  return (
  <Modal open={open} onClose={onClose} title="ساخت کمپین جدید">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          label="عنوان کمپین *"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="مثال: تخفیف ویژه مکمل‌ها"
        />
      </div>
      <Select
        label="کانال ارتباطی"
        value={form.channel}
        onChange={(e) => update("channel", e.target.value)}
        options={CHANNELS.map((c) => ({ value: c, label: c }))}
      />
      <Select
        label="گروه مخاطب"
        value={form.audience}
        onChange={(e) => update("audience", e.target.value)}
        options={audiences.map((a) => ({
          value: a,
          label: `${a} (${faNumber(counts[a] ?? 0)} نفر)`,
        }))}
      />
      <Input
        label="تاریخ ارسال"
        type="date"
        value={form.scheduledFor}
        onChange={(e) => update("scheduledFor", e.target.value)}
      />
      <Select
        label="وضعیت"
        value={form.status}
        onChange={(e) => update("status", e.target.value)}
        options={["پیش‌نویس", "زمان‌بندی شده"].map((s) => ({
          value: s,
          label: s,
        }))}
      />
      <div className="sm:col-span-2">
        <Textarea
          label="متن پیام"
          rows={4}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder="مشتری گرامی، ..."
        />
        <p className="mt-1 text-[11px] text-slate-400">
          {faNumber(form.message.length)} کاراکتر
        </p>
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
      <Button onClick={onSubmit}>ذخیره کمپین</Button>
    </div>
  </Modal>
  );
}
