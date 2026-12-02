/** Customer profile route: resolves the dynamic id and renders the profile screen. */

import CustomerProfileScreen from "@/features/customers/components/CustomerProfileScreen";

export const dynamic = "force-dynamic";

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerProfileScreen id={id} />;
}
