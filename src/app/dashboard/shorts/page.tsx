import ShortsManager from "@/components/dashboard/shorts-manager";
import { requireUser } from "@/lib/auth";
import { requestOrigin } from "@/lib/origin";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardShorts() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;
  return <ShortsManager shorts={user.shorts} origin={await requestOrigin()} slug={user.slug} />;
}
