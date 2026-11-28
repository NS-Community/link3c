import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { dayKey } from "@/lib/format";

/** 短链跳转 /s/code：后台可以随时改目标地址，已经印出去的链接不作废。 */
export async function GET(request: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const target = await mutate((db) => {
    const short = db.shorts.find((item) => item.code === code);
    if (!short || !short.enabled) return null;
    short.clicks += 1;
    const today = dayKey();
    const day = db.stats.days[today] ?? { views: 0, clicks: 0 };
    db.stats.days[today] = { views: day.views, clicks: day.clicks + 1 };
    return short.target;
  });

  if (!target) return NextResponse.redirect(new URL("/", request.url), 302);
  return NextResponse.redirect(target, 302);
}
