/** Receipt confirmation shown right after a successful checkout. */

"use client";

import { Button, Modal } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/Icon";
import { faNumber, toman } from "@/lib/format";

export type Receipt = { invoice: string; amount: number; points: number };

export default function SaleReceiptModal({
  receipt,
  onClose,
}: {
  receipt: Receipt | null;
  onClose: () => void;
}) {
  return (
  <Modal
    open={Boolean(receipt)}
    onClose={onClose}
    title="فاکتور با موفقیت ثبت شد"
  >
    <div className="grid place-items-center gap-3 py-6 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-teal-600">
        <Icon name="receipt" size={28} />
      </span>
      <p className="text-sm text-slate-600">
        مبلغ دریافتی:{" "}
        <b className="text-teal-700">{toman(receipt?.amount ?? 0)}</b>
      </p>
      {receipt?.points ? (
        <p className="text-xs text-amber-600">
          {faNumber(receipt.points)} امتیاز به حساب مشتری افزوده شد
        </p>
      ) : null}
      <p className="text-[11px] text-slate-400">
        موجودی انبار به‌صورت خودکار به‌روزرسانی شد
      </p>
      <Button className="mt-2" onClick={onClose}>
        باشه
      </Button>
    </div>
  </Modal>
  );
}
