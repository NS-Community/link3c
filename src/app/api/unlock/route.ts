import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { gateCookieName, gateValue } from "@/lib/auth";
import { getUserBySlug } from "@/lib/pages";

/** 带访问密码的页面：校验通过后写一个签名 cookie，再回跳。 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { slug?: string; password?: string } | null;
  if (!body?.slug || !body.password) return NextResponse.json({ ok: false, error: "请输入密码" }, { status: 400 });

  const user = await getUserBySlug(body.slug);
  if (!user) return NextResponse.json({ ok: false, error: "页面不存在" }, { status: 404 });
  if (!user.settings.password) return NextResponse.json({ ok: true });
  if (body.password.trim() !== user.settings.password) {
    return NextResponse.json({ ok: false, error: "密码不对" }, { status: 403 });
  }

  const store = await cookies();
  store.set(gateCookieName(user.slug), gateValue(user.slug, user.settings.password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/`,
    maxAge: 60 * 60 * 12,
  });

  return NextResponse.json({ ok: true });
}
