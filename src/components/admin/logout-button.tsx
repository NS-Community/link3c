"use client";

import { useRouter } from "next/navigation";
import UiIcon from "@/components/ui-icon";

export default function LogoutButton() {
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
    <button type="button" className="btn btn-sm btn-icon mobile-only" onClick={logout} aria-label="退出登录" title="退出登录">
      <UiIcon name="log-out" size={14} />
    </button>
  );
}
