/**
 * Demo-data endpoint: rebuilds the synthetic dataset.
 *
 * Intended for development only — it truncates application tables. There is no
 * authentication here by design (it ships with the demo), so keep it disabled or
 * protected before deploying with real data.
 */

import { ok, serverError } from "@/lib/http/api";
import { runSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    return ok({ ok: true, ...(await runSeed()) });
  } catch {
    return serverError("بازسازی داده نمونه ناموفق بود");
  }
}
