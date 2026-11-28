import UiIcon from "@/components/ui-icon";
import { requireUser } from "@/lib/auth";
import { BLOCK_LABEL } from "@/lib/blocks";
import { compact, dayKey, lastDays, percent, shortDate } from "@/lib/format";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardAnalytics() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;

  const days = lastDays(30);
  const stat = (key: string) => user.stats.days[key] ?? { views: 0, clicks: 0 };
  const series = days.map((key) => ({ key, ...stat(key) }));
  const max = Math.max(...series.map((day) => Math.max(day.views, day.clicks)), 1);
  const views = series.reduce((sum, day) => sum + day.views, 0);
  const clicks = series.reduce((sum, day) => sum + day.clicks, 0);
  const best = series.slice().sort((a, b) => b.views - a.views)[0];

  const referrers = Object.entries(user.stats.referrers).sort((a, b) => b[1] - a[1]);
  const referrerTotal = referrers.reduce((sum, [, value]) => sum + value, 0) || 1;
  const devices = Object.entries(user.stats.devices).sort((a, b) => b[1] - a[1]);
  const deviceTotal = devices.reduce((sum, [, value]) => sum + value, 0) || 1;

  const blocks = user.blocks.slice().sort((a, b) => b.clicks - a.clicks);
  const topClicks = blocks.reduce((sum, item) => sum + item.clicks, 0) || 1;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">统计</h1>
          <p className="page-desc">近 30 天的浏览、点击、来源和设备。数据只存在你自己的页面里，导出即带走。</p>
        </div>
        <div className="top-actions">
          <a className="btn btn-sm" href="/api/export?format=json" download="link3c-backup.json">
            <UiIcon name="download" size={13} />
            导出 JSON
          </a>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="eye" size={13} />30 天浏览
          </span>
          <span className="stat-value">{compact(views)}</span>
          <span className="stat-delta">日均 {Math.round(views / 30)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="mouse-pointer-click" size={13} />30 天点击
          </span>
          <span className="stat-value">{compact(clicks)}</span>
          <span className="stat-delta">转化 {percent(clicks, views)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="calendar-days" size={13} />最高一天
          </span>
          <span className="stat-value">{compact(best.views)}</span>
          <span className="stat-delta">{shortDate(best.key)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="users" size={13} />来源渠道
          </span>
          <span className="stat-value">{referrers.length}</span>
          <span className="stat-delta">记录到的来路</span>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="chart-line" size={15} />
            近 30 天
          </span>
          <div className="legend">
            <span>
              <i style={{ background: "#e9e9e7", border: "1px solid var(--border)" }} />
              浏览
            </span>
            <span>
              <i style={{ background: "var(--accent)" }} />
              点击
            </span>
          </div>
        </header>
        <div className="panel-body">
          <div className="chart">
            <div className="chart-bars" style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}>
              {series.map((day) => (
                <div className="chart-col" key={day.key} title={`${shortDate(day.key)} · 浏览 ${day.views} · 点击 ${day.clicks}`}>
                  <div className="chart-pair">
                    <div className="chart-bar" style={{ height: `${Math.max(1, (day.views / max) * 100)}%` }} />
                    <div className="chart-bar chart-bar--click" style={{ height: `${Math.max(1, (day.clicks / max) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="chart-axis">
              <span>{shortDate(series[0].key)}</span>
              <span>{shortDate(series[14].key)}</span>
              <span>{dayKey().slice(5).replace("-", "/")}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="mouse-pointer-click" size={15} />
            模块点击
          </span>
          <span className="panel-note">只统计可点的模块</span>
        </header>
        <div className="panel-body panel-body--tight">
          {blocks.filter((item) => item.clicks > 0).length === 0 ? (
            <p className="empty">还没有点击。把地址发出去，这里就有数了。</p>
          ) : (
            blocks
              .filter((item) => item.clicks > 0)
              .slice(0, 10)
              .map((item) => (
                <div className="list-row" key={item.id}>
                  <div style={{ minWidth: 0 }}>
                    <div className="list-title">
                      <span className="block-badge">{BLOCK_LABEL[item.type]}</span>
                      <span>{item.title || item.text || BLOCK_LABEL[item.type]}</span>
                    </div>
                    <div className="list-meta">
                      <span>{item.clicks} 次</span>
                      <span>·</span>
                      <span>{percent(item.clicks, topClicks)} 的点击</span>
                    </div>
                  </div>
                  <div className="meter">
                    <div className="meter-track">
                      <div className="meter-fill" style={{ width: `${Math.round((item.clicks / topClicks) * 100)}%` }} />
                    </div>
                    <span className="meter-value">{percent(item.clicks, topClicks)}</span>
                  </div>
                </div>
              ))
          )}
        </div>
      </section>

      <div className="split">
        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">
              <UiIcon name="globe" size={15} />
              来源
            </span>
            <span className="panel-note">{referrers.length} 个</span>
          </header>
          <div className="panel-body panel-body--tight">
            {referrers.length === 0 ? (
              <p className="empty">还没有来源数据。</p>
            ) : (
              referrers.slice(0, 8).map(([name, value]) => (
                <div className="list-row" key={name}>
                  <div className="list-title">
                    <span>{name}</span>
                  </div>
                  <div className="meter">
                    <div className="meter-track">
                      <div className="meter-fill" style={{ width: `${Math.round((value / referrerTotal) * 100)}%` }} />
                    </div>
                    <span className="meter-value">{percent(value, referrerTotal)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="panel">
          <header className="panel-head">
            <span className="panel-title">
              <UiIcon name="smartphone" size={15} />
              设备
            </span>
          </header>
          <div className="panel-body panel-body--tight">
            {devices.length === 0 ? (
              <p className="empty">还没有设备数据。</p>
            ) : (
              devices.map(([name, value]) => (
                <div className="list-row" key={name}>
                  <div className="list-title">
                    <span>{name}</span>
                  </div>
                  <div className="meter">
                    <div className="meter-track">
                      <div className="meter-fill" style={{ width: `${Math.round((value / deviceTotal) * 100)}%` }} />
                    </div>
                    <span className="meter-value">{percent(value, deviceTotal)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
