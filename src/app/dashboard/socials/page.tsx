import SocialsManager from "@/components/dashboard/socials-manager";
import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardSocials() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;
  return <SocialsManager socials={user.socials} />;
}
