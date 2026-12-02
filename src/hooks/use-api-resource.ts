/**
 * `useApiResource` — the one place client screens fetch their data.
 *
 * It mirrors the pattern the screens previously repeated by hand (fetch on
 * mount, re-fetch when the URL changes, aborting stale requests) and adds
 * loading/error state plus a manual `refresh()`.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api/client";

export type ApiResource<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

export function useApiResource<T>(url: string | null, options?: { delay?: number }): ApiResource<T> {
  const delay = options?.delay ?? 0;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const controller = useRef<AbortController | null>(null);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    /* No URL means "nothing to load"; the derived flags stay inert. */
    if (!url) return;

    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;

    /* State updates are scheduled, never synchronous inside the effect body. */
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      api
        .get<T>(url, { signal: current.signal })
        .then((payload) => {
          if (current.signal.aborted) return;
          setData(payload);
          setLoading(false);
        })
        .catch((cause: unknown) => {
          if (current.signal.aborted) return;
          setError(cause instanceof Error ? cause.message : "بارگذاری ناموفق بود");
          setLoading(false);
        });
    }, delay);

    return () => {
      clearTimeout(timer);
      current.abort();
    };
  }, [url, delay, revision]);

  return { data, loading, error, refresh };
}
