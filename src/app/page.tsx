/** Dashboard route: composes the dashboard feature read model and screen. */

import DashboardScreen from "@/features/dashboard/components/DashboardScreen";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  return <DashboardScreen />;
}
