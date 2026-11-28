"use client";

import { useState } from "react";
import { PLATFORMS, PlatformGlyph } from "@/components/platform-glyph";
import SquishSwitch from "@/components/reactbits/squish-switch";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { hostOf } from "@/lib/format";
import { PLATFORM_LABELS } from "@/lib/platforms";
import type { PlatformKey, SocialItem } from "@/lib/types";

export default function SocialsManager({ socials }: { socials: SocialItem[] }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [editing, setEditing] = useState<string | null>(null);
  const [platform, setPlatform] = useState<PlatformKey>("bilibili");
  const [url, setUrl] = useState("");

  const startNew = () => {
    setEditing("new");
    setPlatform("bilibili");
    setUrl("");
  };

  const startEdit = (social: SocialItem) => {
    setEditing(social.id);
    setPlatform(social.platform);
    setUrl(social.url);
  };

  const save = async () => {
    const payload = editing === "new" ? { platform, url } : { id: editing, platform, url };
    const result = await run(editing === "new" ? "social.create" : "social.update", payload, "已保存");
    if (result.ok) setEditing(null);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">社交图标</h1>
          <p className="page-desc">显示在昵称下方的一行图标。建议控制在 5—7 个，多了会把链接挤下去。</p>
        </div>
        <div className="top-actions">
          <button type="button" className="btn btn-sm btn-primary" onClick={startNew}>
            <UiIcon name="circle-plus" size={13} color="#fff" />
            添加图标
          </button>
        </div>
      </div>

      {editing ? (
        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">
              <UiIcon name={editing === "new" ? "circle-plus" : "pencil"} size={15} />
              {editing === "new" ? "添加入口" : "编辑入口"}
            </span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}>
              取消
            </button>
          </header>
          <div className="panel-body">
            <div className="form-grid form-grid--2">
              <label className="field">
                <span className="field-label">平台</span>
                <select
                  className="select"
                  value={platform}
                  onChange={(event) => setPlatform(event.target.value as PlatformKey)}
                >
                  {PLATFORMS.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field-label">主页地址</span>
                <input
                  className="input"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://space.bilibili.com/xxx"
                />
              </label>
            </div>
            <div className="form-actions">
              <span className="hint">图标直接用平台轮廓，不用上传图片。</span>
              <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
                {busy ? "保存中…" : "保存"}
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="users" size={15} />
            入口列表
            <span className="panel-note">{socials.length}</span>
          </span>
        </header>
        <div className="panel-body panel-body--tight">
          {socials.length === 0 ? (
            <p className="empty">还没有社交图标，主页社交行会空着。</p>
          ) : (
            socials.map((social, index) => (
              <div className="list-row" key={social.id} style={{ opacity: social.enabled ? 1 : 0.62 }}>
                <div>
                  <div className="list-title">
                    <PlatformGlyph platform={social.platform} size={15} />
                    <span>{PLATFORM_LABELS[social.platform]}</span>
                  </div>
                  <div className="list-meta">
                    <span>{hostOf(social.url)}</span>
                  </div>
                </div>
                <div className="list-actions">
                  <SquishSwitch
                    checked={social.enabled}
                    onChange={() => run("social.toggle", { id: social.id })}
                    label=""
                  />
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="上移"
                    disabled={index === 0 || busy}
                    onClick={() => run("social.move", { id: social.id, direction: -1 })}
                  >
                    <UiIcon name="arrow-up" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="下移"
                    disabled={index === socials.length - 1 || busy}
                    onClick={() => run("social.move", { id: social.id, direction: 1 })}
                  >
                    <UiIcon name="arrow-down" size={13} />
                  </button>
                  <button type="button" className="btn btn-icon btn-sm" aria-label="编辑" onClick={() => startEdit(social)}>
                    <UiIcon name="pencil" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm btn-danger"
                    aria-label="删除"
                    onClick={() => run("social.delete", { id: social.id }, "已删除")}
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
