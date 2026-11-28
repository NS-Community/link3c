"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import CopyButton from "@/components/admin/copy-button";
import { useAdmin } from "@/components/admin/use-admin";

export default function SettingsPanel({
  origin,
  slug,
  modeLabel,
  modeNote,
}: {
  origin: string;
  slug: string;
  modeLabel: string;
  modeNote: string;
}) {
  const { run, busy, toast, setToast } = useAdmin();
  const [qrLoaded, setQrLoaded] = useState(false);
  const homeUrl = `${origin}/${slug}`;

  const reset = async () => {
    if (!window.confirm("恢复示例数据会覆盖现有链接、短链和统计，确定继续？")) return;
    await run("data.reset", {}, "已恢复示例数据");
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
            <div className="qr-canvas" onLoad={() => setQrLoaded(true)}>
              <img
                src={`/api/qr?text=${encodeURIComponent(homeUrl)}`}
                alt="主页二维码"
                width={148}
                height={148}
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
                <span>ADMIN_PASSWORD</span>
              </div>
              <span className="hint">后台登录密码，未配置时默认 link3c</span>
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
            恢复示例数据会清掉当前的链接、短链和统计数据，且不能撤销。导出一份 JSON 再动手更稳。
          </p>
          <div className="form-actions">
            <span className="hint">仅本地/自有主机建议使用。</span>
            <button type="button" className="btn btn-danger" onClick={reset} disabled={busy}>
              <UiIcon name="undo-2" size={13} />
              恢复示例数据
            </button>
          </div>
        </div>
      </section>

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
