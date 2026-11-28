import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { dayKey, siteOrigin } from "@/lib/format";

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

function classify(referrer: string): string {
  if (!referrer) return "直接访问";
  try {
    const host = new URL(referrer).host.replace(/^www\./, "");
    if (siteOrigin().includes(host)) return "站内跳转";
    return SOURCE_MAP[host] ?? host;
  } catch {
    return "直接访问";
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { type?: string; referrer?: string; width?: number }
    | null;
  if (!body || body.type !== "view") return NextResponse.json({ ok: false }, { status: 400 });

  const source = classify(typeof body.referrer === "string" ? body.referrer : "");
  const width = Number(body.width) || 0;
  const device = width && width < 640 ? "移动端" : width && width < 1024 ? "平板" : "桌面端";

  await mutate((db) => {
    const today = dayKey();
    const day = db.stats.days[today] ?? { views: 0, clicks: 0 };
    db.stats.days[today] = { views: day.views + 1, clicks: day.clicks };
    db.stats.referrers[source] = (db.stats.referrers[source] || 0) + 1;
    db.stats.devices[device] = (db.stats.devices[device] || 0) + 1;
  });

  return NextResponse.json({ ok: true });
}
