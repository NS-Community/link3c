import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProfileView from "@/components/profile-view";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDB();
  if (db.profile.slug !== slug) return { title: "页面不存在" };
  const { profile } = db;
  return {
    title: profile.seoTitle || profile.name,
    description: profile.seoDescription || profile.bio,
    alternates: { canonical: `/${profile.slug}` },
  };
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params;
  const db = await getDB();
  if (db.profile.slug !== slug) notFound();
  return <ProfileView db={db} />;
}
