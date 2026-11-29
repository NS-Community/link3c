import Link from "next/link";
import ClaimForm from "@/components/home/claim-form";
import Directory, { type DirectoryItem } from "@/components/home/directory";
import ModuleShowcase from "@/components/home/module-showcase";
import PageWall from "@/components/home/page-wall";
import ToneShowcase from "@/components/home/tone-showcase";
import UiIcon from "@/components/ui-icon";
import { storageMode } from "@/lib/db";
import { compact } from "@/lib/format";
import { requestOrigin } from "@/lib/origin";
import { listUsers } from "@/lib/pages";
import { TONES } from "@/lib/tones";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const users = await listUsers();
  const host = (await requestOrigin()).replace(/^https?:\/\//, "");
  const demo = storageMode === "memory";
  const listed = users.filter((user) => user.settings.searchable);
  const sample = listed.find((user) => user.slug === "jiangye") ?? listed[0] ?? users[0];
  const wallLead = users.find((user) => user.slug === "jiangye") ?? users[0];
  const wallUsers = wallLead
    ? [wallLead, ...users.filter((user) => user.slug !== wallLead.slug).slice(0, 3)]
    : [];

  const moduleCount = users.reduce(
    (sum, user) => sum + user.blocks.filter((block) => block.enabled).length,
    0,
  );
  const views = users.reduce(
    (sum, user) => sum + Object.values(user.stats.days).reduce((daySum, day) => daySum + day.views, 0),
    0,
  );

  const items: DirectoryItem[] = listed.map((user) => ({
    slug: user.slug,
    name: user.profile.name || user.slug,
    role: user.profile.role,
    avatar: user.profile.avatar,
    tone: user.profile.theme.tone,
    accent: user.profile.theme.accent,
    links: user.blocks.filter((block) => block.enabled && block.type === "link").length,
    modules: user.blocks.filter((block) => block.enabled).length,
  }));

  return (
    <div className="home-v3">
      <header className="home-top">
        <Link href="/" className="home-brand">
          <span className="brand-mark">
            <UiIcon name="link-2" size={14} />
          </span>
          <span className="brand-word">link3c</span>
          <span className="home-brand-note">开源的链接页</span>
        </Link>
        <nav className="home-nav">
          <Link href="#pages" className="home-nav-link">
            页面
          </Link>
          <Link href="#modules" className="home-nav-link">
            模块
          </Link>
          <Link href="#tones" className="home-nav-link">
            背景
          </Link>
          <a href="https://github.com/NS-Community/link3c" className="home-nav-link" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <Link href="/login" className="btn btn-sm">
            登录
          </Link>
          <Link href="/register" className="btn btn-sm btn-primary">
            创建页面
          </Link>
        </nav>
      </header>

      <main className="home-main">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">自托管 · 十二种模块 · 十种底色</span>
            <h1 className="hero-title">
              一个地址，
              <br />
              装下你全部的内容。
            </h1>
            <p className="hero-sub">
              视频、照片、文件、表单、二维码，按自己的顺序排。注册就拿到你的 <code>/用户名</code>，后台改，数据归你。
            </p>

            <ClaimForm host={host} disabled={demo} />

            <div className="hero-stats">
              <span>
                <strong>{users.length}</strong> 个页面
              </span>
              <span>
                <strong>{moduleCount}</strong> 个模块
              </span>
              <span>
                <strong>{TONES.length}</strong> 种底色
              </span>
              <span>
                <strong>{compact(views)}</strong> 次浏览
              </span>
            </div>
          </div>

          {wallUsers.length > 0 ? <PageWall users={wallUsers} /> : null}
        </section>

        <section className="home-section" id="modules">
          <div className="section-head">
            <div>
              <h2 className="section-title">主页上能放什么</h2>
              <p className="section-sub">十二种模块，按顺序往下排。不是十二个按钮，是十二种内容。</p>
            </div>
            <span className="section-note">后台即点即改</span>
          </div>
          <ModuleShowcase />
        </section>

        <section className="home-section" id="tones">
          <div className="section-head">
            <div>
              <h2 className="section-title">背景不是只有白色</h2>
              <p className="section-sub">四种纯色、三种纸纹、雾绿、陶土、藏蓝。点一张，直接看整页效果。</p>
            </div>
            <span className="section-note">{TONES.length} 种</span>
          </div>
          {sample ? <ToneShowcase sampleSlug={sample.slug} /> : null}
        </section>

        <section className="home-section" id="pages">
          <Directory items={items} />
        </section>

        <section className="facts" aria-label="这个页面能做什么">
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="layout-grid" size={14} />
            </span>
            <span className="fact-label">模块拼装</span>
            <p>链接之外还有文本、图片、视频、音乐、表单、二维码和地址，顺序随意调。</p>
          </div>
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="chart-bar" size={14} />
            </span>
            <span className="fact-label">数据归你</span>
            <p>每个模块的点击、每天的浏览、来源和设备都记在自己页面上，能导成 JSON 或 CSV。</p>
          </div>
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="inbox" size={14} />
            </span>
            <span className="fact-label">留言进后台</span>
            <p>主页的表单直接收进收件箱，可以导出 CSV；也能给整页加访问密码。</p>
          </div>
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="globe" size={14} />
            </span>
            <span className="fact-label">可以搬走</span>
            <p>代码在 GitHub，接自己的域名部署到 Vercel，不绑在这个站上。</p>
          </div>
        </section>
      </main>

      <footer className="home-foot home-foot--rich">
        <div className="home-foot-brand">
          <span className="brand-mark">
            <UiIcon name="link-2" size={14} />
          </span>
          <div>
            <span className="brand-word">link3c</span>
            <p>一个可以自己注册的链接页。示例内容均为虚构。</p>
            <p className="home-demo">示例账号 jiangye / link3c，可以先登进去看后台长什么样。</p>
          </div>
        </div>
        <div className="home-foot-col">
          <span className="home-foot-title">站内</span>
          <Link href="#modules">模块</Link>
          <Link href="#tones">背景</Link>
          <Link href="#pages">页面</Link>
        </div>
        <div className="home-foot-col">
          <span className="home-foot-title">账号</span>
          <Link href="/login">登录</Link>
          <Link href="/register">创建页面</Link>
          <Link href={`/${sample?.slug ?? "jiangye"}`}>示例页面</Link>
        </div>
        <div className="home-foot-col">
          <span className="home-foot-title">代码</span>
          <a href="https://github.com/NS-Community/link3c" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="https://github.com/NS-Community/link3c#readme" target="_blank" rel="noreferrer">
            部署说明
          </a>
        </div>
      </footer>
    </div>
  );
}
