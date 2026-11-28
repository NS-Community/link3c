import LinksManager from "@/components/dashboard/links-manager";
import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardLinks() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;
  return <LinksManager links={user.links} />;
}
