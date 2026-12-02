/** Customer directory route. The screen itself lives in the customers feature. */

import CustomersScreen from "@/features/customers/components/CustomersScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "پرونده‌های مشتریان" };

export default function CustomersPage() {
  return <CustomersScreen />;
}
