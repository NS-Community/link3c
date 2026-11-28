"use client";

import { useEffect, useState } from "react";
import UiIcon from "./ui-icon";
import SwipeToast from "./reactbits/swipe-toast";

export default function ShareSheet({
  slug,
  shareText,
}: {
  slug: string;
  shareText: string;
}) {
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState("");
  const [url, setUrl] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!open) return;
    const pageUrl = `${window.location.origin}/${slug}`;
    setUrl(pageUrl);
    setQr("");
    void fetch(`/api/qr?text=${encodeURIComponent(pageUrl)}`)
      .then((res) => res.text())
      .then((svg) => setQr(svg))
      .catch(() => setQr(""));

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, slug]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setToast("链接已复制");
    } catch {
      setToast("复制失败，请长按地址手动复制");
    }
  };

  const systemShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: shareText, url });
        return;
      } catch {
        return;
      }
    }
    await copy();
  };

  return (
    <>
      <button type="button" className="icon-button" aria-label="分享这个页面" onClick={() => setOpen(true)}>
        <UiIcon name="share" size={18} />
      </button>

      {open ? (
        <>
          <div className="sheet-backdrop" onClick={() => setOpen(false)} />
          <div className="sheet" role="dialog" aria-modal="true" aria-label="分享页面">
            <div className="sheet-head">
              <span className="sheet-title">分享</span>
              <button type="button" className="icon-button" aria-label="关闭" onClick={() => setOpen(false)}>
                <UiIcon name="x" size={16} />
              </button>
            </div>

            <div className="sheet-qr">
              {qr ? (
                <div dangerouslySetInnerHTML={{ __html: qr }} />
              ) : (
                <div className="skeleton" style={{ width: 108, height: 108, borderRadius: 8 }} />
              )}
              <div className="sheet-qr-text">
                <div className="sheet-url">{url || "正在生成链接…"}</div>
                <div className="sheet-tip">扫码打开，或复制链接发到群里。</div>
              </div>
            </div>

            <div className="sheet-actions">
              <button type="button" className="btn" onClick={copy}>
                <UiIcon name="copy" size={15} />
                复制链接
              </button>
              <button type="button" className="btn btn-primary" onClick={systemShare}>
                <UiIcon name="share" size={15} color="#fff" />
                系统分享
              </button>
            </div>
          </div>
        </>
      ) : null}

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
