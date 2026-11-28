import ProfileForm from "@/components/dashboard/profile-form";
import { requireUser } from "@/lib/auth";
import { requestOrigin } from "@/lib/origin";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardProfile() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;
  return <ProfileForm profile={user.profile} origin={await requestOrigin()} slug={user.slug} />;
}
