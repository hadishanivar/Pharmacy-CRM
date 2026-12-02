/** Reports route: analytics screen backed by the reporting read model. */

import ReportsScreen from "@/features/reports/components/ReportsScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "گزارش‌های تحلیلی" };

export default async function ReportsPage() {
  return <ReportsScreen />;
}
