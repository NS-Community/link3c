import InboxList from "@/components/dashboard/inbox-list";
import UiIcon from "@/components/ui-icon";
import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardInbox() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;

  const submissions = user.submissions.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = submissions.filter((item) => item.createdAt.slice(0, 10) === today).length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">留言</h1>
          <p className="page-desc">主页表单收到的内容都在这里，按时间倒序。删掉一条就彻底没了，重要内容先导出。</p>
        </div>
        <div className="top-actions">
          <a className="btn btn-sm" href="/api/export?format=forms" download="link3c-forms.csv">
            <UiIcon name="download" size={13} />
            导出 CSV
          </a>
        </div>
      </div>

      <div className="stat-grid stat-grid--3">
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="inbox" size={13} />全部留言
          </span>
          <span className="stat-value">{submissions.length}</span>
          <span className="stat-delta">最多保留 500 条</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="clock" size={13} />今天
          </span>
          <span className="stat-value">{todayCount}</span>
          <span className="stat-delta">按本地日期算</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="message-square" size={13} />最近一条
          </span>
          <span className="stat-value" style={{ fontSize: 15, fontWeight: 500 }}>
            {submissions[0] ? submissions[0].name || submissions[0].contact || "匿名" : "—"}
          </span>
          <span className="stat-delta">{submissions[0] ? submissions[0].blockTitle : "还没有留言"}</span>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="inbox" size={15} />
            收件箱
            <span className="panel-note">{submissions.length}</span>
          </span>
          <span className="panel-note">点留言可以展开全文</span>
        </header>
        <InboxList submissions={submissions} />
      </section>
    </>
  );
}
