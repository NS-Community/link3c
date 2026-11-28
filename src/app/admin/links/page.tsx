import LinksManager from "@/components/admin/links-manager";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LinksPage() {
  const db = await getDB();
  return <LinksManager links={db.links} />;
}
