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
  const sample = users.find((user) => user.slug === "jiangye") ?? users[0];

  const items: DirectoryItem[] = users.map((user) => ({
    slug: user.slug,
    name: user.profile.name || user.slug,
    role: user.profile.role,
    avatar: user.profile.avatar,
    links: user.links.filter((link) => link.enabled).length,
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
              链接、短链、二维码和统计，后台随时改。
            </p>
            <ClaimForm host={host} disabled={demo} />
          </section>

          {sample ? <PagePreview user={sample} /> : null}
        </div>

        <Directory items={items} />

        <section className="facts" aria-label="这个页面能做什么">
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="link-2" size={14} />
            </span>
            <span className="fact-label">一份内容</span>
            <p>主页、短链、二维码指向同一份数据，改一次三处一起变。</p>
          </div>
          <div className="fact">
            <span className="fact-icon">
              <UiIcon name="chart-bar" size={14} />
            </span>
            <span className="fact-label">数据归你</span>
            <p>每条链接的点击、每天的浏览、来源和设备都记在自己页面上，能导成 JSON 或 CSV。</p>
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
