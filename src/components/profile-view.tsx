import { PlatformGlyph } from "@/components/platform-glyph";
import { platformLabel } from "@/lib/platforms";
import ShareSheet from "@/components/share-sheet";
import UiIcon from "@/components/ui-icon";
import ViewTracker from "@/components/view-tracker";
import AnimatedContent from "@/components/reactbits/animated-content";
import type { Database, LinkItem, SocialItem } from "@/lib/types";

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

function LinkRow({ link }: { link: LinkItem }) {
  return (
    <li>
      <a
        className={`link-row${link.featured ? " link-row--featured" : ""}`}
        href={`/go/${link.id}`}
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

export default function ProfileView({ db }: { db: Database }) {
  const { profile } = db;
  const links = db.links.filter((link) => link.enabled);
  const socials = db.socials.filter((social) => social.enabled);

  return (
    <div
      className="profile"
      data-tone={profile.theme.tone}
      data-accent={profile.theme.accent}
      style={{ ["--radius" as string]: `${profile.theme.radius}px` }}
    >
      <ViewTracker slug={profile.slug} />
      <div className="profile-shell">
        <div className="profile-utility">
          <ShareSheet slug={profile.slug} shareText={profile.shareText} />
        </div>

        <AnimatedContent y={5}>
          <header className="profile-head">
            <Avatar name={profile.name} src={profile.avatar} />
            <h1 className="profile-name">{profile.name}</h1>
            {profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}
            <p className="profile-meta">
              {profile.role ? <span>{profile.role}</span> : null}
              {profile.role && profile.location ? <span className="dot" aria-hidden="true" /> : null}
              {profile.location ? <span>{profile.location}</span> : null}
            </p>
            {socials.length > 0 ? <SocialRow socials={socials} /> : null}
          </header>
        </AnimatedContent>

        {links.length > 0 ? (
          <ul className="link-list">
            {links.map((link) => (
              <LinkRow key={link.id} link={link} />
            ))}
          </ul>
        ) : (
          <p className="profile-empty">还没有公开的链接，等主人整理好再来。</p>
        )}

        <footer className="profile-foot">
          <span>{profile.footer}</span>
        </footer>
      </div>
    </div>
  );
}
