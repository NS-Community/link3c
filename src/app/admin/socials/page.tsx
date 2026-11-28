import SocialsManager from "@/components/admin/socials-manager";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SocialsPage() {
  const db = await getDB();
  return <SocialsManager socials={db.socials} />;
}
