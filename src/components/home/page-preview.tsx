import Link from "next/link";
import { PlatformGlyph } from "@/components/platform-glyph";
import UiIcon from "@/components/ui-icon";
import type { User } from "@/lib/types";

/** 首页右侧的真实页面缩样：用示例账号的数据渲染，不做插画。 */
export default function PagePreview({ user }: { user: User }) {
  const links = user.links.filter((link) => link.enabled).slice(0, 3);
  const socials = user.socials.filter((social) => social.enabled).slice(0, 5);
  const name = user.profile.name || user.slug;

  return (
    <aside className="preview" aria-label="示例页面">
      <div className="preview-bar">
        <span className="preview-label">示例页面</span>
        <span className="preview-slug">/{user.slug}</span>
        <Link href={`/${user.slug}`} className="preview-open">
          打开
          <UiIcon name="arrow-up-right" size={12} />
        </Link>
      </div>

      <div className="preview-sheet">
        <div className="preview-avatar">
          {user.profile.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.profile.avatar} alt="" width={52} height={52} />
          ) : (
            name.slice(0, 1)
          )}
        </div>
        <div className="preview-name">{name}</div>
        {user.profile.role ? <div className="preview-role">{user.profile.role}</div> : null}

        {socials.length > 0 ? (
          <div className="preview-socials">
            {socials.map((social) => (
              <span key={social.id} className="preview-social">
                <PlatformGlyph platform={social.platform} size={13} />
              </span>
            ))}
          </div>
        ) : null}

        <div className="preview-links">
          {links.map((link) => (
            <div className="preview-link" key={link.id}>
              <PlatformGlyph platform={link.platform} size={12} />
              <span>{link.title}</span>
            </div>
          ))}
          {links.length === 0 ? <div className="preview-link preview-link--empty">还没有链接</div> : null}
        </div>

        <div className="preview-foot">{user.profile.footer || "link3c · 自助链接页"}</div>
      </div>
    </aside>
  );
}
