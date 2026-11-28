import { NextResponse } from "next/server";
import { createSession, destroySession, verifyPasswordHash } from "@/lib/auth";
import { getUserBySlug, registerUser } from "@/lib/pages";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { action?: string; slug?: string; password?: string; name?: string }
    | null;

  if (body?.action === "logout") {
    await destroySession();
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "register") {
    const result = await registerUser({
      slug: body.slug ?? "",
      password: body.password ?? "",
      name: body.name ?? "",
    });
    if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    await createSession(result.user.id);
    return NextResponse.json({ ok: true, slug: result.user.slug });
  }

  if (body?.action === "login") {
    const user = await getUserBySlug(body.slug ?? "");
    if (!user || !verifyPasswordHash(body.password ?? "", user.passwordHash)) {
      return NextResponse.json({ ok: false, error: "地址或密码不对" }, { status: 401 });
    }
    await createSession(user.id);
    return NextResponse.json({ ok: true, slug: user.slug });
  }

  return NextResponse.json({ ok: false, error: "未知操作" }, { status: 400 });
}
