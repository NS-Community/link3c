import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** 旧的「链接」入口合并进「内容」。 */
export default function DashboardLinks() {
  redirect("/dashboard/content");
}
