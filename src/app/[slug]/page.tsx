import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import ProfileGate from "@/components/profile-gate";
import ProfileView from "@/components/profile-view";
import { checkGate, gateCookieName, getSessionUserId } from "@/lib/auth";
import { getUserBySlug } from "@/lib/pages";
import type { Theme } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const user = await getUserBySlug(slug);
  if (!user) return { title: "页面不存在 · link3c" };
  const name = user.profile.name || user.slug;
  const description = user.profile.seoDescription || user.profile.bio || `${name}的链接页`;
  return {
    title: user.profile.seoTitle || name,
    description,
    keywords: user.settings.seoKeywords || undefined,
    alternates: { canonical: `/${user.slug}` },
    robots: user.settings.searchable ? undefined : { index: false, follow: false },
    openGraph: {
      title: user.profile.seoTitle || name,
      description,
      type: "profile",
      images: user.profile.avatar ? [user.profile.avatar] : undefined,
    },
  };
}

const ACCENTS: Theme["accent"][] = ["moss", "ink", "ochre", "graphite", "brick"];
const TONES: Theme["tone"][] = ["paper", "warm", "cool", "dark", "grid", "dot", "linen", "sage", "clay", "inkblue"];

function previewTheme(theme: Theme, search: Record<string, string | string[] | undefined>): Theme {
  const value = (key: string) => (typeof search[key] === "string" ? (search[key] as string) : undefined);
  const accent = value("accent");
  const tone = value("tone");
  const radius = Number(value("radius"));
  return {
    accent: ACCENTS.includes(accent as Theme["accent"]) ? (accent as Theme["accent"]) : theme.accent,
    tone: TONES.includes(tone as Theme["tone"]) ? (tone as Theme["tone"]) : theme.tone,
    radius: Number.isFinite(radius) && radius >= 6 && radius <= 16 ? radius : theme.radius,
  };
}

export default async function SlugPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug === "favicon.ico") notFound();
  const user = await getUserBySlug(slug);
  if (!user) notFound();

  const search = await searchParams;
  const preview = search.preview === "1";

  // 访问密码：cookie 通过才给看内容；作者本人带 preview 时放行，方便在后台预览。
  if (user.settings.password) {
    const store = await cookies();
    const passed = checkGate(store.get(gateCookieName(user.slug))?.value, user.slug, user.settings.password);
    const owner = preview && (await getSessionUserId()) === user.id;
    if (!passed && !owner) {
      return <ProfileGate slug={user.slug} name={user.profile.name || user.slug} hint={user.settings.passwordHint} />;
    }
  }

  const themed = preview ? { ...user, profile: { ...user.profile, theme: previewTheme(user.profile.theme, search) } } : user;

  return <ProfileView user={themed} preview={preview} />;
}
