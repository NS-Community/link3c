"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import UiIcon from "@/components/ui-icon";

const NAV = [
  { href: "/dashboard", label: "概览", icon: "layout-dashboard" },
  { href: "/dashboard/content", label: "内容", icon: "layout-grid" },
  { href: "/dashboard/inbox", label: "留言", icon: "inbox" },
  { href: "/dashboard/analytics", label: "统计", icon: "chart-bar" },
  { href: "/dashboard/socials", label: "社交图标", icon: "users" },
  { href: "/dashboard/shorts", label: "短链", icon: "arrow-up-right" },
  { href: "/dashboard/appearance", label: "外观", icon: "palette" },
  { href: "/dashboard/profile", label: "资料", icon: "pencil" },
  { href: "/dashboard/settings", label: "设置", icon: "settings" },
];

export default function DashboardNav({ slug, modeLabel }: { slug: string; modeLabel: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.replace("/login");
    router.refresh();
  };

  return (
    <nav className="admin-nav">
      <div className="brand">
        <span className="brand-mark">
          <UiIcon name="link-2" size={15} />
        </span>
        <span>
          <span className="brand-name">link3c</span>
          <span className="brand-sub">@{slug} 的管理台</span>
        </span>
      </div>

      <div className="nav-group">
        {NAV.map((item) => {
          const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="nav-item" data-active={active}>
              <UiIcon name={item.icon} size={16} />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="nav-spacer" />

      <div className="nav-foot">
        <span>数据存储：{modeLabel}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <Link href={`/${slug}`} target="_blank" className="btn btn-sm" style={{ flex: 1 }}>
            <UiIcon name="eye" size={13} />
            看主页
          </Link>
          <button type="button" className="btn btn-sm" onClick={logout} style={{ flex: 1 }}>
            <UiIcon name="log-out" size={13} />
            退出
          </button>
        </div>
      </div>
    </nav>
  );
}
