import Link from "next/link";
import { PlatformGlyph } from "@/components/platform-glyph";
import UiIcon from "@/components/ui-icon";
import { BLOCK_LABEL } from "@/lib/blocks";
import type { Block, User } from "@/lib/types";

/** 首页右侧的真实页面缩样：用示例账号的数据渲染，不做插画。 */
export default function PagePreview({ user }: { user: User }) {
  const visible = user.blocks.filter((block) => block.enabled);
  const linkRows = visible.filter((block) => block.type === "link").slice(0, 3);
  const rows: Block[] = linkRows.length ? linkRows : visible.slice(0, 3);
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
          {rows.map((block) => (
            <div className="preview-link" key={block.id}>
              {block.type === "link" ? (
                <PlatformGlyph platform={block.platform} size={12} />
              ) : (
                <UiIcon name="layout-grid" size={11} />
              )}
              <span>{block.title || block.text || BLOCK_LABEL[block.type]}</span>
            </div>
          ))}
          {rows.length === 0 ? <div className="preview-link preview-link--empty">还没有内容</div> : null}
        </div>

        <div className="preview-foot">{user.profile.footer || "link3c · 自助链接页"}</div>
      </div>
    </aside>
  );
}
