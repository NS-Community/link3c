"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

/** 后台所有写操作统一走这个 hook：一个入口 + 一条轻提示。 */
export function useDashboard() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const run = useCallback(
    async (
      op: string,
      payload: Record<string, unknown> = {},
      successMessage?: string,
    ): Promise<{ ok: boolean; id?: string; error?: string }> => {
      setBusy(true);
      try {
        const res = await fetch("/api/user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ op, payload }),
        });
        const data = (await res.json().catch(() => ({ ok: false, error: "网络异常" }))) as {
          ok?: boolean;
          id?: string;
          error?: string;
        };
        if (!data.ok) {
          setToast(data.error || "操作没有成功");
          return { ok: false, error: data.error };
        }
        router.refresh();
        if (successMessage) setToast(successMessage);
        return { ok: true, id: data.id };
      } catch {
        setToast("网络异常，稍后再试");
        return { ok: false, error: "网络异常" };
      } finally {
        setBusy(false);
      }
    },
    [router],
  );

  return { run, busy, toast, setToast };
}
