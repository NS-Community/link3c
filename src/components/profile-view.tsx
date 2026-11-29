import { platformLabel } from "@/lib/platforms";
import { PlatformGlyph } from "@/components/platform-glyph";
import ShareSheet from "@/components/share-sheet";
import UiIcon from "@/components/ui-icon";
import ViewTracker from "@/components/view-tracker";
import AnimatedContent from "@/components/reactbits/animated-content";
import { CopyBlock, FormBlock, MusicToggle, PageNav, PagePopup, VideoBlock } from "@/components/profile-extras";
import { audioSource, mapHref } from "@/lib/blocks";
import { siteOrigin } from "@/lib/format";
import type { Block, SocialItem, User } from "@/lib/types";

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

function LinkRow({ slug, block, icon = "link-2" }: { slug: string; block: Block; icon?: "link-2" | "file-text" }) {
  return (
    <a
      className={`link-row${block.featured ? " link-row--featured" : ""}`}
      href={`/go/${slug}/${block.id}`}
      title={block.hint || block.title}
      rel="nofollow"
    >
      <span className="link-row-icon">
        {icon === "file-text" ? <UiIcon name="file-text" size={16} /> : <PlatformGlyph platform={block.platform} size={17} />}
      </span>
      <span className="link-row-label">
        {block.title}
        {block.hint && icon === "file-text" ? <span className="link-row-sub"> · {block.hint}</span> : null}
      </span>
      <span className="link-row-arrow" aria-hidden="true">
        <UiIcon name="arrow-up-right" size={13} />
      </span>
    </a>
  );
}

function ImageBlock({ block }: { block: Block }) {
  const images = block.images.length ? block.images : block.url ? [block.url] : [];
  if (!images.length) return null;

  if (block.layout === "carousel") {
    return (
      <div className="block-image block-image--carousel">
        <div className="carousel-track">
          {images.map((src, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`${src}-${index}`} src={src} alt={`${block.title || "图片"} ${index + 1}`} loading="lazy" />
          ))}
        </div>
        {images.length > 1 ? <span className="carousel-hint">左右滑 · 共 {images.length} 张</span> : null}
      </div>
    );
  }

  if (block.layout === "grid") {
    return (
      <div className="block-image block-image--grid" data-count={images.length}>
        {images.map((src, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={`${src}-${index}`} src={src} alt={`${block.title || "图片"} ${index + 1}`} loading="lazy" />
        ))}
      </div>
    );
  }

  return (
    <figure className={`block-image block-image--${block.layout}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[0]} alt={block.title || "图片"} loading="lazy" />
      {block.title ? <figcaption>{block.title}</figcaption> : null}
    </figure>
  );
}

function BlockView({ block, slug }: { block: Block; slug: string }) {
  switch (block.type) {
    case "link":
      return <LinkRow slug={slug} block={block} />;
    case "file":
      return <LinkRow slug={slug} block={block} icon="file-text" />;
    case "group":
      return (
        <div className="block-group" id={`group-${block.id}`}>
          <span>{block.title}</span>
        </div>
      );
    case "divider":
      return <div className="block-divider" role="separator" />;
    case "text":
      return <p className="block-text">{block.text}</p>;
    case "copy":
      return <CopyBlock block={block} />;
    case "image":
      return <ImageBlock block={block} />;
    case "video":
      return <VideoBlock block={block} />;
    case "music": {
      const src = audioSource(block.url);
      if (!src) return <LinkRow slug={slug} block={block} />;
      return (
        <div className="block-music">
          <div className="block-music-head">
            <UiIcon name="music" size={15} />
            <span>{block.title || "一段音频"}</span>
            {block.hint ? <span className="block-music-hint">{block.hint}</span> : null}
          </div>
          <audio src={src} controls preload="none" />
        </div>
      );
    }
    case "map":
      return (
        <a className="block-map" href={mapHref(block.text, block.url)} target="_blank" rel="noreferrer noopener">
          <span className="block-map-icon">
            <UiIcon name="map-pin" size={16} />
          </span>
          <span className="block-map-body">
            <span className="block-map-title">{block.title || "地址"}</span>
            <span className="block-map-text">{block.text}</span>
            {block.hint ? <span className="block-map-hint">{block.hint}</span> : null}
          </span>
          <span className="link-row-arrow" aria-hidden="true">
            <UiIcon name="arrow-up-right" size={13} />
          </span>
        </a>
      );
    case "qr": {
      const target = block.url || `${siteOrigin()}/${slug}`;
      return (
        <div className="block-qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/qr?text=${encodeURIComponent(target)}`} alt={block.title || "二维码"} width={96} height={96} />
          <div className="block-qr-body">
            <span className="block-qr-title">{block.title || "扫码打开"}</span>
            {block.text ? <span className="block-qr-text">{block.text}</span> : null}
            <span className="block-qr-note">长按识别，或截图保存</span>
          </div>
        </div>
      );
    }
    case "form":
      return <FormBlock block={block} slug={slug} />;
    default:
      return null;
  }
}

export default function ProfileView({ user, preview = false }: { user: User; preview?: boolean }) {
  const { profile, settings } = user;
  const blocks = user.blocks.filter((block) => block.enabled);
  const socials = user.socials.filter((social) => social.enabled);
  const groups = blocks.filter((block) => block.type === "group" && block.title);
  const name = profile.name || user.slug;
  const updated = blocks.reduce((latest, block) => (block.createdAt > latest ? block.createdAt : latest), "");
  const updatedLabel = updated ? `${updated.slice(5, 7)} 月 ${updated.slice(8, 10)} 日` : "";

  return (
    <div
      className="profile"
      data-tone={profile.theme.tone}
      data-accent={profile.theme.accent}
      style={{ ["--radius" as string]: `${profile.theme.radius}px` }}
    >
      <ViewTracker slug={user.slug} />
      {settings.popup.enabled ? <PagePopup slug={user.slug} popup={settings.popup} /> : null}

      {profile.cover ? (
        <div className="profile-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.cover} alt={`${name} 的封面`} />
        </div>
      ) : null}

      <div className={`profile-shell${profile.cover ? " profile-shell--cover" : ""}`}>
        <div className="profile-utility">
          {settings.music ? <MusicToggle src={settings.music} /> : null}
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
            {profile.tags.length > 0 ? (
              <div className="profile-tags">
                {profile.tags.map((tag) => (
                  <span key={tag} className="profile-tag">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </header>
        </AnimatedContent>

        <PageNav items={groups.map((group) => ({ id: group.id, title: group.title }))} />

        {blocks.length > 0 ? (
          <div className="block-stack">
            {blocks.map((block) => (
              <BlockView key={block.id} block={block} slug={user.slug} />
            ))}
          </div>
        ) : (
          <p className="profile-empty">
            页面刚建好，还没有公开内容。{preview ? "去后台加一个模块试试。" : "过两天再来看看。"}
          </p>
        )}

        <footer className="profile-foot">
          {updatedLabel ? <span>内容更新于 {updatedLabel}</span> : null}
          {settings.showBranding ? <span>{profile.footer || "link3c · 自助链接页"}</span> : null}
        </footer>
      </div>
    </div>
  );
}
