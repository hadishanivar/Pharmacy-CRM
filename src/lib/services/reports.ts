/** Reporting read model: revenue, product, customer and payment analytics. */

import { ensureSeeded } from "@/lib/seed";
import { sql } from "drizzle-orm";
import { queryRows as q } from "./queries";

export async function getReports() {
  await ensureSeeded();

  const monthly = await q<{ month: string; total: string; cnt: string }>(sql`
    select to_char(d, 'YYYY-MM') as month,
           coalesce(sum(s.final_amount), 0)::text as total,
           count(s.id)::text as cnt
    from generate_series(date_trunc('month', current_date) - interval '5 months',
                         date_trunc('month', current_date), interval '1 month') d
    left join sales s on date_trunc('month', s.created_at) = d
    group by d order by d
  `);

  const byCategory = await q<{ category: string; revenue: string; qty: string }>(sql`
    select m.category, sum(si.line_total)::text as revenue, sum(si.quantity)::text as qty
    from sale_items si join medicines m on m.id = si.medicine_id
    group by m.category order by sum(si.line_total) desc
  `);

  const byInsurance = await q<{ insurance: string; cnt: string; spent: string }>(sql`
    select insurance, count(*)::text as cnt, coalesce(sum(total_spent),0)::text as spent
    from customers group by insurance order by sum(total_spent) desc
  `);

  const tiers = await q<{ loyalty_tier: string; cnt: string; spent: string }>(sql`
    select loyalty_tier, count(*)::text as cnt, coalesce(sum(total_spent),0)::text as spent
    from customers group by loyalty_tier
  `);

  const topProducts = await q<{
    name: string;
    category: string;
    qty: string;
    revenue: string;
  }>(sql`
    select m.name, m.category, sum(si.quantity)::text as qty, sum(si.line_total)::text as revenue
    from sale_items si join medicines m on m.id = si.medicine_id
    group by m.name, m.category order by sum(si.line_total) desc limit 12
  `);

  const topCustomers = await q<{
    id: string;
    full_name: string;
    phone: string;
    loyalty_tier: string;
    total_spent: string;
    visits_count: string;
  }>(sql`
    select id::text, full_name, phone, loyalty_tier, total_spent::text, visits_count::text
    from customers order by total_spent desc limit 12
  `);

  const inactive = await q<{
    id: string;
    full_name: string;
    phone: string;
    last_visit_at: string | null;
  }>(sql`
    select id::text, full_name, phone, last_visit_at::text
    from customers
    where last_visit_at is null or last_visit_at < now() - interval '30 days'
    order by last_visit_at asc nulls first
    limit 10
  `);

  const payments = await q<{ payment_method: string; cnt: string; total: string }>(sql`
    select payment_method, count(*)::text as cnt, sum(final_amount)::text as total
    from sales group by payment_method order by sum(final_amount) desc
  `);

  return {
    monthly,
    byCategory,
    byInsurance,
    tiers,
    topProducts,
    topCustomers,
    inactive,
    payments,
  };
}

