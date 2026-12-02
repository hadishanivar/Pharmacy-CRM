/** Marketing campaigns route. */

import CampaignsScreen from "@/features/campaigns/components/CampaignsScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "کمپین‌های پیامکی" };

export default function CampaignsPage() {
  return <CampaignsScreen />;
}
