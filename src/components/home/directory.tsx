"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import UiIcon from "@/components/ui-icon";

export type DirectoryItem = {
  slug: string;
  name: string;
  role: string;
  avatar: string;
  tone: string;
  accent: string;
  links: number;
  modules?: number;
};

export default function Directory({ items }: { items: DirectoryItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q) || item.slug.includes(q) || item.role.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <section className="directory directory--cards" aria-label="最近的页面">
      <div className="directory-head">
        <h2 className="section-title directory-title">
          最近创建的页面
          <span className="directory-count">{items.length}</span>
        </h2>
        <label className="directory-search">
          <UiIcon name="search" size={14} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜名字或地址"
            aria-label="搜索页面"
          />
        </label>
      </div>
      <p className="section-sub directory-sub">新的排在前面。每张卡片的底色就是那位用户选的。</p>

      {filtered.length === 0 ? (
        <p className="directory-empty">没有匹配的页面。换个词，或者自己占一个地址。</p>
      ) : (
        <div className="dir-grid">
          {filtered.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className="dir-card"
              data-tone={item.tone}
              data-accent={item.accent}
            >
              <div className="dir-card-top">
                <span className="dir-avatar">
                  {item.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.avatar} alt="" width={40} height={40} />
                  ) : (
                    item.name.slice(0, 1)
                  )}
                </span>
                <span className="dir-main">
                  <span className="dir-name">{item.name}</span>
                  <span className="dir-meta">
                    @{item.slug}
                    {item.role ? <> · {item.role}</> : null}
                  </span>
                </span>
                <span className="dir-go">
                  <UiIcon name="arrow-up-right" size={13} />
                </span>
              </div>
              <div className="dir-card-foot">
                <span>{item.modules ?? item.links} 个模块</span>
                <span className="dir-tone" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
