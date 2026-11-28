import type { Metadata } from "next";
import ProfileView from "@/components/profile-view";
import { getDB } from "@/lib/db";
import type { AccentKey, Database, ToneKey } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACCENTS: AccentKey[] = ["moss", "ink", "ochre", "graphite", "brick"];
const TONES: ToneKey[] = ["paper", "warm", "cool", "dark"];

export async function generateMetadata(): Promise<Metadata> {
  const db = await getDB();
  const { profile } = db;
  return {
    title: profile.seoTitle || profile.name,
    description: profile.seoDescription || profile.bio,
    openGraph: {
      title: profile.seoTitle || profile.name,
      description: profile.seoDescription || profile.bio,
      type: "profile",
      images: profile.avatar ? [profile.avatar] : undefined,
    },
    alternates: { canonical: `/${profile.slug}` },
  };
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const db = await getDB();

  // 后台外观页的预览参数：只覆盖主题，不落库。
  if (sp.preview === "1") {
    const accent = typeof sp.accent === "string" ? (sp.accent as AccentKey) : db.profile.theme.accent;
    const tone = typeof sp.tone === "string" ? (sp.tone as ToneKey) : db.profile.theme.tone;
    const radius = Number(sp.radius) || db.profile.theme.radius;
    if (ACCENTS.includes(accent) && TONES.includes(tone)) {
      const preview: Database = {
        ...db,
        profile: { ...db.profile, theme: { accent, tone, radius } },
      };
      return <ProfileView db={preview} />;
    }
  }

  return <ProfileView db={db} />;
}
