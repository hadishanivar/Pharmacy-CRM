/** Campaign management screen: create, review, and manage customer messaging campaigns. */

"use client";

import { useState } from "react";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui/primitives";
import { faDate, faNumber, statusTone } from "@/lib/format";
import { Icon, type IconName } from "@/components/ui/Icon";
import CampaignFormModal from "@/features/campaigns/components/CampaignFormModal";
import { useApiResource } from "@/hooks/use-api-resource";
import { api } from "@/lib/api/client";
import { CHANNELS, EMPTY_CAMPAIGN_FORM, type CampaignForm } from "@/features/campaigns/constants";

type Campaign = {
  id: number;
  title: string;
  channel: string;
  audience: string;
  message: string;
  status: string;
  scheduledFor: string | null;
  sentCount: number;
  createdAt: string;
};

type CampaignsPayload = {
  campaigns: Campaign[];
  audiences: string[];
  audienceCounts: Record<string, number>;
};

const EMPTY_CAMPAIGNS: Campaign[] = [];
const EMPTY_AUDIENCES: string[] = [];
const EMPTY_COUNTS: Record<string, number> = {};

export default function CampaignsScreen() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<CampaignForm>({ ...EMPTY_CAMPAIGN_FORM });

  const { data, loading, refresh } = useApiResource<CampaignsPayload>("/api/campaigns");
  const rows = data?.campaigns ?? EMPTY_CAMPAIGNS;
  const audiences = data?.audiences ?? EMPTY_AUDIENCES;
  const counts = data?.audienceCounts ?? EMPTY_COUNTS;

  async function send(campaign: Campaign) {
    if (!confirm(`ارسال کمپین «${campaign.title}» به گروه «${campaign.audience}»؟`)) return;
    const result = await api.patch<{ sentCount: number }>(`/api/campaigns/${campaign.id}`, {
      action: "send",
    });
    alert(`کمپین برای ${result.sentCount} مشتری ارسال شد`);
    refresh();
  }

  async function remove(campaign: Campaign) {
    if (!confirm("حذف این کمپین؟")) return;
    await api.delete(`/api/campaigns/${campaign.id}`);
    refresh();
  }

  async function submit() {
    if (!form.title.trim() || !form.message.trim()) {
      setError("عنوان و متن پیام الزامی است");
      return;
    }
    try {
      await api.post("/api/campaigns", form);
      setOpen(false);
      setForm({ ...EMPTY_CAMPAIGN_FORM });
      refresh();
    } catch {
      setError("ثبت کمپین ناموفق بود");
    }
  }

  const totalSent = rows.reduce((a, r) => a + r.sentCount, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="کمپین‌های پیامکی"
        subtitle="ارسال گروهی پیام بر اساس سطح وفاداری، بیمه و سوابق دارویی"
        action={
          <Button
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            کمپین جدید
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "کل کمپین‌ها", v: faNumber(rows.length), i: "megaphone" },
          {
            l: "ارسال شده",
            v: faNumber(rows.filter((r) => r.status === "ارسال شده").length),
            i: "check",
          },
          { l: "مجموع پیام‌ها", v: faNumber(totalSent), i: "sms" },
          {
            l: "مخاطب فعال",
            v: faNumber(counts["همه مشتریان"] ?? 0),
            i: "users",
          },
        ].map((s) => (
          <div key={s.l} className="card flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-600">
              <Icon name={s.i as IconName} size={18} />
            </span>
            <div>
              <p className="text-[11px] text-slate-500">{s.l}</p>
              <p className="text-sm font-extrabold text-slate-800">{s.v}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card mb-4 p-5">
        <h2 className="mb-3 text-sm font-extrabold text-slate-800">
          گروه‌های مخاطب (دارای رضایت پیامکی)
        </h2>
        <div className="flex flex-wrap gap-2">
          {audiences.map((a) => (
            <span
              key={a}
              className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-600"
            >
              {a}
              <span className="mr-2 rounded-lg bg-teal-100 px-1.5 py-0.5 text-teal-700">
                {faNumber(counts[a] ?? 0)}
              </span>
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">در حال بارگذاری…</p>
      ) : rows.length === 0 ? (
        <EmptyState text="کمپینی ثبت نشده است" />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {rows.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">{c.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {c.channel} • {c.audience} • {faDate(c.scheduledFor)}
                  </p>
                </div>
                <Badge tone={statusTone(c.status)}>{c.status}</Badge>
              </div>

              <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3 text-xs leading-6 text-slate-600">
                {c.message}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-500">
                  مخاطب هدف:{" "}
                  <b className="text-slate-700">{faNumber(counts[c.audience] ?? 0)}</b>
                  {c.sentCount > 0 ? (
                    <span className="mr-2 text-emerald-600">
                      • ارسال شده به {faNumber(c.sentCount)} نفر
                    </span>
                  ) : null}
                </span>
                <div className="flex gap-1.5">
                  {c.status !== "ارسال شده" && (
                    <Button size="sm" onClick={() => send(c)}>
                      ارسال فوری
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => remove(c)}>
                    حذف
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CampaignFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={submit}
        error={error}
        form={form}
        update={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
        audiences={audiences}
        counts={counts}
      />
    </div>
  );
}
