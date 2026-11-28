"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import SquishSwitch from "@/components/reactbits/squish-switch";
import UiIcon from "@/components/ui-icon";
import CopyButton from "@/components/dashboard/copy-button";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import type { PageSettings } from "@/lib/types";

export default function SettingsPanel({
  origin,
  slug,
  modeLabel,
  modeNote,
  settings,
}: {
  origin: string;
  slug: string;
  modeLabel: string;
  modeNote: string;
  settings: PageSettings;
}) {
  const { run, busy, toast, setToast } = useDashboard();
  const [qrLoaded, setQrLoaded] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [page, setPage] = useState<PageSettings>(settings);
  const homeUrl = `${origin}/${slug}`;

  const reset = async () => {
    if (!window.confirm("清空会删掉这个页面上的链接、社交图标、短链和统计，且不能撤销。确定继续？")) return;
    await run("page.reset", {}, "页面内容已清空");
  };

  const changePassword = async () => {
    if (password.length < 6) {
      setToast("密码至少 6 位");
      return;
    }
    if (password !== confirm) {
      setToast("两次输入不一样");
      return;
    }
    const result = await run("account.password", { password }, "密码已更新");
    if (result.ok) {
      setPassword("");
      setConfirm("");
    }
  };

  const savePage = async () => {
    await run("settings.update", { ...page }, "页面设置已保存");
  };

  const patchPopup = (next: Partial<PageSettings["popup"]>) => {
    setPage({ ...page, popup: { ...page.popup, ...next } });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">设置</h1>
          <p className="page-desc">二维码、导出、存储和危险操作都放在这一页。</p>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="qr-code" size={15} />
            主页二维码
          </span>
          <span className="panel-note">印刷用建议下载 SVG</span>
        </header>
        <div className="panel-body">
          <div className="qr-block">
            <div className="qr-canvas">
              <img
                src={`/api/qr?text=${encodeURIComponent(homeUrl)}`}
                alt="主页二维码"
                width={148}
                height={148}
                onLoad={() => setQrLoaded(true)}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
              <span className="hint" style={{ wordBreak: "break-all" }}>
                {homeUrl}
              </span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <CopyButton text={homeUrl} label="复制地址" />
                <a
                  className="btn btn-sm"
                  href={`/api/qr?text=${encodeURIComponent(homeUrl)}`}
                  download="link3c-qr.svg"
                  target="_blank"
                  rel="noreferrer"
                >
                  <UiIcon name="download" size={13} />
                  下载 SVG
                </a>
                <a className="btn btn-sm" href="/" target="_blank" rel="noreferrer">
                  <UiIcon name="external-link" size={13} />
                  打开主页
                </a>
              </div>
              {qrLoaded ? null : <span className="hint">二维码首次生成需要几百毫秒。</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="sliders" size={15} />
            页面设置
          </span>
          <span className="panel-note">改完点保存才生效</span>
        </header>
        <div className="panel-body">
          <div className="form-grid form-grid--2">
            <div className="field">
              <span className="field-label">出现在首页目录</span>
              <div style={{ height: 36, display: "flex", alignItems: "center" }}>
                <SquishSwitch
                  checked={page.searchable}
                  onChange={(next) => setPage({ ...page, searchable: next })}
                  label={page.searchable ? "可以被搜索到" : "只留给自己"}
                />
              </div>
            </div>
            <div className="field">
              <span className="field-label">底部品牌</span>
              <div style={{ height: 36, display: "flex", alignItems: "center" }}>
                <SquishSwitch
                  checked={page.showBranding}
                  onChange={(next) => setPage({ ...page, showBranding: next })}
                  label={page.showBranding ? "显示 link3c" : "不显示"}
                />
              </div>
            </div>
          </div>

          <label className="field">
            <span className="field-label">SEO 关键词（逗号分隔，可留空）</span>
            <input
              className="input"
              value={page.seoKeywords}
              onChange={(event) => setPage({ ...page, seoKeywords: event.target.value })}
              placeholder="剪辑, 作品集, 邢台"
              maxLength={120}
            />
          </label>

          <label className="field">
            <span className="field-label">背景音乐（mp3 / m4a 地址，留空关闭）</span>
            <input
              className="input"
              value={page.music}
              onChange={(event) => setPage({ ...page, music: event.target.value })}
              placeholder="例：https://example.com/ambient.mp3"
            />
          </label>

          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">访问密码（4—12 位，留空即公开）</span>
              <input
                className="input"
                value={page.password}
                onChange={(event) => setPage({ ...page, password: event.target.value })}
                placeholder="留空即公开"
                maxLength={12}
              />
            </label>
            <label className="field">
              <span className="field-label">密码提示</span>
              <input
                className="input"
                value={page.passwordHint}
                onChange={(event) => setPage({ ...page, passwordHint: event.target.value })}
                placeholder="问公众号要"
                maxLength={60}
              />
            </label>
          </div>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="field">
              <span className="field-label">打开页面弹一次</span>
              <div style={{ height: 32, display: "flex", alignItems: "center" }}>
                <SquishSwitch
                  checked={page.popup.enabled}
                  onChange={(next) => patchPopup({ enabled: next })}
                  label={page.popup.enabled ? "会弹一次，同一会话不重复" : "关闭"}
                />
              </div>
            </div>
            <div className="form-grid form-grid--2">
              <label className="field">
                <span className="field-label">弹窗标题</span>
                <input
                  className="input"
                  value={page.popup.title}
                  onChange={(event) => patchPopup({ title: event.target.value })}
                  placeholder="例：进群看更新"
                  maxLength={40}
                />
              </label>
              <label className="field">
                <span className="field-label">弹窗图片（二维码 / 海报，可留空）</span>
                <input
                  className="input"
                  value={page.popup.image}
                  onChange={(event) => patchPopup({ image: event.target.value })}
                  placeholder="例：/qr.png"
                />
              </label>
            </div>
            <label className="field">
              <span className="field-label">弹窗文字</span>
              <textarea
                className="textarea"
                rows={2}
                value={page.popup.text}
                onChange={(event) => patchPopup({ text: event.target.value })}
                placeholder="写一句公告，例：每周三更新"
                maxLength={200}
              />
            </label>
            <label className="field">
              <span className="field-label">弹窗按钮链接（可留空）</span>
              <input
                className="input"
                value={page.popup.url}
                onChange={(event) => patchPopup({ url: event.target.value })}
                placeholder="https://example.com/group"
              />
            </label>
          </div>

          <div className="form-actions">
            <span className="hint">密码只在公开页生效，后台照常用账号密码登录。</span>
            <button type="button" className="btn btn-primary" onClick={savePage} disabled={busy}>
              {busy ? "保存中…" : "保存页面设置"}
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="download" size={15} />
            数据导出
          </span>
          <span className="panel-note">换环境或迁移时先导一份</span>
        </header>
        <div className="panel-body">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="btn" href="/api/export?format=json" download="link3c-backup.json">
              <UiIcon name="download" size={14} />
              完整备份 JSON
            </a>
            <a className="btn" href="/api/export?format=csv" download="link3c-links.csv">
              <UiIcon name="download" size={14} />
              链接与短链 CSV
            </a>
          </div>
          <p className="hint" style={{ margin: 0 }}>
            JSON 包含资料、链接、社交图标、短链和统计，可以直接拿去做迁移。
          </p>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="lock" size={15} />
            账号与密码
          </span>
          <span className="panel-note">/{slug}</span>
        </header>
        <div className="panel-body">
          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="field-label">新密码</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="至少 6 位"
                autoComplete="new-password"
              />
            </label>
            <label className="field">
              <span className="field-label">确认一次</span>
              <input
                className="input"
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                placeholder="再输一遍"
                autoComplete="new-password"
              />
            </label>
          </div>
          <div className="form-actions">
            <span className="hint">改完这一次，下次登录用新密码。地址不会跟着变。</span>
            <button type="button" className="btn" onClick={changePassword} disabled={busy}>
              <UiIcon name="check" size={13} />
              保存新密码
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="sliders" size={15} />
            运行环境
          </span>
          <span className="panel-note">{modeLabel}</span>
        </header>
        <div className="panel-body">
          <p className="hint" style={{ margin: 0, lineHeight: 1.7 }}>
            {modeNote}
          </p>
          <div className="list">
            <div className="list-row">
              <div className="list-title">
                <span>账号</span>
              </div>
              <span className="hint">/{slug} · 密码在注册时设置，站点不保存明文</span>
            </div>
            <div className="list-row">
              <div className="list-title">
                <span>AUTH_SECRET</span>
              </div>
              <span className="hint">会话签名密钥，换掉会强制所有人重新登录</span>
            </div>
            <div className="list-row">
              <div className="list-title">
                <span>NEXT_PUBLIC_SITE_URL</span>
              </div>
              <span className="hint">对外域名，影响二维码和短链里的地址</span>
            </div>
            <div className="list-row">
              <div className="list-title">
                <span>KV_REST_API_URL / TOKEN</span>
              </div>
              <span className="hint">接 Upstash Redis 后，线上修改才会长期保存</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="circle-alert" size={15} />
            危险操作
          </span>
        </header>
        <div className="panel-body">
          <p className="hint" style={{ margin: 0 }}>
            清空会删掉这个页面上的链接、社交图标、短链和统计数据，账号本身还在，且不能撤销。先导出一份 JSON 更稳。
          </p>
          <div className="form-actions">
            <span className="hint">清空后主页只剩昵称和页脚。</span>
            <button type="button" className="btn btn-danger" onClick={reset} disabled={busy}>
              <UiIcon name="undo-2" size={13} />
              清空页面内容
            </button>
          </div>
        </div>
      </section>

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
