import ShortsManager from "@/components/admin/shorts-manager";
import { getDB } from "@/lib/db";
import { siteOrigin } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ShortsPage() {
  const db = await getDB();
  return <ShortsManager shorts={db.shorts} origin={siteOrigin()} />;
}
