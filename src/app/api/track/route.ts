import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { recordView } from "@/lib/pages";

const SOURCE_MAP: Record<string, string> = {
  "bilibili.com": "哔哩哔哩",
  "b23.tv": "哔哩哔哩",
  "mp.weixin.qq.com": "微信",
  "weixin.qq.com": "微信",
  "xiaohongshu.com": "小红书",
  "xhslink.com": "小红书",
  "douyin.com": "抖音",
  "t.me": "Telegram",
  "telegram.org": "Telegram",
  "github.com": "GitHub",
  "google.com": "Google",
  "bing.com": "Bing",
  "weibo.com": "微博",
  "zhihu.com": "知乎",
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { type?: string; slug?: string; referrer?: string; width?: number }
    | null;
  if (!body || body.type !== "view" || !body.slug) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const slug = body.slug.toLowerCase();
  await mutate((db) => {
    const user = db.users.find((item) => item.slug === slug);
    if (!user) return;
    recordView(user, typeof body.referrer === "string" ? body.referrer : "", Number(body.width) || 0, SOURCE_MAP);
  });

  return NextResponse.json({ ok: true });
}
