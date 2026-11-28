import Link from "next/link";
import ClaimForm from "@/components/home/claim-form";
import Directory, { type DirectoryItem } from "@/components/home/directory";
import UiIcon from "@/components/ui-icon";
import { storageMode } from "@/lib/db";
import { requestOrigin } from "@/lib/origin";
import { listUsers } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const users = await listUsers();
  const host = (await requestOrigin()).replace(/^https?:\/\//, "");
  const demo = storageMode === "memory";

  const items: DirectoryItem[] = users.map((user) => ({
    slug: user.slug,
    name: user.profile.name || user.slug,
    role: user.profile.role,
    avatar: user.profile.avatar,
    links: user.links.filter((link) => link.enabled).length,
    accent: user.profile.theme.accent,
  }));

  return (
    <div className="home">
      <header className="home-top">
        <Link href="/" className="home-brand">
          <span className="brand-mark">
            <UiIcon name="link-2" size={14} />
          </span>
          <span>link3c</span>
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
        <section className="claim">
          <h1 className="claim-title">把你的入口，收进一个链接里</h1>
          <p className="claim-sub">
            视频、店铺、公众号、预约表和联系方式。一个地址发出去，别人点开就能找到你。
          </p>
          <ClaimForm host={host} disabled={demo} />
        </section>

        <Directory items={items} />

        <section className="facts" aria-label="说明">
          <div className="fact">
            <span className="fact-label">一份数据</span>
            <p>主页、短链、二维码指向同一份内容。改一次，三个地方一起变。</p>
          </div>
          <div className="fact">
            <span className="fact-label">数据归你</span>
            <p>每条链接的点击、每天的浏览、来源和设备都记在你自己页面上，随时能导成 JSON。</p>
          </div>
          <div className="fact">
            <span className="fact-label">可以搬走</span>
            <p>代码在 GitHub。想用自己域名，接 Vercel 部署，几步就完。</p>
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
