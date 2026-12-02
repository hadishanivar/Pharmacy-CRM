/** Customer directory screen with search, filters, and customer creation. */

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { faDate, faNumber, initials, shortMoney, tierTone } from "@/lib/format";
import { Icon, type IconName } from "@/components/ui/Icon";
import CustomerFormModal, {
  EMPTY_CUSTOMER_FORM,
  type CustomerForm,
} from "@/features/customers/components/CustomerFormModal";
import { useApiResource } from "@/hooks/use-api-resource";
import { api } from "@/lib/api/client";
import type { CustomerDto } from "@/lib/api/types";

type Customer = CustomerDto;

const EMPTY_ROWS: Customer[] = [];

export default function CustomersScreen() {
  const [q, setQ] = useState("");
  const [tier, setTier] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm>({ ...EMPTY_CUSTOMER_FORM });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (tier) params.set("tier", tier);
  const { data, loading, refresh } = useApiResource<{ customers: Customer[] }>(
    `/api/customers?${params.toString()}`,
    { delay: 250 },
  );
  const rows = data?.customers ?? EMPTY_ROWS;

  const stats = useMemo(() => {
    const total = rows.length;
    const gold = rows.filter((r) => r.loyaltyTier === "طلایی").length;
    const spent = rows.reduce((a, r) => a + Number(r.totalSpent), 0);
    const sms = rows.filter((r) => r.smsOptIn).length;
    return { total, gold, spent, sms };
  }, [rows]);

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_CUSTOMER_FORM });
    setError("");
    setOpen(true);
  }

  function openEdit(c: Customer) {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      phone: c.phone,
      nationalCode: c.nationalCode ?? "",
      gender: c.gender,
      birthDate: c.birthDate ?? "",
      address: c.address ?? "",
      insurance: c.insurance,
      insuranceNumber: c.insuranceNumber ?? "",
      chronicConditions: c.chronicConditions ?? "",
      allergies: c.allergies ?? "",
      notes: c.notes ?? "",
      smsOptIn: c.smsOptIn,
    });
    setError("");
    setOpen(true);
  }

  async function save() {
    if (!form.fullName.trim() || !form.phone.trim()) {
      setError("نام و شماره موبایل الزامی است");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/api/customers/${editing.id}`, form);
      } else {
        await api.post("/api/customers", form);
      }
      setOpen(false);
      setError("");
      refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "خطا در ذخیره اطلاعات");
    } finally {
      setSaving(false);
    }
  }

  async function remove(c: Customer) {
    if (!confirm(`حذف پرونده «${c.fullName}»؟ تمام سوابق مرتبط حذف می‌شود.`)) return;
    await api.delete(`/api/customers/${c.id}`);
    refresh();
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="پرونده‌های مشتریان"
        subtitle="هویت بیمار، پوشش بیمه‌ای، سوابق دارویی و سطح وفاداری در یک نما"
        action={
          <Button onClick={openNew}>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="plus" size={16} />
              مشتری جدید
            </span>
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "مشتریان فعال", v: faNumber(stats.total), i: "users" },
          { l: "مشتریان طلایی", v: faNumber(stats.gold), i: "crown" },
          { l: "مجموع خرید", v: `${shortMoney(stats.spent)} تومان`, i: "card" },
          { l: "عضو باشگاه پیامکی", v: faNumber(stats.sms), i: "sms" },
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

      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجو بر اساس نام، موبایل یا کد ملی"
          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />
        <div className="flex gap-2">
          {["", "طلایی", "نقره‌ای", "برنزی"].map((t) => (
            <button
              key={t || "all"}
              onClick={() => setTier(t)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                tier === t
                  ? "bg-teal-600 text-white"
                  : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {t || "همه"}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right text-sm">
            <thead className="bg-slate-50 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">مشتری</th>
                <th className="px-4 py-3 font-bold">بیمه</th>
                <th className="px-4 py-3 font-bold">سوابق پزشکی</th>
                <th className="px-4 py-3 font-bold">سطح وفاداری</th>
                <th className="px-4 py-3 font-bold">مجموع خرید</th>
                <th className="px-4 py-3 font-bold">آخرین مراجعه</th>
                <th className="px-4 py-3 font-bold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.id} className="transition hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-[11px] font-bold text-white">
                        {initials(c.fullName)}
                      </span>
                      <div>
                        <Link
                          href={`/customers/${c.id}`}
                          className="text-sm font-bold text-slate-800 hover:text-teal-600"
                        >
                          {c.fullName}
                        </Link>
                        <p className="font-mono text-[11px] text-slate-400">{c.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{c.insurance}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.chronicConditions && c.chronicConditions !== "—" ? (
                        <Badge tone="indigo">{c.chronicConditions}</Badge>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                      {c.allergies && c.allergies !== "—" ? (
                        <Badge tone="rose">حساسیت: {c.allergies}</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={tierTone(c.loyaltyTier)}>
                      {c.loyaltyTier} • {faNumber(c.loyaltyPoints)} امتیاز
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-teal-700">
                    {shortMoney(c.totalSpent)}
                    <span className="mr-1 font-normal text-slate-400">
                      ({faNumber(c.visitsCount)} خرید)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-slate-500">
                    {c.lastVisitAt ? faDate(c.lastVisitAt) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <Link
                        href={`/customers/${c.id}`}
                        className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
                      >
                        پرونده
                      </Link>
                      <button
                        onClick={() => openEdit(c)}
                        className="rounded-lg bg-teal-50 px-2.5 py-1.5 text-[11px] font-bold text-teal-700 hover:bg-teal-100"
                      >
                        ویرایش
                      </button>
                      <button
                        onClick={() => remove(c)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 && (
          <div className="p-6">
            <EmptyState text="مشتری‌ای با این مشخصات یافت نشد" />
          </div>
        )}
        {loading && (
          <p className="py-10 text-center text-sm text-slate-400">در حال بارگذاری…</p>
        )}
      </div>
      <CustomerFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSave={save}
        saving={saving}
        error={error}
        form={form}
        update={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
        isEditing={Boolean(editing)}
        title={editing ? `ویرایش پرونده ${editing.fullName}` : "پرونده مشتری جدید"}
      />
    </div>
  );
}
