import { getSessionUserId } from "@/lib/auth";
import { getUserById } from "@/lib/pages";

/** 数据导出：只导出当前登录账号自己的那一页。 */
export async function GET(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return new Response("unauthorized", { status: 401 });
  const user = await getUserById(userId);
  if (!user) return new Response("unauthorized", { status: 401 });

  const format = new URL(request.url).searchParams.get("format") || "json";

  if (format === "csv") {
    const rows = [["type", "title", "url", "clicks", "enabled"]];
    user.links.forEach((link) => {
      rows.push(["link", link.title, link.url, String(link.clicks), String(link.enabled)]);
    });
    user.shorts.forEach((short) => {
      rows.push(["short", `/${short.code}`, short.target, String(short.clicks), String(short.enabled)]);
    });
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="link3c-${user.slug}-links.csv"`,
      },
    });
  }

  const payload = {
    version: "2",
    slug: user.slug,
    createdAt: user.createdAt,
    profile: user.profile,
    links: user.links,
    socials: user.socials,
    shorts: user.shorts,
    stats: user.stats,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="link3c-${user.slug}-backup.json"`,
    },
  });
}
