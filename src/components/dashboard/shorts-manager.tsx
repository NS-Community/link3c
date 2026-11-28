"use client";

import { useState } from "react";
import SquishSwitch from "@/components/reactbits/squish-switch";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import CopyButton from "@/components/dashboard/copy-button";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { hostOf } from "@/lib/format";
import type { ShortLink } from "@/lib/types";

export default function ShortsManager({ shorts, origin, slug }: { shorts: ShortLink[]; origin: string; slug: string }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [code, setCode] = useState("");
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");

  const create = async () => {
    const result = await run("short.create", { code, target, note }, "短链已创建");
    if (result.ok) {
      setCode("");
      setTarget("");
      setNote("");
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">短链</h1>
          <p className="page-desc">印在视频简介、二维码上的固定地址。目标页面换了，短链不用换。</p>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="circle-plus" size={15} />
            新建短链
          </span>
          <span className="panel-note">格式：{origin.replace(/^https?:\/\//, "")}/s/{slug}/你的短码</span>
        </header>
        <div className="panel-body">
          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">短码</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="hint" style={{ flex: "none" }}>
                  /s/
                </span>
                <input
                  className="input"
                  value={code}
                  onChange={(event) => setCode(event.target.value.toLowerCase())}
                  placeholder="ma"
                  maxLength={24}
                />
              </div>
            </label>
            <label className="field">
              <span className="field-label">备注（只给自己看）</span>
              <input
                className="input"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="公众号入口"
                maxLength={60}
              />
            </label>
          </div>
          <label className="field">
            <span className="field-label">目标地址</span>
            <input
              className="input"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="https://mp.weixin.qq.com/s/..."
            />
          </label>
          <div className="form-actions">
            <span className="hint">短码建好后不要改，改了旧二维码就失效了。</span>
            <button type="button" className="btn btn-primary" onClick={create} disabled={busy}>
              {busy ? "创建中…" : "创建短链"}
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="arrow-up-right" size={15} />
            已有短链
            <span className="panel-note">{shorts.length}</span>
          </span>
        </header>
        <div className="panel-body panel-body--tight">
          {shorts.length === 0 ? (
            <p className="empty">还没有短链。先把最常发的那条地址做成短链。</p>
          ) : (
            shorts.map((short) => (
              <div className="list-row" key={short.id} style={{ opacity: short.enabled ? 1 : 0.62 }}>
                <div>
                  <div className="list-title">
                    <UiIcon name="link-2" size={15} />
                    <span>/s/{slug}/{short.code}</span>
                    {short.note ? <span className="list-meta">{short.note}</span> : null}
                  </div>
                  <div className="list-meta">
                    <span>{hostOf(short.target)}</span>
                    <span>·</span>
                    <span>{short.clicks} 次跳转</span>
                  </div>
                </div>
                <div className="list-actions">
                  <CopyButton text={`${origin}/s/${slug}/${short.code}`} label="复制" />
                  <a
                    className="btn btn-icon btn-sm"
                    href={`/api/qr?text=${encodeURIComponent(`${origin}/s/${slug}/${short.code}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="二维码"
                    title="二维码"
                  >
                    <UiIcon name="qr-code" size={13} />
                  </a>
                  <SquishSwitch
                    checked={short.enabled}
                    onChange={() => run("short.toggle", { id: short.id })}
                    label=""
                  />
                  <button
                    type="button"
                    className="btn btn-icon btn-sm btn-danger"
                    aria-label="删除"
                    onClick={() => {
                      if (window.confirm(`删除 /s/${slug}/${short.code}？`)) run("short.delete", { id: short.id }, "已删除");
                    }}
                  >
                    <UiIcon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
