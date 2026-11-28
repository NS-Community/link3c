"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import UiIcon from "@/components/ui-icon";

export default function LoginForm({ defaultSlug = "" }: { defaultSlug?: string }) {
  const router = useRouter();
  const [slug, setSlug] = useState(defaultSlug);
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
      body: JSON.stringify({ action: "login", slug, password }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setBusy(false);
    if (data.ok) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }
    setError(data.error || "登录失败，请重试");
  };

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label className="field">
        <span className="field-label">页面地址</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="hint" style={{ flex: "none" }}>
            /
          </span>
          <input
            className="input"
            value={slug}
            onChange={(event) => setSlug(event.target.value.toLowerCase())}
            placeholder="你的用户名"
            autoComplete="username"
            autoFocus
          />
        </div>
      </label>

      <label className="field">
        <span className="field-label">密码</span>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="注册时设的密码"
          autoComplete="current-password"
        />
      </label>

      {error ? <div className="login-error">{error}</div> : null}

      <button className="btn btn-primary" type="submit" disabled={busy} style={{ height: 38 }}>
        <UiIcon name="arrow-up-right" size={15} color="#fff" />
        {busy ? "正在验证…" : "登录"}
      </button>

      <p className="hint" style={{ margin: 0, textAlign: "center" }}>
        还没有页面？<Link href="/register" style={{ color: "var(--accent)" }}>去注册一个</Link>
      </p>
    </form>
  );
}
