"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UiIcon from "@/components/ui-icon";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setBusy(false);
    if (data.ok) {
      router.replace("/admin");
      router.refresh();
      return;
    }
    setError(data.error || "登录失败，请重试");
  };

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label className="field">
        <span className="field-label">后台密码</span>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="输入 ADMIN_PASSWORD"
          autoFocus
          autoComplete="current-password"
        />
      </label>
      {error ? <div className="login-error">{error}</div> : null}
      <button className="btn btn-primary" type="submit" disabled={busy} style={{ height: 38 }}>
        <UiIcon name="log-out" size={15} color="#fff" />
        {busy ? "正在验证…" : "进入后台"}
      </button>
    </form>
  );
}
