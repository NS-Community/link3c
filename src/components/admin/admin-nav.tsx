"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import UiIcon from "@/components/ui-icon";

const NAV = [
  { href: "/admin", label: "概览", icon: "layout-dashboard" },
  { href: "/admin/links", label: "链接", icon: "link-2" },
  { href: "/admin/socials", label: "社交图标", icon: "users" },
  { href: "/admin/shorts", label: "短链", icon: "arrow-up-right" },
  { href: "/admin/appearance", label: "外观", icon: "palette" },
  { href: "/admin/profile", label: "资料", icon: "pencil" },
  { href: "/admin/settings", label: "设置", icon: "settings" },
];

export default function AdminNav({ modeLabel }: { modeLabel: string }) {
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
          <span className="brand-sub">链接聚合 · 后台</span>
        </span>
      </div>

      <div className="nav-group">
        {NAV.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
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
          <Link href="/" target="_blank" className="btn btn-sm" style={{ flex: 1 }}>
            <UiIcon name="eye" size={13} />
            预览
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
