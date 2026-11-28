import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { recordClick } from "@/lib/pages";

/** 链接点击跳转：先记账再 302。地址里带页面地址，同一份数据可以多页并存。 */
export async function GET(request: Request, ctx: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await ctx.params;

  const target = await mutate((db) => {
    const user = db.users.find((item) => item.slug === slug.toLowerCase());
    if (!user) return null;
    const link = user.links.find((item) => item.id === id);
    if (!link || !link.enabled) return null;
    link.clicks += 1;
    recordClick(user);
    return link.url;
  });

  if (!target) return NextResponse.redirect(new URL("/", request.url), 302);

  const absolute = /^(https?:|mailto:|tel:)/i.test(target) ? target : new URL(target, request.url).toString();
  return NextResponse.redirect(absolute, 302);
}
