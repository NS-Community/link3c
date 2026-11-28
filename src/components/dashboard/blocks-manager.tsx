"use client";

import { useState } from "react";
import { PLATFORMS, PlatformGlyph } from "@/components/platform-glyph";
import SquishSwitch from "@/components/reactbits/squish-switch";
import SwipeToast from "@/components/reactbits/swipe-toast";
import StatusMark from "@/components/reactbits/status-mark";
import UiIcon from "@/components/ui-icon";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { BLOCK_LABEL, BLOCK_TYPES, LAYOUT_LABEL } from "@/lib/blocks";
import { hostOf } from "@/lib/format";
import type { Block, BlockType, PlatformKey } from "@/lib/types";

type Draft = {
  type: BlockType;
  title: string;
  text: string;
  hint: string;
  url: string;
  platform: PlatformKey;
  featured: boolean;
  layout: Block["layout"];
  imagesText: string;
};

const EMPTY: Draft = {
  type: "link",
  title: "",
  text: "",
  hint: "",
  url: "",
  platform: "site",
  featured: false,
  layout: "single",
  imagesText: "",
};

const TYPE_ICON: Record<BlockType, string> = {
  link: "link-2",
  group: "layout-grid",
  text: "file-text",
  image: "image",
  video: "video",
  music: "music",
  copy: "copy",
  file: "file-text",
  form: "message-square",
  map: "map-pin",
  qr: "qr-code",
  divider: "arrow-down",
};

