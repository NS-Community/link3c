import { platformLabel } from "@/lib/platforms";
import { PlatformGlyph } from "@/components/platform-glyph";
import ShareSheet from "@/components/share-sheet";
import UiIcon from "@/components/ui-icon";
import ViewTracker from "@/components/view-tracker";
import AnimatedContent from "@/components/reactbits/animated-content";
import type { LinkItem, SocialItem, User } from "@/lib/types";

function Avatar({ name, src }: { name: string; src: string }) {
  if (src) {
    return (
      <div className="avatar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${name} 的头像`} width={82} height={82} />
      </div>
    );
  }
  return <div className="avatar">{name.slice(0, 1)}</div>;
}

function SocialRow({ socials }: { socials: SocialItem[] }) {
  return (
    <div className="social-row">
      {socials.map((social) => (
        <a
          key={social.id}
          className="social-link"
          href={social.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={platformLabel(social.platform)}
          title={platformLabel(social.platform)}
        >
          <PlatformGlyph platform={social.platform} size={18} />
        </a>
      ))}
    </div>
  );
}

function LinkRow({ slug, link }: { slug: string; link: LinkItem }) {
  return (
    <li>
      <a
        className={`link-row${link.featured ? " link-row--featured" : ""}`}
        href={`/go/${slug}/${link.id}`}
        title={link.hint || link.title}
        rel="nofollow"
      >
        <span className="link-row-icon">
          <PlatformGlyph platform={link.platform} size={17} />
        </span>
        <span className="link-row-label">{link.title}</span>
        <span className="link-row-arrow" aria-hidden="true">
          <UiIcon name="arrow-up-right" size={13} />
        </span>
      </a>
    </li>
  );
}

export default function ProfileView({ user, preview = false }: { user: User; preview?: boolean }) {
  const { profile } = user;
  const links = user.links.filter((link) => link.enabled);
  const socials = user.socials.filter((social) => social.enabled);
  const name = profile.name || user.slug;

  return (
    <div
      className="profile"
      data-tone={profile.theme.tone}
      data-accent={profile.theme.accent}
      style={{ ["--radius" as string]: `${profile.theme.radius}px` }}
    >
      <ViewTracker slug={user.slug} />
      <div className="profile-shell">
        <div className="profile-utility">
          <ShareSheet slug={user.slug} shareText={profile.shareText || `${name}的链接页`} />
        </div>

        <AnimatedContent y={5}>
          <header className="profile-head">
            <Avatar name={name} src={profile.avatar} />
            <h1 className="profile-name">{name}</h1>
            {profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}
            {profile.role || profile.location ? (
              <p className="profile-meta">
                {profile.role ? <span>{profile.role}</span> : null}
                {profile.role && profile.location ? <span className="dot" aria-hidden="true" /> : null}
                {profile.location ? <span>{profile.location}</span> : null}
              </p>
            ) : null}
            {socials.length > 0 ? <SocialRow socials={socials} /> : null}
          </header>
        </AnimatedContent>

        {links.length > 0 ? (
          <ul className="link-list">
            {links.map((link) => (
              <LinkRow key={link.id} slug={user.slug} link={link} />
            ))}
          </ul>
        ) : (
          <p className="profile-empty">
            页面刚建好，还没有公开的链接。{preview ? "去后台加一条试试。" : "过两天再来看看。"}
          </p>
        )}

        <footer className="profile-foot">
          <span>{profile.footer || "link3c · 自助链接页"}</span>
        </footer>
      </div>
    </div>
  );
}
