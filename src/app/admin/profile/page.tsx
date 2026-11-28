import ProfileForm from "@/components/admin/profile-form";
import { getDB } from "@/lib/db";
import { siteOrigin } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const db = await getDB();
  return <ProfileForm profile={db.profile} origin={siteOrigin()} />;
}
