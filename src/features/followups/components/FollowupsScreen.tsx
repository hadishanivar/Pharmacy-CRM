/** Follow-up workspace for tracking customer interactions and due dates. */

"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui/primitives";
import { daysFromNow, faDate, faNumber, relativeDays, statusTone } from "@/lib/format";
import { Icon, type IconName } from "@/components/ui/Icon";
import FollowupFormModal from "@/features/followups/components/FollowupFormModal";
import {
  EMPTY_FOLLOWUP_FORM,
  STAFF,
  TYPES,
  type FollowupForm,
} from "@/features/followups/constants";
import { useApiResource } from "@/hooks/use-api-resource";
import { api } from "@/lib/api/client";
import type { CustomerDto, InteractionDto } from "@/lib/api/types";

type Follow = {
  id: number;
  customerId: number;
  customerName: string | null;
  customerPhone: string | null;
  type: string;
  subject: string;
  message: string | null;
  dueDate: string | null;
  status: string;
  assignedTo: string;
  completedAt: string | null;
};

type Customer = { id: number; fullName: string; phone: string };

type InteractionListPayload = { interactions: InteractionDto[] };
type CustomerListPayload = { customers: CustomerDto[] };

const EMPTY_FOLLOWUPS: InteractionDto[] = [];
const EMPTY_CUSTOMERS: CustomerDto[] = [];

export default function FollowupsScreen() {
  const [scope, setScope] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FollowupForm>({ ...EMPTY_FOLLOWUP_FORM });

  const params = new URLSearchParams();
  if (scope) params.set("scope", scope);
  if (status) params.set("status", status);

  const { data, loading, refresh } = useApiResource<InteractionListPayload>(
    `/api/interactions?${params.toString()}`,
  );
  const customerList = useApiResource<CustomerListPayload>("/api/customers");
  const rows = data?.interactions ?? EMPTY_FOLLOWUPS;
  const customers = customerList.data?.customers ?? EMPTY_CUSTOMERS;

  async function complete(f: InteractionDto) {
    await api.patch(`/api/interactions/${f.id}`, {
      status: f.status === "انجام شد" ? "باز" : "انجام شد",
    });
    refresh();
  }

  async function remove(f: InteractionDto) {
    if (!confirm("حذف این پیگیری؟")) return;
    await api.delete(`/api/interactions/${f.id}`);
    refresh();
  }

  async function submit() {
    if (!form.customerId || !form.subject.trim()) {
      setError("انتخاب مشتری و عنوان پیگیری الزامی است");
      return;
    }
    try {
      await api.post("/api/interactions", form);
      setOpen(false);
      setForm((prev) => ({ ...prev, customerId: "", subject: "", message: "" }));
      refresh();
    } catch {
      setError("ثبت پیگیری ناموفق بود");
    }
  }

  const openCount = rows.filter((r) => r.status === "باز").length;
  const overdue = rows.filter(
    (r) => r.status === "باز" && (daysFromNow(r.dueDate) ?? 0) < 0,
  ).length;
  const todayCount = rows.filter(
    (r) => r.status === "باز" && daysFromNow(r.dueDate) === 0,
  ).length;

  const SCOPES = [
    { v: "", l: "همه" },
    { v: "today", l: "امروز" },
    { v: "overdue", l: "عقب‌افتاده" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="پیگیری‌ها و یادآورها"
        subtitle="تماس‌های درمانی، تمدید دارو و مناسبت‌ها؛ مرتب‌شده بر اساس سررسید"
        action={
          <Button
            onClick={() => {
              setError("");
              setOpen(true);
            }}
          >
            ＋ پیگیری جدید
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-3 gap-3">
        {[
          { l: "پیگیری‌های باز", v: openCount, i: "bell", t: "bg-amber-50" },
          { l: "سررسید امروز", v: todayCount, i: "calendar", t: "bg-teal-50" },
          { l: "عقب‌افتاده", v: overdue, i: "clock", t: "bg-rose-50" },
        ].map((s) => (
          <div key={s.l} className="card flex items-center gap-3 p-4">
            <span className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${s.t} text-slate-600`}>
              <Icon name={s.i as IconName} size={18} />
            </span>
            <div>
              <p className="text-[11px] text-slate-500">{s.l}</p>
              <p className="text-lg font-extrabold text-slate-800">{faNumber(s.v)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card mb-4 flex flex-wrap items-center gap-2 p-4">
        {SCOPES.map((s) => (
          <button
            key={s.v || "all"}
            onClick={() => setScope(s.v)}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
              scope === s.v
                ? "bg-teal-600 text-white"
                : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {s.l}
          </button>
        ))}
        <span className="mx-2 h-5 w-px bg-slate-200" />
        {["", "باز", "انجام شد"].map((s) => (
          <button
            key={s || "any"}
            onClick={() => setStatus(s)}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
              status === s
                ? "bg-slate-800 text-white"
                : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {s || "همه وضعیت‌ها"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">در حال بارگذاری…</p>
      ) : rows.length === 0 ? (
        <EmptyState text="پیگیری‌ای با این مشخصات یافت نشد" />
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((f) => {
            const d = daysFromNow(f.dueDate);
            const late = f.status === "باز" && d !== null && d < 0;
            return (
              <div
                key={f.id}
                className={`card flex flex-wrap items-center gap-4 p-4 ${
                  late ? "ring-1 ring-rose-200" : ""
                }`}
              >
                <button
                  onClick={() => complete(f)}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm transition ${
                    f.status === "انجام شد"
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-400 hover:bg-teal-100 hover:text-teal-600"
                  }`}
                  title="تغییر وضعیت"
                >
                  ✓
                </button>
                <div className="min-w-[180px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={`text-sm font-bold ${
                        f.status === "انجام شد"
                          ? "text-slate-400 line-through"
                          : "text-slate-800"
                      }`}
                    >
                      {f.subject}
                    </p>
                    <Badge tone="slate">{f.type}</Badge>
                    <Badge tone={statusTone(f.status)}>{f.status}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{f.message}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    مسئول: {f.assignedTo}
                  </p>
                </div>
                <Link
                  href={`/customers/${f.customerId}`}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                >
                  {f.customerName}
                  <span className="block font-mono text-[10px] text-slate-400">
                    {f.customerPhone}
                  </span>
                </Link>
                <div className="text-left">
                  <p
                    className={`text-xs font-bold ${
                      late ? "text-rose-600" : "text-slate-600"
                    }`}
                  >
                    {relativeDays(f.dueDate)}
                  </p>
                  <p className="text-[10px] text-slate-400">{faDate(f.dueDate)}</p>
                </div>
                <button
                  onClick={() => remove(f)}
                  className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                >
                  حذف
                </button>
              </div>
            );
          })}
        </div>
      )}

      <FollowupFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={submit}
        error={error}
        form={form}
        update={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
        customers={customers}
      />
    </div>
  );
}
