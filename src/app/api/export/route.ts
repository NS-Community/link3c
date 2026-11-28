import { isAuthed } from "@/lib/auth";
import { getDB } from "@/lib/db";

/** 数据导出：JSON 备份 / CSV 给表格看。 */
export async function GET(request: Request) {
  if (!(await isAuthed())) return new Response("unauthorized", { status: 401 });

  const db = await getDB();
  const format = new URL(request.url).searchParams.get("format") || "json";

  if (format === "csv") {
    const rows = [["type", "title", "url", "clicks", "enabled"]];
    db.links.forEach((link) => {
      rows.push(["link", link.title, link.url, String(link.clicks), String(link.enabled)]);
    });
    db.shorts.forEach((short) => {
      rows.push(["short", `/${short.code}`, short.target, String(short.clicks), String(short.enabled)]);
    });
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    return new Response(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="link3c-links.csv"`,
      },
    });
  }

  return new Response(JSON.stringify(db, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="link3c-backup.json"`,
    },
  });
}
