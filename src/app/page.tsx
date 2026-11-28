import Link from "next/link";
import ClaimForm from "@/components/home/claim-form";
import Directory, { type DirectoryItem } from "@/components/home/directory";
import PagePreview from "@/components/home/page-preview";
import UiIcon from "@/components/ui-icon";
import { storageMode } from "@/lib/db";
import { requestOrigin } from "@/lib/origin";
import { listUsers } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const users = await listUsers();
  const host = (await requestOrigin()).replace(/^https?:\/\//, "");
  const demo = storageMode === "memory";
  const listed = users.filter((user) => user.settings.searchable);
  const sample = listed.find((user) => user.slug === "jiangye") ?? listed[0];

  const items: DirectoryItem[] = listed.map((user) => ({
    slug: user.slug,
    name: user.profile.name || user.slug,
    role: user.profile.role,
    avatar: user.profile.avatar,
    links: user.blocks.filter((block) => block.enabled && block.type === "link").length,
    modules: user.blocks.filter((block) => block.enabled).length,
  }));

  return (
    <div className="home">
      <header className="home-top">
        <Link href="/" className="home-brand">
          <span className="brand-mark">
            <UiIcon name="link-2" size={14} />
          </span>
          <span>link3c</span>
          <span className="home-brand-note">开源的链接页</span>
        </Link>
        <nav className="home-nav">
          <Link href="/login" className="btn btn-sm">
            登录
          </Link>
          <Link href="/register" className="btn btn-sm btn-primary">
            创建页面
          </Link>
        </nav>
      </header>

      <main className="home-main">
        <div className="home-hero">
          <section className="claim">
            <h1 className="claim-title">创建一个链接页</h1>
            <p className="claim-sub">
              填一个地址和密码，就有自己的链接页。
              <br />
              链接、图片、视频、表单、二维码，后台随时改。
            </p>
            <ClaimForm host={host} disabled={demo} />
          </section>

          {sample ? <PagePreview user={sample} /> : null}
        </div>

        <Directory items={items} />

        <section className="facts" aria-label="这个页面能做什么">
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="layout-grid" size={14} />
            </span>
            <span className="fact-label">模块拼装</span>
            <p>除了链接，还能放文本、图片、视频、音乐、表单、二维码和地址，顺序随意调。</p>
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

      <footer className="home-foot">
        <span>link3c · 开源的链接聚合页</span>
        <span className="home-foot-links">
          <a href="https://github.com/NS-Community/link3c" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <Link href="/login">登录</Link>
        </span>
      </footer>

      <p className="home-demo">示例账号 jiangye / link3c，可以先登进去看后台长什么样。</p>
    </div>
  );
}
