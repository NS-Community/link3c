import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfileView from "@/components/profile-view";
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
  return {
    title: user.profile.seoTitle || name,
    description: user.profile.seoDescription || user.profile.bio || `${name}的链接页`,
    alternates: { canonical: `/${user.slug}` },
    openGraph: {
      title: user.profile.seoTitle || name,
      description: user.profile.seoDescription || user.profile.bio || `${name}的链接页`,
      type: "profile",
      images: user.profile.avatar ? [user.profile.avatar] : undefined,
    },
  };
}

const ACCENTS: Theme["accent"][] = ["moss", "ink", "ochre", "graphite", "brick"];
const TONES: Theme["tone"][] = ["paper", "warm", "cool", "dark"];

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
  const themed = preview ? { ...user, profile: { ...user.profile, theme: previewTheme(user.profile.theme, search) } } : user;

  return <ProfileView user={themed} preview={preview} />;
}
