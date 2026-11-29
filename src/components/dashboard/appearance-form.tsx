"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { TONES } from "@/lib/tones";
import type { AccentKey, Theme, ToneKey } from "@/lib/types";

const ACCENTS: { key: AccentKey; label: string; hex: string }[] = [
  { key: "moss", label: "灰绿", hex: "#4a6b57" },
  { key: "ink", label: "墨蓝", hex: "#3d5876" },
  { key: "ochre", label: "赭石", hex: "#8a6a3c" },
  { key: "graphite", label: "石墨", hex: "#4a4a48" },
  { key: "brick", label: "砖红", hex: "#8c4c3f" },
];

const RADII = [8, 10, 12];

export default function AppearanceForm({ theme, slug }: { theme: Theme; slug: string }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [accent, setAccent] = useState<AccentKey>(theme.accent);
  const [tone, setTone] = useState<ToneKey>(theme.tone);
  const [radius, setRadius] = useState<number>(theme.radius);

  const dirty = accent !== theme.accent || tone !== theme.tone || radius !== theme.radius;
  const previewSrc = `/${slug}?preview=1&accent=${accent}&tone=${tone}&radius=${radius}`;

  const save = async () => {
    await run("theme.update", { accent, tone, radius }, "外观已更新");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">外观</h1>
          <p className="page-desc">只调三件事：强调色、底色、圆角。颜色只用在小面积上，不要整页铺满。</p>
        </div>
        <div className="top-actions">
          <button type="button" className="btn btn-primary" onClick={save} disabled={!dirty || busy}>
            {busy ? "保存中…" : dirty ? "保存外观" : "已是最新"}
          </button>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="palette" size={15} />
            强调色
          </span>
          <span className="panel-note">只用于重点链接、hover 和少量状态</span>
        </header>
        <div className="panel-body">
          <div className="swatch-grid">
            {ACCENTS.map((item) => (
              <button
                key={item.key}
                type="button"
                className="swatch"
                data-active={accent === item.key}
                onClick={() => setAccent(item.key)}
              >
                <span className="swatch-dot" style={{ background: item.hex }} />
                {item.label}
              </button>
            ))}
          </div>

          <div className="field">
            <span className="field-label">底色倾向</span>
            <div className="tone-grid">
              {TONES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="tone-card"
                  data-active={tone === item.key}
                  onClick={() => setTone(item.key)}
                >
                  <div className="tone-preview" data-tone={item.key}>
                    <i className="tone-preview-surface" />
                    <i className="tone-preview-ink" />
                  </div>
                  <span className="tone-name">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field-label">按钮圆角</span>
            <div className="radius-row">
              {RADII.map((value) => (
                <button
                  key={value}
                  type="button"
                  className="radius-chip"
                  data-active={radius === value}
                  onClick={() => setRadius(value)}
                >
                  {value}px
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="smartphone" size={15} />
            移动端预览
          </span>
          <span className="panel-note">375 × 640，和其它手机宽度一致</span>
        </header>
        <div className="panel-body">
          <div className="preview-wrap">
            <div className="phone">
              <iframe src={previewSrc} title="主页预览" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
