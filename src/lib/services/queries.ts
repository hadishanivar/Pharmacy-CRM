/**
 * Low-level typed SQL helper shared by the report services.
 *
 * Drizzle's `db.execute` returns driver-shaped rows; this wrapper keeps the
 * generic casting in one place so each report module stays declarative.
 */

import { db } from "@/db";
import type { SQL } from "drizzle-orm";

export type Row = Record<string, unknown>;

export async function queryRows<T extends Row>(statement: SQL): Promise<T[]> {
  const res = await db.execute<T>(statement);
  return res.rows as T[];
}
