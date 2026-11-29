"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import CopyButton from "@/components/dashboard/copy-button";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import type { Profile } from "@/lib/types";

type FormState = Pick<
  Profile,
  "name" | "role" | "bio" | "location" | "avatar" | "cover" | "shareText" | "footer" | "seoTitle" | "seoDescription"
> & { slug: string };

export default function ProfileForm({ profile, origin, slug }: { profile: Profile; origin: string; slug: string }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [tags, setTags] = useState(profile.tags.join("、"));
  const [form, setForm] = useState<FormState>({
    name: profile.name,
    slug,
    role: profile.role,
    bio: profile.bio,
    location: profile.location,
    avatar: profile.avatar,
    cover: profile.cover,
    shareText: profile.shareText,
    footer: profile.footer,
    seoTitle: profile.seoTitle,
    seoDescription: profile.seoDescription,
  });

  const set = (key: keyof FormState, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    const result = await run("profile.update", { ...form, tags }, "资料已保存");
    if (result.ok && form.slug !== slug) setToast("地址已改，旧地址会 404，记得更新要发出去的地方");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">资料</h1>
          <p className="page-desc">主页上能被看到、被搜到的文字。写具体一点，比写形容词有用。</p>
        </div>
        <div className="top-actions">
          <CopyButton text={`${origin}/${form.slug}`} label="复制主页地址" />
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="pencil" size={15} />
            基本信息
          </span>
          <span className="panel-note">头像建议 400×400 的方图</span>
        </header>
        <div className="panel-body">
          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">昵称</span>
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={40} />
            </label>
            <label className="field">
              <span className="field-label">身份 / 一句话定位</span>
              <input
                className="input"
                value={form.role}
                onChange={(e) => set("role", e.target.value)}
                placeholder="视频剪辑 / 独立开发"
                maxLength={60}
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">简介（最多两行）</span>
            <textarea
              className="textarea"
              value={form.bio}
              onChange={(e) => set("bio", e.target.value)}
              maxLength={140}
              placeholder="做 Minecraft 长视频和一些前端小工具。周更，偶尔开播。"
            />
          </label>

          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">所在地</span>
              <input
                className="input"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="河北 · 邢台"
                maxLength={40}
              />
            </label>
            <label className="field">
              <span className="field-label">头像地址</span>
              <input
                className="input"
                value={form.avatar}
                onChange={(e) => set("avatar", e.target.value)}
                placeholder="/avatar.png 或 https://..."
              />
            </label>
          </div>

          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">封面图地址（横图，可留空）</span>
              <input
                className="input"
                value={form.cover}
                onChange={(e) => set("cover", e.target.value)}
                placeholder="/cover.jpg"
              />
            </label>
            <label className="field">
              <span className="field-label">标签（顿号或逗号分开，最多 6 个）</span>
              <input
                className="input"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="剪辑、Minecraft、接稿"
                maxLength={80}
              />
            </label>
          </div>

          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">主页地址</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="hint" style={{ flex: "none" }}>
                  /
                </span>
                <input
                  className="input"
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value.toLowerCase())}
                  maxLength={31}
                />
              </div>
            </label>
            <label className="field">
              <span className="field-label">页脚标识</span>
              <input className="input" value={form.footer} onChange={(e) => set("footer", e.target.value)} maxLength={60} />
            </label>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="search" size={15} />
            分享与搜索
          </span>
        </header>
        <div className="panel-body">
          <label className="field">
            <span className="field-label">分享文案</span>
            <input
              className="input"
              value={form.shareText}
              onChange={(e) => set("shareText", e.target.value)}
              maxLength={120}
              placeholder="江野的链接页：视频、作品集和合作方式都在这里。"
            />
          </label>
          <label className="field">
            <span className="field-label">页面标题（浏览器标签 / 微信卡片）</span>
            <input className="input" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} maxLength={80} />
          </label>
          <label className="field">
            <span className="field-label">页面描述</span>
            <textarea
              className="textarea"
              style={{ minHeight: 62 }}
              value={form.seoDescription}
              onChange={(e) => set("seoDescription", e.target.value)}
              maxLength={160}
            />
          </label>
          <div className="form-actions">
            <span className="hint">改完记得保存，保存后主页立刻生效。</span>
            <button type="button" className="btn btn-primary" onClick={save} disabled={busy}>
              {busy ? "保存中…" : "保存资料"}
            </button>
          </div>
        </div>
      </section>

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
