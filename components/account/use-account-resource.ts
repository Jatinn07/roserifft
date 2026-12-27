"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/client-api";

export function useAccountResource<T>(url: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ url: string; attempt: number; data?: T; error?: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    apiRequest<T>(url, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ url, attempt, data });
    }).catch((error: Error) => {
      if (!controller.signal.aborted) setResult({ url, attempt, error: error.message });
    });
    return () => controller.abort();
  }, [url, attempt]);
  const current = result?.url === url && result?.attempt === attempt ? result : null;
  return { data: current?.data, error: current?.error, loading: !current, reload: () => setAttempt((value) => value + 1) };
}
