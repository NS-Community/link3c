import AppearanceForm from "@/components/dashboard/appearance-form";
import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardAppearance() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;
  return <AppearanceForm theme={user.profile.theme} slug={user.slug} />;
}
