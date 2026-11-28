import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { randomId } from "@/lib/format";
import type { Submission } from "@/lib/types";

function str(value: unknown, max = 400): string {
  return typeof value === "string" ? value.slice(0, max).trim() : "";
}

/** 公开页面的表单模块提交入口，不需要登录。 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { slug?: string; blockId?: string; name?: string; contact?: string; message?: string; website?: string }
    | null;
  if (!body?.slug || !body.blockId) return NextResponse.json({ ok: false, error: "参数不完整" }, { status: 400 });

  // 机器人一般会填这个隐藏字段。
  if (str(body.website, 20)) return NextResponse.json({ ok: true, skipped: true });

  const name = str(body.name, 40);
  const contact = str(body.contact, 60);
  const message = str(body.message, 600);
  if (!name && !contact) return NextResponse.json({ ok: false, error: "留个称呼或联系方式" }, { status: 400 });
  if (!message) return NextResponse.json({ ok: false, error: "留言不能为空" }, { status: 400 });

  const slug = body.slug.toLowerCase();
  const result = await mutate((db) => {
    const user = db.users.find((item) => item.slug === slug);
    if (!user) return "页面不存在";
    const block = user.blocks.find((item) => item.id === body.blockId && item.type === "form" && item.enabled);
    if (!block) return "这个表单已经关闭了";

    const entry: Submission = {
      id: randomId("sb"),
      blockId: block.id,
      blockTitle: block.title || "表单",
      name,
      contact,
      message,
      createdAt: new Date().toISOString(),
    };
    user.submissions = [entry, ...user.submissions].slice(0, 500);
    block.clicks += 1;
    return "";
  });

  if (result) return NextResponse.json({ ok: false, error: result }, { status: 400 });
  return NextResponse.json({ ok: true });
}
