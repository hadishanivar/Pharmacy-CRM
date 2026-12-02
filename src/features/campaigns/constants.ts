/**
 * Shared campaign constants and form types.
 *
 * Both the campaigns screen and its modal need the channel list and the shape of
 * the draft form, so they live here instead of being duplicated.
 */

export const CHANNELS = ["پیامک", "تماس", "ایمیل", "پیام‌رسان"];

export const CAMPAIGN_STATUSES = ["پیش‌نویس", "زمان‌بندی شده", "ارسال شده"];

export type CampaignForm = {
  title: string;
  channel: string;
  audience: string;
  message: string;
  status: string;
  scheduledFor: string;
};

export const EMPTY_CAMPAIGN_FORM: CampaignForm = {
  title: "",
  channel: CHANNELS[0],
  audience: "همه مشتریان",
  message: "",
  status: CAMPAIGN_STATUSES[0],
  scheduledFor: new Date().toISOString().slice(0, 10),
};
