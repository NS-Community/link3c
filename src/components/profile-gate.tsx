"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UiIcon from "@/components/ui-icon";

/** 页面设置了访问密码时的门：输入正确后写 cookie 再刷新。 */
export default function ProfileGate({
  slug,
  name,
  hint,
}: {
  slug: string;
  name: string;
  hint: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!value.trim()) {
      setError("先输入密码");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, password: value }),
      });
      const data = (await res.json().catch(() => ({ ok: false, error: "网络异常" }))) as {
        ok?: boolean;
        error?: string;
      };
      if (!data.ok) {
        setError(data.error || "密码不对");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="gate">
      <div className="gate-card">
        <span className="gate-badge">
          <UiIcon name="lock" size={15} />
        </span>
        <h1 className="gate-name">{name}</h1>
        <p className="gate-desc">这个页面需要密码才能打开。</p>
        <form onSubmit={submit}>
          <input
            className="gate-input"
            type="password"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="访问密码"
            maxLength={12}
            autoFocus
          />
          {error ? <span className="gate-error">{error}</span> : null}
          {hint ? <span className="gate-hint">{hint}</span> : null}
          <button type="submit" className="gate-submit" disabled={busy}>
            {busy ? "验证中…" : "进入"}
          </button>
        </form>
      </div>
    </div>
  );
}
