/** Prescription workflow route. */

import PrescriptionsScreen from "@/features/prescriptions/components/PrescriptionsScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدیریت نسخه‌ها" };

export default function PrescriptionsPage() {
  return <PrescriptionsScreen />;
}
