/** Inventory route: forwards the `filter` query param (low / expiring) to the screen. */

import MedicinesScreen from "@/features/medicines/components/MedicinesScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "انبار دارو" };

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  return <MedicinesScreen initialFilter={filter ?? ""} />;
}
