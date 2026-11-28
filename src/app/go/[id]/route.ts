import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { dayKey } from "@/lib/format";

/** 链接点击跳转：先计数再 302，保证后台统计和前台体验一致。 */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;

  const target = await mutate((db) => {
    const link = db.links.find((item) => item.id === id);
    if (!link || !link.enabled) return null;
    link.clicks += 1;
    const today = dayKey();
    const day = db.stats.days[today] ?? { views: 0, clicks: 0 };
    db.stats.days[today] = { views: day.views, clicks: day.clicks + 1 };
    return link.url;
  });

  if (!target) return NextResponse.redirect(new URL("/", request.url), 302);

  const absolute = /^(https?:|mailto:|tel:)/i.test(target) ? target : new URL(target, request.url).toString();
  return NextResponse.redirect(absolute, 302);
}
