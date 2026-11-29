import { PlatformGlyph } from "@/components/platform-glyph";
import type { User } from "@/lib/types";

/** 首页右侧的页面墙：四张真实数据的迷你页，底色各不相同。 */
export default function PageWall({ users }: { users: User[] }) {
  const pages = users.filter((user, index) => users.findIndex((item) => item.slug === user.slug) === index).slice(0, 4);

  return (
    <aside className="page-wall" aria-label="示例页面墙">
      <div className="page-wall-head">
        <span>别人的页面</span>
        <span className="page-wall-note">点开就是完整版</span>
      </div>

      <div className="page-wall-grid">
        {pages.map((user) => {
          const links = user.blocks.filter((block) => block.enabled && block.type === "link").slice(0, 3);
          const modules = user.blocks.filter((block) => block.enabled).length;
          const name = user.profile.name || user.slug;

          return (
            <a
              key={user.slug}
              className="wall-card"
              href={`/${user.slug}`}
              data-tone={user.profile.theme.tone}
              data-accent={user.profile.theme.accent}
            >
              <div className={`wall-cover${user.profile.cover ? "" : " wall-cover--empty"}`}>
                {user.profile.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.profile.cover} alt="" loading="lazy" />
                ) : (
                  <span>{name.slice(0, 1)}</span>
                )}
              </div>
              <div className="wall-body">
                <div className="wall-avatar">
                  {user.profile.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.profile.avatar} alt="" loading="lazy" />
                  ) : (
                    name.slice(0, 1)
                  )}
                </div>
                <div className="wall-name">{name}</div>
                <div className="wall-role">{user.profile.role}</div>
                <div className="wall-links">
                  {links.map((link) => (
                    <div className="wall-link" key={link.id}>
                      <PlatformGlyph platform={link.platform} size={10} />
                      <span>{link.title}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="wall-foot">
                <span>/{user.slug}</span>
                <span>{modules} 个模块</span>
              </div>
            </a>
          );
        })}
      </div>
    </aside>
  );
}
