"use client";

import { useState } from "react";
import { PLATFORMS, PlatformGlyph } from "@/components/platform-glyph";
import SquishSwitch from "@/components/reactbits/squish-switch";
import SwipeToast from "@/components/reactbits/swipe-toast";
import StatusMark from "@/components/reactbits/status-mark";
import UiIcon from "@/components/ui-icon";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { hostOf } from "@/lib/format";
import type { LinkItem, PlatformKey } from "@/lib/types";

type Draft = {
  title: string;
  url: string;
  hint: string;
  platform: PlatformKey;
  featured: boolean;
};

const EMPTY: Draft = { title: "", url: "", hint: "", platform: "site", featured: false };

export default function LinksManager({ links }: { links: LinkItem[] }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);

  const startNew = () => {
    setEditing("new");
    setDraft(EMPTY);
  };

  const startEdit = (link: LinkItem) => {
    setEditing(link.id);
    setDraft({ title: link.title, url: link.url, hint: link.hint, platform: link.platform, featured: link.featured });
  };

  const save = async () => {
    if (!draft.title.trim()) {
      setToast("先填链接标题");
      return;
    }
    const payload = editing === "new" ? { ...draft } : { ...draft, id: editing };
    const result = await run(
      editing === "new" ? "link.create" : "link.update",
      payload,
      editing === "new" ? "链接已添加" : "修改已保存",
    );
    if (result.ok) setEditing(null);
  };

  const remove = async (link: LinkItem) => {
    if (!window.confirm(`删除「${link.title}」？这条链接的点击数据会一并移除。`)) return;
    await run("link.delete", { id: link.id }, "已删除");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">链接</h1>
          <p className="page-desc">顺序就是主页上的顺序。停用的链接不会出现在公开页，但历史点击数会保留。</p>
        </div>
        <div className="top-actions">
          <button type="button" className="btn btn-sm btn-primary" onClick={startNew}>
            <UiIcon name="circle-plus" size={13} color="#fff" />
            新建链接
          </button>
        </div>
      </div>

      {editing ? (
        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">
              <UiIcon name={editing === "new" ? "circle-plus" : "pencil"} size={15} />
              {editing === "new" ? "新建链接" : "编辑链接"}
            </span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}>
              取消
            </button>
          </header>
          <div className="panel-body">
            <div className="form-grid form-grid--2">
              <label className="field">
                <span className="field-label">标题</span>
                <input
                  className="input"
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  placeholder="最新视频"
                  maxLength={80}
                />
              </label>
              <label className="field">
                <span className="field-label">副标题（可留空）</span>
                <input
                  className="input"
                  value={draft.hint}
                  onChange={(event) => setDraft({ ...draft, hint: event.target.value })}
                  placeholder="B 站 · 12 分钟"
                  maxLength={60}
                />
              </label>
            </div>
            <label className="field">
              <span className="field-label">链接地址</span>
              <input
                className="input"
                value={draft.url}
                onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                placeholder="https://example.com/page"
              />
            </label>
            <div className="form-grid form-grid--2">
              <label className="field">
                <span className="field-label">图标</span>
                <select
                  className="select"
                  value={draft.platform}
                  onChange={(event) => setDraft({ ...draft, platform: event.target.value as PlatformKey })}
                >
                  {PLATFORMS.map((platform) => (
                    <option key={platform.key} value={platform.key}>
                      {platform.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="field">
                <span className="field-label">重点展示</span>
                <div style={{ height: 36, display: "flex", alignItems: "center" }}>
                  <SquishSwitch
                    checked={draft.featured}
                    onChange={(next) => setDraft({ ...draft, featured: next })}
                    label={draft.featured ? "带强调边框" : "普通样式"}
                  />
                </div>
              </div>
            </div>
            <div className="form-actions">
              <span className="hint">保存后立即在主页生效。</span>
              <button type="button" className="btn" onClick={() => setEditing(null)}>
                取消
              </button>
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
            <UiIcon name="link-2" size={15} />
            全部链接
            <span className="panel-note">{links.length}</span>
          </span>
          <span className="panel-note">拖不动？用 ↑ ↓ 调顺序</span>
        </header>
        <div className="panel-body panel-body--tight">
          {links.length === 0 ? (
            <p className="empty">一条都没有。先加「最新视频」或「作品集」，主页才有内容。</p>
          ) : (
            links.map((link, index) => (
              <div className="list-row" key={link.id} style={{ opacity: link.enabled ? 1 : 0.62 }}>
                <div>
                  <div className="list-title">
                    <PlatformGlyph platform={link.platform} size={15} />
                    <span>{link.title}</span>
                    {link.featured ? <StatusMark tone="ok">重点</StatusMark> : null}
                  </div>
                  <div className="list-meta">
                    <span>{hostOf(link.url)}</span>
                    <span>·</span>
                    <span>{link.clicks} 次点击</span>
                    {link.hint ? (
                      <>
                        <span>·</span>
                        <span>{link.hint}</span>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="list-actions">
                  <SquishSwitch
                    checked={link.enabled}
                    onChange={() => run("link.toggle", { id: link.id })}
                    label=""
                  />
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="上移"
                    disabled={index === 0 || busy}
                    onClick={() => run("link.move", { id: link.id, direction: -1 }, "顺序已调整")}
                  >
                    <UiIcon name="arrow-up" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="下移"
                    disabled={index === links.length - 1 || busy}
                    onClick={() => run("link.move", { id: link.id, direction: 1 }, "顺序已调整")}
                  >
                    <UiIcon name="arrow-down" size={13} />
                  </button>
                  <button type="button" className="btn btn-icon btn-sm" aria-label="编辑" onClick={() => startEdit(link)}>
                    <UiIcon name="pencil" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm btn-danger"
                    aria-label="删除"
                    onClick={() => remove(link)}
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
