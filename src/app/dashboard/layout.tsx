import "./dashboard.css";
import Link from "next/link";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import CopyButton from "@/components/dashboard/copy-button";
import LogoutButton from "@/components/dashboard/logout-button";
import StatusMark from "@/components/reactbits/status-mark";
import UiIcon from "@/components/ui-icon";
import { requireUser } from "@/lib/auth";
import { storageMode } from "@/lib/db";
import { requestOrigin } from "@/lib/origin";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<string, string> = {
  kv: "Upstash KV",
  file: "本地文件",
  memory: "内存（只读演示）",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;

  const homeUrl = `${await requestOrigin()}/${user.slug}`;

  return (
    <div className="admin">
      <DashboardNav slug={user.slug} modeLabel={MODE_LABEL[storageMode] ?? storageMode} />

      <div className="admin-main">
        <header className="admin-top">
          <div className="crumbs">
            <span>link3c</span>
            <span>/</span>
            <strong>@{user.slug}</strong>
            <StatusMark tone="ok">已发布</StatusMark>
          </div>
          <div className="top-actions">
            <CopyButton text={homeUrl} label="复制地址" />
            <Link className="btn btn-sm" href={`/${user.slug}`} target="_blank">
              <UiIcon name="eye" size={13} />
              看主页
            </Link>
            <LogoutButton />
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