export default function BlocksManager({
  blocks,
  formCounts,
}: {
  blocks: Block[];
  formCounts: Record<string, number>;
}) {
  const { run, busy, toast, setToast } = useDashboard();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [pickType, setPickType] = useState(false);

  const startNew = (type: BlockType) => {
    setEditing("new");
    setDraft({ ...EMPTY, type });
    setPickType(false);
  };

  const startEdit = (block: Block) => {
    setEditing(block.id);
    setDraft({
      type: block.type,
      title: block.title,
      text: block.text,
      hint: block.hint,
      url: block.url,
      platform: block.platform,
      featured: block.featured,
      layout: block.layout,
      imagesText: block.images.join("\n"),
    });
  };

  const save = async () => {
    const payload = {
      type: draft.type,
      title: draft.title,
      text: draft.text,
      hint: draft.hint,
      url: draft.url,
      platform: draft.platform,
      featured: draft.featured,
      layout: draft.layout,
      images: draft.imagesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };
    const result = await run(
      editing === "new" ? "block.create" : "block.update",
      editing === "new" ? payload : { ...payload, id: editing },
      editing === "new" ? "模块已添加" : "修改已保存",
    );
    if (result.ok) setEditing(null);
  };

  const remove = async (block: Block) => {
    if (!window.confirm(`删除「${block.title || BLOCK_LABEL[block.type]}」？这个模块的点击数据会一起删掉。`)) return;
    await run("block.delete", { id: block.id }, "已删除");
  };

  const draftMeta = draft.type;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">内容</h1>
          <p className="page-desc">
            主页就是这一串模块，从上到下。链接、文本、图片、视频、表单都能穿插着放，改完立刻生效。
          </p>
        </div>
        <div className="top-actions">
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setPickType((value) => !value)}>
            <UiIcon name="circle-plus" size={13} color="#fff" />
            新建模块
          </button>
        </div>
      </div>

      {pickType ? (
        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">选一个类型</span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPickType(false)}>
              收起
            </button>
          </header>
          <div className="panel-body">
            <div className="type-grid">
              {BLOCK_TYPES.map((item) => (
                <button key={item.type} type="button" className="type-card" onClick={() => startNew(item.type)}>
                  <span className="type-icon">
                    <UiIcon name={TYPE_ICON[item.type]} size={16} />
                  </span>
                  <span className="type-name">{item.label}</span>
                  <span className="type-desc">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {editing ? (
        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">
              <UiIcon name={editing === "new" ? "circle-plus" : "pencil"} size={15} />
              {editing === "new" ? `新建${BLOCK_LABEL[draftMeta]}` : `编辑${BLOCK_LABEL[draftMeta]}`}
            </span>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEditing(null)}>
              取消
            </button>
          </header>
          <div className="panel-body">
            {draftMeta === "link" ? (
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
            ) : null}

            {draftMeta === "group" ? (
              <label className="field">
                <span className="field-label">分组标题</span>
                <input
                  className="input"
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  placeholder="视频"
                  maxLength={40}
                />
              </label>
            ) : null}

            {draftMeta === "text" ? (
              <label className="field">
                <span className="field-label">正文</span>
                <textarea
                  className="textarea"
                  rows={5}
                  value={draft.text}
                  onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                  placeholder="写一段话，支持换行。"
                  maxLength={400}
                />
              </label>
            ) : null}

            {draftMeta === "copy" ? (
              <div className="form-grid form-grid--2">
                <label className="field">
                  <span className="field-label">标题</span>
                  <input
                    className="input"
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    placeholder="网盘提取码"
                    maxLength={40}
                  />
                </label>
                <label className="field">
                  <span className="field-label">要复制的内容</span>
                  <input
                    className="input"
                    value={draft.text}
                    onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                    placeholder="jy3c"
                    maxLength={120}
                  />
                </label>
              </div>
            ) : null}

            {draftMeta === "copy" ? (
              <label className="field">
                <span className="field-label">提示（可留空）</span>
                <input
                  className="input"
                  value={draft.hint}
                  onChange={(event) => setDraft({ ...draft, hint: event.target.value })}
                  placeholder="粘贴到网盘页面"
                  maxLength={60}
                />
              </label>
            ) : null}

            {draftMeta === "image" ? (
              <>
                <label className="field">
                  <span className="field-label">图片地址，一行一张（最多 9 张）</span>
                  <textarea
                    className="textarea"
                    rows={4}
                    value={draft.imagesText}
                    onChange={(event) => setDraft({ ...draft, imagesText: event.target.value })}
                    placeholder="/photo.jpg&#10;https://example.com/a.jpg"
                  />
                </label>
                <div className="form-grid form-grid--2">
                  <label className="field">
                    <span className="field-label">布局</span>
                    <select
                      className="select"
                      value={draft.layout}
                      onChange={(event) => setDraft({ ...draft, layout: event.target.value as Block["layout"] })}
                    >
                      {(Object.keys(LAYOUT_LABEL) as Block["layout"][]).map((key) => (
                        <option key={key} value={key}>
                          {LAYOUT_LABEL[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span className="field-label">说明（可留空）</span>
                    <input
                      className="input"
                      value={draft.text}
                      onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                      placeholder="这一期的封面"
                      maxLength={80}
                    />
                  </label>
                </div>
              </>
            ) : null}

            {draftMeta === "link" || draftMeta === "video" || draftMeta === "file" ? (
              <label className="field">
                <span className="field-label">
                  {draftMeta === "video" ? "视频地址（B 站 / YouTube / mp4）" : draftMeta === "file" ? "文件地址" : "链接地址"}
                </span>
                <input
                  className="input"
                  value={draft.url}
                  onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                  placeholder={draftMeta === "video" ? "https://www.bilibili.com/video/BV..." : "https://example.com/page"}
                />
              </label>
            ) : null}

            {draftMeta === "video" || draftMeta === "file" ? (
              <label className="field">
                <span className="field-label">{draftMeta === "video" ? "视频标题" : "文件标题"}</span>
                <input
                  className="input"
                  value={draft.title}
                  onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  placeholder={draftMeta === "video" ? "最新一期" : "课程大纲"}
                  maxLength={80}
                />
              </label>
            ) : null}

            {draftMeta === "video" ? (
              <label className="field">
                <span className="field-label">封面图地址（可留空，留空显示播放占位）</span>
                <input
                  className="input"
                  value={draft.imagesText}
                  onChange={(event) => setDraft({ ...draft, imagesText: event.target.value })}
                  placeholder="/cover.jpg"
                />
              </label>
            ) : null}

            {draftMeta === "video" || draftMeta === "file" ? (
              <label className="field">
                <span className="field-label">说明（可留空）</span>
                <input
                  className="input"
                  value={draft.hint}
                  onChange={(event) => setDraft({ ...draft, hint: event.target.value })}
                  placeholder={draftMeta === "file" ? "PDF · 6 页" : "B 站 · 12 分钟"}
                  maxLength={60}
                />
              </label>
            ) : null}

            {draftMeta === "music" ? (
              <div className="form-grid form-grid--2">
                <label className="field">
                  <span className="field-label">音频标题</span>
                  <input
                    className="input"
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    placeholder="一段环境录音"
                    maxLength={60}
                  />
                </label>
                <label className="field">
                  <span className="field-label">音频地址（mp3 / m4a）</span>
                  <input
                    className="input"
                    value={draft.url}
                    onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                    placeholder="https://example.com/audio.mp3"
                  />
                </label>
              </div>
            ) : null}

            {draftMeta === "map" ? (
              <div className="form-grid form-grid--2">
                <label className="field">
                  <span className="field-label">标题</span>
                  <input
                    className="input"
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    placeholder="工作室"
                    maxLength={40}
                  />
                </label>
                <label className="field">
                  <span className="field-label">地址</span>
                  <input
                    className="input"
                    value={draft.text}
                    onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                    placeholder="邢台 · 桥东区"
                    maxLength={80}
                  />
                </label>
              </div>
            ) : null}

            {draftMeta === "map" ? (
              <>
                <label className="field">
                  <span className="field-label">地图链接（可留空，默认高德搜索）</span>
                  <input
                    className="input"
                    value={draft.url}
                    onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                    placeholder="https://uri.amap.com/..."
                  />
                </label>
                <label className="field">
                  <span className="field-label">提示（可留空）</span>
                  <input
                    className="input"
                    value={draft.hint}
                    onChange={(event) => setDraft({ ...draft, hint: event.target.value })}
                    placeholder="线下只接预约"
                    maxLength={60}
                  />
                </label>
              </>
            ) : null}

            {draftMeta === "qr" ? (
              <>
                <div className="form-grid form-grid--2">
                  <label className="field">
                    <span className="field-label">标题</span>
                    <input
                      className="input"
                      value={draft.title}
                      onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                      placeholder="公众号 / 群"
                      maxLength={40}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">扫码打开的链接（留空则指向本页）</span>
                    <input
                      className="input"
                      value={draft.url}
                      onChange={(event) => setDraft({ ...draft, url: event.target.value })}
                      placeholder="https://mp.weixin.qq.com/..."
                    />
                  </label>
                </div>
                <label className="field">
                  <span className="field-label">说明（可留空）</span>
                  <input
                    className="input"
                    value={draft.text}
                    onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                    placeholder="扫码关注，每周三更新"
                    maxLength={120}
                  />
                </label>
              </>
            ) : null}

            {draftMeta === "form" ? (
              <>
                <div className="form-grid form-grid--2">
                  <label className="field">
                    <span className="field-label">表单标题</span>
                    <input
                      className="input"
                      value={draft.title}
                      onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                      placeholder="合作咨询"
                      maxLength={40}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">提交成功后的提示</span>
                    <input
                      className="input"
                      value={draft.hint}
                      onChange={(event) => setDraft({ ...draft, hint: event.target.value })}
                      placeholder="收到，工作日回复。"
                      maxLength={60}
                    />
                  </label>
                </div>
                <label className="field">
                  <span className="field-label">说明</span>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={draft.text}
                    onChange={(event) => setDraft({ ...draft, text: event.target.value })}
                    placeholder="留个称呼和联系方式，说清楚要做什么。"
                    maxLength={200}
                  />
                </label>
              </>
            ) : null}

            {draftMeta === "divider" ? <p className="hint">分隔线不需要填内容，保存后主页上会多一条横线。</p> : null}

            {draftMeta === "link" ? (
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
            ) : null}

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
            <UiIcon name="layout-grid" size={15} />
            全部模块
            <span className="panel-note">{blocks.length}</span>
          </span>
          <span className="panel-note">顺序就是主页上的顺序</span>
        </header>
        <div className="panel-body panel-body--tight">
          {blocks.length === 0 ? (
            <p className="empty">一个模块都没有。先加「链接」或「文本」，主页才有内容。</p>
          ) : (
            blocks.map((block, index) => (
              <div className="list-row" key={block.id} style={{ opacity: block.enabled ? 1 : 0.62 }}>
                <div>
                  <div className="list-title">
                    <span className="block-badge">{BLOCK_LABEL[block.type]}</span>
                    {block.type === "link" ? <PlatformGlyph platform={block.platform} size={14} /> : null}
                    <span>{block.title || block.text || BLOCK_LABEL[block.type]}</span>
                    {block.featured ? <StatusMark tone="ok">重点</StatusMark> : null}
                  </div>
                  <div className="list-meta">
                    {block.type === "link" && block.url ? <span>{hostOf(block.url)}</span> : null}
                    {block.type === "file" && block.url ? <span>{hostOf(block.url)}</span> : null}
                    {block.type === "form" ? <span>{formCounts[block.id] ?? 0} 条留言</span> : null}
                    {block.type === "image" ? <span>{block.images.length} 张 · {LAYOUT_LABEL[block.layout]}</span> : null}
                    {block.type === "link" ? <span>{block.clicks} 次点击</span> : null}
                    {block.hint && block.type !== "link" ? <span>{block.hint}</span> : null}
                  </div>
                </div>
                <div className="list-actions">
                  <SquishSwitch checked={block.enabled} onChange={() => run("block.toggle", { id: block.id })} label="" />
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="上移"
                    disabled={index === 0 || busy}
                    onClick={() => run("block.move", { id: block.id, direction: -1 }, "顺序已调整")}
                  >
                    <UiIcon name="arrow-up" size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    aria-label="下移"
                    disabled={index === blocks.length - 1 || busy}
                    onClick={() => run("block.move", { id: block.id, direction: 1 }, "顺序已调整")}
                  >
                    <UiIcon name="arrow-down" size={13} />
                  </button>
                  <button type="button" className="btn btn-icon btn-sm" aria-label="编辑" onClick={() => startEdit(block)}>
                    <UiIcon name="pencil" size={13} />
                  </button>
                  <button type="button" className="btn btn-icon btn-sm btn-danger" aria-label="删除" onClick={() => remove(block)}>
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
