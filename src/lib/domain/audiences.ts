/**
 * Campaign audience segments.
 *
 * Both the campaign list (audience sizes) and the "send" endpoint must use the
 * same definition of each segment, so the rules live here once as SQL fragments
 * and are always combined with the SMS opt-in flag.
 */

import { customers } from "@/db/schema";
import { eq, sql, type SQL } from "drizzle-orm";

export const AUDIENCE_RULES = {
  "همه مشتریان": null,
  "مشتریان طلایی": sql`${customers.loyaltyTier} = 'طلایی'`,
  "مشتریان نقره‌ای": sql`${customers.loyaltyTier} = 'نقره‌ای'`,
  "بیماران مزمن": sql`coalesce(${customers.chronicConditions}, '—') <> '—'`,
  "بیماران دیابتی": sql`coalesce(${customers.chronicConditions}, '') ilike '%دیابت%'`,
  "مشتریان غیرفعال": sql`(${customers.lastVisitAt} is null or ${customers.lastVisitAt} < now() - interval '45 days')`,
} satisfies Record<string, SQL | null>;

export type AudienceName = keyof typeof AUDIENCE_RULES;

export const AUDIENCES = Object.keys(AUDIENCE_RULES) as AudienceName[];

/** Recipients of a segment: audience rule AND an active SMS opt-in. */
export function optInFilter(audience: string) {
  const rule = AUDIENCE_RULES[audience as AudienceName] ?? null;
  return rule
    ? sql`${rule} and ${customers.smsOptIn} = true`
    : eq(customers.smsOptIn, true);
}
