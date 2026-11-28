import { getSessionUserId } from "@/lib/auth";
import { BLOCK_LABEL } from "@/lib/blocks";
import { getUserById } from "@/lib/pages";
import type { Submission } from "@/lib/types";

function csvResponse(rows: string[][], filename: string): Response {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

function formRows(user: { slug: string; submissions: Submission[] }): string[][] {
  const rows = [["时间", "表单", "称呼", "联系方式", "留言"]];
  user.submissions.forEach((item) => {
    rows.push([item.createdAt, item.blockTitle, item.name, item.contact, item.message]);
  });
  return rows;
}

/** 数据导出：只导出当前登录账号自己的那一页。 */
export async function GET(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return new Response("unauthorized", { status: 401 });
  const user = await getUserById(userId);
  if (!user) return new Response("unauthorized", { status: 401 });

  const format = new URL(request.url).searchParams.get("format") || "json";

  if (format === "forms") {
    return csvResponse(formRows(user), `link3c-${user.slug}-forms.csv`);
  }

  if (format === "csv") {
    const rows = [["type", "title", "content", "url", "clicks", "enabled"]];
    user.blocks.forEach((block) => {
      rows.push([
        BLOCK_LABEL[block.type] ?? block.type,
        block.title,
        block.text,
        block.url,
        String(block.clicks),
        String(block.enabled),
      ]);
    });
    user.shorts.forEach((short) => {
      rows.push(["短链", `/${short.code}`, short.note, short.target, String(short.clicks), String(short.enabled)]);
    });
    return csvResponse(rows, `link3c-${user.slug}-content.csv`);
  }

  const payload = {
    version: "3",
    slug: user.slug,
    createdAt: user.createdAt,
    profile: user.profile,
    blocks: user.blocks,
    socials: user.socials,
    shorts: user.shorts,
    submissions: user.submissions,
    settings: user.settings,
    stats: user.stats,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="link3c-${user.slug}-backup.json"`,
    },
  });
}
