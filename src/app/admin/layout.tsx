import "./admin.css";
import AdminNav from "@/components/admin/admin-nav";
import CopyButton from "@/components/admin/copy-button";
import LogoutButton from "@/components/admin/logout-button";
import StatusMark from "@/components/reactbits/status-mark";
import UiIcon from "@/components/ui-icon";
import { requireAuth } from "@/lib/auth";
import { getDB, storageMode } from "@/lib/db";
import { siteOrigin } from "@/lib/format";
import Link from "next/link";

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<string, string> = {
  kv: "Upstash KV",
  file: "本地文件",
  memory: "内存（只读演示）",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  const db = await getDB();
  const homeUrl = `${siteOrigin()}/${db.profile.slug}`;

  return (
    <div className="admin">
      <AdminNav modeLabel={MODE_LABEL[storageMode] ?? storageMode} />

      <div className="admin-main">
        <header className="admin-top">
          <div className="crumbs">
            <span>link3c</span>
            <span>/</span>
            <strong>/{db.profile.slug}</strong>
            <StatusMark tone="ok">已发布</StatusMark>
          </div>
          <div className="top-actions">
            <CopyButton text={homeUrl} label="复制主页地址" />
            <Link className="btn btn-sm" href="/" target="_blank">
              <UiIcon name="eye" size={13} />
              打开主页
            </Link>
            <LogoutButton />
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
