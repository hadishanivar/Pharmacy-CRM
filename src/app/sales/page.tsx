/** Point-of-sale route. The screen itself lives in the sales feature. */

import SalesScreen from "@/features/sales/components/SalesScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "صندوق فروش" };

export default function SalesPage() {
  return <SalesScreen />;
}
