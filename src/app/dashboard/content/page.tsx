import BlocksManager from "@/components/dashboard/blocks-manager";
import { requireUser } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

export const dynamic = "force-dynamic";

export default async function DashboardContent() {
  const userId = await requireUser();
  const user = await getUserById(userId);
  if (!user) return null;

  const formCounts: Record<string, number> = {};
  for (const item of user.submissions) {
    formCounts[item.blockId] = (formCounts[item.blockId] || 0) + 1;
  }

  return <BlocksManager blocks={user.blocks} formCounts={formCounts} />;
}
