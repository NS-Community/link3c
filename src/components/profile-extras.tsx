"use client";

import { useEffect, useRef, useState } from "react";
import { audioSource, videoEmbed } from "@/lib/blocks";
import UiIcon from "@/components/ui-icon";
import type { Block, Popup } from "@/lib/types";

/** 复制模块：提取码、地址这类需要一键带走的内容。 */
export function CopyBlock({ block }: { block: Block }) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.text);
      setDone(true);
      window.setTimeout(() => setDone(false), 1600);
    } catch {
      setDone(false);
    }
  };

  return (
    <div className="copy-card">
      <div className="copy-body">
        <span className="copy-label">{block.title || "复制内容"}</span>
        <span className="copy-text">{block.text}</span>
        {block.hint ? <span className="copy-hint">{block.hint}</span> : null}
      </div>
      <button type="button" className="copy-btn" onClick={copy} aria-label="复制">
        <UiIcon name={done ? "circle-check" : "copy"} size={14} />
        {done ? "已复制" : "复制"}
      </button>
    </div>
  );
}

/** 表单模块：留言直接进后台收件箱。 */
export function FormBlock({ block, slug }: { block: Block; slug: string }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!message.trim()) {
      setError("留言不能为空");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, blockId: block.id, name, contact, message, website }),
      });
      const data = (await res.json().catch(() => ({ ok: false, error: "网络异常" }))) as {
        ok?: boolean;
        error?: string;
      };
      if (!data.ok) {
        setError(data.error || "没发出去，再试一次");
        return;
      }
      setDone(true);
      setName("");
      setContact("");
      setMessage("");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="form-card form-card--done">
        <span className="form-done">
          <UiIcon name="circle-check" size={15} />
          {block.hint || "收到了，会尽快回复。"}
        </span>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-head">
        <span className="form-title">{block.title || "留言"}</span>
        {block.text ? <span className="form-desc">{block.text}</span> : null}
      </div>
      <div className="form-row">
        <input
          className="form-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="怎么称呼"
          maxLength={40}
        />
        <input
          className="form-input"
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          placeholder="邮箱或微信"
          maxLength={60}
        />
      </div>
      <textarea
        className="form-textarea"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="想说什么"
        rows={3}
        maxLength={600}
      />
      <input
        className="form-honey"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        aria-hidden="true"
      />
      {error ? <span className="form-error">{error}</span> : null}
      <div className="form-foot">
        <span className="form-note">只用于回复这次留言。</span>
        <button type="submit" className="form-submit" disabled={busy}>
          {busy ? "发送中…" : "发送"}
        </button>
      </div>
    </form>
  );
}

/** 打开页面弹一次的浮层：公告、二维码、活动都放这里。 */
export function PagePopup({ slug, popup }: { slug: string; popup: Popup }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!popup.enabled) return;
    const key = `l3c_popup_${slug}`;
    if (window.sessionStorage.getItem(key)) return;
    const timer = window.setTimeout(() => setOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, [popup.enabled, slug]);

  if (!open) return null;

  const close = () => {
    window.sessionStorage.setItem(`l3c_popup_${slug}`, "1");
    setOpen(false);
  };

  return (
    <div className="popup-layer" role="dialog" aria-modal="true" aria-label={popup.title || "公告"}>
      <div className="popup-card">
        {popup.image ? (
          <div className="popup-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={popup.image} alt={popup.title || "公告图片"} />
          </div>
        ) : null}
        {popup.title ? <h2 className="popup-title">{popup.title}</h2> : null}
        {popup.text ? <p className="popup-text">{popup.text}</p> : null}
        <div className="popup-actions">
          {popup.url ? (
            <a className="popup-primary" href={popup.url} target="_blank" rel="noreferrer noopener">
              打开
            </a>
          ) : null}
          <button type="button" className="popup-close" onClick={close}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

/** 视频：先给一个可点的封面，点了才加载播放器，省流量也不留黑框。 */
export function VideoBlock({ block }: { block: Block }) {
  const embed = videoEmbed(block.url);
  const [playing, setPlaying] = useState(false);

  if (embed.kind === "link") {
    return (
      <a className="link-row" href={block.url} target="_blank" rel="noreferrer noopener">
        <span className="link-row-icon">
          <UiIcon name="video" size={16} />
        </span>
        <span className="link-row-label">{block.title || block.url}</span>
        <span className="link-row-arrow" aria-hidden="true">
          <UiIcon name="arrow-up-right" size={13} />
        </span>
      </a>
    );
  }

  return (
    <div className="block-video">
      {playing ? (
        embed.kind === "iframe" ? (
          <iframe
            src={embed.src}
            title={block.title || "视频"}
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        ) : (
          <video src={embed.src} controls autoPlay playsInline preload="metadata" />
        )
      ) : (
        <button type="button" className="video-poster" onClick={() => setPlaying(true)} aria-label="播放视频">
          {block.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.images[0]} alt="" />
          ) : (
            <span className="video-poster-fallback">
              <UiIcon name="video" size={18} />
            </span>
          )}
          <span className="video-play">
            <UiIcon name="play" size={14} />
          </span>
        </button>
      )}
      {block.title ? (
        <span className="block-caption">
          {block.title}
          {block.hint ? ` · ${block.hint}` : ""}
        </span>
      ) : null}
    </div>
  );
}

/** 页面有多个分组时，给一条可横滑的目录，点了滚到对应一段。 */
export function PageNav({ items }: { items: { id: string; title: string }[] }) {
  if (items.length < 2) return null;

  const go = (id: string) => {
    const target = document.getElementById(`group-${id}`);
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <nav className="page-nav" aria-label="页面目录">
      <span className="page-nav-label">目录</span>
      {items.map((item) => (
        <button key={item.id} type="button" className="page-nav-chip" onClick={() => go(item.id)}>
          {item.title}
        </button>
      ))}
    </nav>
  );
}

/** 背景音乐：默认不自动播放，点一下才开始。 */export function MusicToggle({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = async () => {
    const node = audio.current;
    if (!node) return;
    if (playing) {
      node.pause();
      setPlaying(false);
      return;
    }
    try {
      await node.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <>
      <audio ref={audio} src={src} loop preload="none" />
      <button
        type="button"
        className="icon-button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "暂停背景音乐" : "播放背景音乐"}
        title={playing ? "暂停背景音乐" : "播放背景音乐"}
      >
        <UiIcon name={playing ? "volume-2" : "music"} size={15} />
      </button>
    </>
  );
}
