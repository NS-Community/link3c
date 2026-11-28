"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import UiIcon from "@/components/ui-icon";

/** 首页与注册页共用的「认领地址」表单。 */
export default function ClaimForm({
  host,
  compact = false,
  disabled = false,
}: {
  host: string;
  compact?: boolean;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", slug, password, name }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setBusy(false);
    if (!data.ok) {
      setError(data.error || "创建失败，请重试");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <form className="claim-form" onSubmit={submit}>
      <div className="claim-box">
        <div className="claim-row">
          <span className="claim-prefix">{host.replace(/^https?:\/\//, "")}/</span>
          <input
            className="claim-input"
            value={slug}
            onChange={(event) => setSlug(event.target.value.toLowerCase())}
            placeholder="你的用户名"
            aria-label="页面地址"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {!compact ? (
          <div className="claim-row claim-row--plain">
            <input
              className="claim-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="昵称（可以之后改）"
              aria-label="昵称"
              maxLength={40}
            />
          </div>
        ) : null}

        <div className="claim-row claim-row--plain">
          <input
            className="claim-input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="密码，至少 6 位"
            aria-label="密码"
            autoComplete="new-password"
          />
        </div>
      </div>

      {error ? <div className="login-error">{error}</div> : null}

      <button className="btn btn-primary claim-submit" type="submit" disabled={busy || disabled}>
        <UiIcon name="circle-plus" size={15} color="#fff" />
        {busy ? "正在创建…" : "创建我的页面"}
      </button>

      {disabled ? (
        <p className="hint" style={{ margin: 0 }}>
          当前站点运行在演示模式（没有接 KV 存储），注册会随实例重启丢失，先关掉了入口。
        </p>
      ) : (
        <p className="hint" style={{ margin: 0 }}>
          已经有页面？<Link href="/login" style={{ color: "var(--accent)" }}>直接登录</Link>
        </p>
      )}
    </form>
  );
}
