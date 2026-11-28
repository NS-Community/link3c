import Link from "next/link";
import CountUp from "@/components/reactbits/count-up";
import StatusMark from "@/components/reactbits/status-mark";
import UiIcon from "@/components/ui-icon";
import { requireUser } from "@/lib/auth";
import { storageMode } from "@/lib/db";
import { compact, dayKey, lastDays, percent, shortDate } from "@/lib/format";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;

  const today = dayKey();
  const yesterday = lastDays(2)[0];
  const days30 = lastDays(30);
  const days14 = lastDays(14);

  const stat = (key: string) => user.stats.days[key] ?? { views: 0, clicks: 0 };

  const todayStat = stat(today);
  const yesterdayStat = stat(yesterday);
  const views30 = days30.reduce((sum, key) => sum + stat(key).views, 0);
  const clicks30 = days30.reduce((sum, key) => sum + stat(key).clicks, 0);
  const views7 = lastDays(7).reduce((sum, key) => sum + stat(key).views, 0);

  const series = days14.map((key) => ({ key, ...stat(key) }));
  const max = Math.max(...series.map((item) => item.views), 1);

  const links = user.blocks.filter((block) => block.type === "link").sort((a, b) => b.clicks - a.clicks);
  const totalLinkClicks = links.reduce((sum, link) => sum + link.clicks, 0) || 1;

  const referrers = Object.entries(user.stats.referrers)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const deviceEntries = Object.entries(user.stats.devices).sort((a, b) => b[1] - a[1]);
  const deviceTotal = deviceEntries.reduce((sum, [, value]) => sum + value, 0) || 1;

  const trend = yesterdayStat.views
    ? Math.round(((todayStat.views - yesterdayStat.views) / yesterdayStat.views) * 100)
    : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">概览</h1>
          <p className="page-desc">这个页面今天的数据。浏览按会话去重，点击按每一条链接单独计数。</p>
        </div>
        <div className="top-actions">
          {storageMode === "memory" ? (
            <StatusMark tone="warn">未接持久化存储</StatusMark>
          ) : (
            <StatusMark tone="ok">数据正常写入</StatusMark>
          )}
          <Link className="btn btn-sm" href="/dashboard/content">
            <UiIcon name="circle-plus" size={13} />
            新建模块
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="eye" size={13} />今日浏览
          </span>
          <span className="stat-value">
            <CountUp to={todayStat.views} />
          </span>
          <span className="stat-delta" data-trend={trend >= 0 ? "up" : "down"}>
            {trend >= 0 ? "较昨天 +" : "较昨天 "}
            {trend}%
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="mouse-pointer-click" size={13} />今日点击
          </span>
          <span className="stat-value">
            <CountUp to={todayStat.clicks} />
          </span>
          <span className="stat-delta">转化 {percent(todayStat.clicks, todayStat.views)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="calendar-days" size={13} />近 7 天浏览
          </span>
          <span className="stat-value">
            <CountUp to={views7} />
          </span>
          <span className="stat-delta">日均 {Math.round(views7 / 7)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">
            <UiIcon name="chart-bar" size={13} />近 30 天点击
          </span>
          <span className="stat-value">
            <CountUp to={clicks30} />
          </span>
          <span className="stat-delta">共 {compact(views30)} 次浏览</span>
        </div>
      </div>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="chart-line" size={15} />
            近 14 天浏览与点击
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
                <div
                  className="chart-col"
                  key={day.key}
                  title={`${shortDate(day.key)} · 浏览 ${day.views} · 点击 ${day.clicks}`}
                >
                  <div className="chart-pair">
                    <div className="chart-bar" style={{ height: `${Math.max(2, (day.views / max) * 100)}%` }} />
                    <div
                      className="chart-bar chart-bar--click"
                      style={{ height: `${Math.max(1, (day.clicks / max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="chart-axis">
              <span>{shortDate(series[0].key)}</span>
              <span>{shortDate(series[Math.floor(series.length / 2)].key)}</span>
              <span>今天</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <span className="panel-title">
            <UiIcon name="link-2" size={15} />
            链接点击排行
          </span>
          <span className="panel-note">共 {user.blocks.filter((block) => block.enabled).length} 个公开模块</span>
        </header>
        <div className="panel-body panel-body--tight">
          {links.length === 0 ? (
            <p className="empty">还没有链接。先加「最新视频」或「作品集」，主页才有东西可点。</p>
          ) : (
            links.slice(0, 6).map((link) => (
              <div className="list-row" key={link.id}>
                <div>
                  <div className="list-title">
                    <UiIcon name={link.enabled ? "link-2" : "eye-off"} size={15} />
                    <span>{link.title}</span>
                  </div>
                  <div className="list-meta">
                    <span>{link.clicks} 次点击</span>
                    <span>·</span>
                    <span>{link.featured ? "重点展示" : "普通"}</span>
                  </div>
                </div>
                <div className="meter">
                  <div className="meter-track">
                    <div
                      className="meter-fill"
                      style={{ width: `${Math.round((link.clicks / totalLinkClicks) * 100)}%` }}
                    />
                  </div>
                  <span className="meter-value">{percent(link.clicks, totalLinkClicks)}</span>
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
              访问来源
            </span>
          </header>
          <div className="panel-body panel-body--tight">
            {referrers.length === 0 ? (
              <p className="empty">还没有来源数据，先把链接发出去。</p>
            ) : (
              referrers.map(([name, value]) => (
                <div className="list-row" key={name}>
                  <div className="list-title">
                    <span>{name}</span>
                  </div>
                  <div className="meter">
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{ width: `${Math.round((value / (referrers[0]?.[1] || 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="meter-value">{compact(value)}</span>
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
              设备分布
            </span>
          </header>
          <div className="panel-body panel-body--tight">
            {deviceEntries.length === 0 ? (
              <p className="empty">还没有设备数据。</p>
            ) : (
              deviceEntries.map(([name, value]) => (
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
