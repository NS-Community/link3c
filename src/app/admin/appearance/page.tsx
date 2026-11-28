import AppearanceForm from "@/components/admin/appearance-form";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppearancePage() {
  const db = await getDB();
  return <AppearanceForm theme={db.profile.theme} />;
}
