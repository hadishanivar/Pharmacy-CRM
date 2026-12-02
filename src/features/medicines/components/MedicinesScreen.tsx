/** Client-side inventory interactions: filters, medicine editing, and stock adjustments. */

"use client";

import { useMemo, useState } from "react";
import { Badge, Button, EmptyState, PageHeader } from "@/components/ui/primitives";
import { daysFromNow, faDate, faNumber, shortMoney, toman } from "@/lib/format";
import { Icon, type IconName } from "@/components/ui/Icon";
import MedicineFormModal from "@/features/medicines/components/MedicineFormModal";
import {
  EMPTY_MEDICINE_FORM,
  MEDICINE_FILTERS,
  type MedicineForm,
} from "@/features/medicines/constants";
import { useApiResource } from "@/hooks/use-api-resource";
import { api } from "@/lib/api/client";
import type { MedicineDto } from "@/lib/api/types";

type Medicine = MedicineDto;

type MedicineListPayload = { medicines: Medicine[]; categories: string[] };

const EMPTY_MEDICINES: Medicine[] = [];
const EMPTY_CATEGORIES: string[] = [];

export default function MedicinesScreen({
  initialFilter = "",
}: {
  initialFilter?: string;
}) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [form, setForm] = useState<MedicineForm>({ ...EMPTY_MEDICINE_FORM });
  const [error, setError] = useState("");

  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (filter) params.set("filter", filter);

  const { data, loading, refresh } = useApiResource<MedicineListPayload>(
    `/api/medicines?${params.toString()}`,
    { delay: 250 },
  );
  const rows = data?.medicines ?? EMPTY_MEDICINES;
  const categories = data?.categories ?? EMPTY_CATEGORIES;

  const stats = useMemo(() => {
    const value = rows.reduce((a, r) => a + Number(r.price) * r.stock, 0);
    const low = rows.filter((r) => r.stock <= r.reorderLevel).length;
    const rx = rows.filter((r) => r.requiresPrescription).length;
    return { value, low, rx, count: rows.length };
  }, [rows]);

  function openNew() {
    setEditing(null);
    setForm({ ...EMPTY_MEDICINE_FORM });
    setError("");
    setOpen(true);
  }

  function openEdit(m: Medicine) {
    setEditing(m);
    setForm({
      name: m.name,
      genericName: m.genericName ?? "",
      category: m.category,
      manufacturer: m.manufacturer ?? "",
      form: m.form,
      price: String(m.price),
      stock: String(m.stock),
      reorderLevel: String(m.reorderLevel),
      expiryDate: m.expiryDate ?? "",
      barcode: m.barcode ?? "",
      requiresPrescription: m.requiresPrescription,
    });
    setError("");
    setOpen(true);
  }

  async function save() {
    if (!form.name.trim()) {
      setError("نام دارو الزامی است");
      return;
    }
    const payload = {
      ...form,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      reorderLevel: Number(form.reorderLevel) || 0,
      expiryDate: form.expiryDate || null,
    };
    try {
      if (editing) {
        await api.patch(`/api/medicines/${editing.id}`, payload);
      } else {
        await api.post("/api/medicines", payload);
      }
      setOpen(false);
      refresh();
    } catch {
      setError("ذخیره‌سازی ناموفق بود");
    }
  }

  async function restock(m: Medicine) {
    const input = prompt(`افزودن موجودی به «${m.name}» (تعداد):`, "50");
    if (!input) return;
    const addStock = Number(input);
    if (!Number.isFinite(addStock) || addStock === 0) return;
    await api.patch(`/api/medicines/${m.id}`, { addStock });
    refresh();
  }

  async function remove(m: Medicine) {
    if (!confirm(`حذف «${m.name}» از انبار؟`)) return;
    try {
      await api.delete(`/api/medicines/${m.id}`);
      refresh();
    } catch {
      alert("این قلم در فاکتورها استفاده شده و قابل حذف نیست.");
    }
  }


  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="انبار دارو"
        subtitle="کنترل موجودی، قیمت‌گذاری، تاریخ انقضا و نقطهٔ سفارش مجدد"
        action={<Button onClick={openNew}>افزودن قلم جدید</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "اقلام فهرست", v: faNumber(stats.count), i: "pill" },
          { l: "ارزش انبار", v: `${shortMoney(stats.value)} تومان`, i: "tag" },
          { l: "زیر نقطهٔ سفارش", v: faNumber(stats.low), i: "alert" },
          { l: "نیازمند نسخه", v: faNumber(stats.rx), i: "prescription" },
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
          placeholder="جستجو بر اساس نام تجاری، ژنریک یا بارکد"
          className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-500"
        >
          <option value="">همه دسته‌ها</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          {MEDICINE_FILTERS.map((f) => (
            <button
              key={f.value || "all"}
              onClick={() => setFilter(f.value)}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                filter === f.value
                  ? "bg-teal-600 text-white"
                  : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-right text-sm">
            <thead className="bg-slate-50 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">دارو</th>
                <th className="px-4 py-3 font-bold">دسته</th>
                <th className="px-4 py-3 font-bold">قیمت</th>
                <th className="px-4 py-3 font-bold">موجودی</th>
                <th className="px-4 py-3 font-bold">انقضا</th>
                <th className="px-4 py-3 font-bold">وضعیت</th>
                <th className="px-4 py-3 font-bold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((m) => {
                const low = m.stock <= m.reorderLevel;
                const days = daysFromNow(m.expiryDate);
                return (
                  <tr key={m.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-slate-800">{m.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {m.genericName} • {m.manufacturer} • {m.form}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{m.category}</td>
                    <td className="px-4 py-3 text-xs font-bold text-slate-700">
                      {toman(m.price)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              low ? "bg-rose-500" : "bg-teal-500"
                            }`}
                            style={{
                              width: `${Math.min(
                                (m.stock / Math.max(m.reorderLevel * 3, 1)) * 100,
                                100,
                              )}%`,
                            }}
                          />
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            low ? "text-rose-600" : "text-slate-700"
                          }`}
                        >
                          {faNumber(m.stock)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {faDate(m.expiryDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {low ? <Badge tone="rose">کمبود موجودی</Badge> : null}
                        {days !== null && days < 180 ? (
                          <Badge tone="amber">نزدیک انقضا</Badge>
                        ) : null}
                        {m.requiresPrescription ? (
                          <Badge tone="indigo">نسخه‌ای</Badge>
                        ) : (
                          <Badge tone="teal">OTC</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => restock(m)}
                          className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          شارژ
                        </button>
                        <button
                          onClick={() => openEdit(m)}
                          className="rounded-lg bg-teal-50 px-2.5 py-1.5 text-[11px] font-bold text-teal-700 hover:bg-teal-100"
                        >
                          ویرایش
                        </button>
                        <button
                          onClick={() => remove(m)}
                          className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && rows.length === 0 && (
          <div className="p-6">
            <EmptyState text="قلمی با این مشخصات یافت نشد" />
          </div>
        )}
        {loading && (
          <p className="py-10 text-center text-sm text-slate-400">در حال بارگذاری…</p>
        )}
      </div>

      <MedicineFormModal
        open={open}
        onClose={() => setOpen(false)}
        onSave={save}
        error={error}
        form={form}
        update={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
        title={editing ? `ویرایش ${editing.name}` : "افزودن قلم دارویی"}
        isEditing={Boolean(editing)}
      />
    </div>
  );
}
