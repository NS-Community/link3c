import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import { recordClick } from "@/lib/pages";

/** 短链跳转 /s/页面/短码：每个用户有自己的短码空间。 */
export async function GET(request: Request, ctx: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await ctx.params;

  const target = await mutate((db) => {
    const user = db.users.find((item) => item.slug === slug.toLowerCase());
    if (!user) return null;
    const short = user.shorts.find((item) => item.code === code);
    if (!short || !short.enabled) return null;
    short.clicks += 1;
    recordClick(user);
    return short.target;
  });

  if (!target) return NextResponse.redirect(new URL("/", request.url), 302);
  return NextResponse.redirect(target, 302);
}
