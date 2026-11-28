import { NextResponse } from "next/server";
import { createSession, destroySession, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { action?: string; password?: string }
    | null;

  if (body?.action === "logout") {
    await destroySession();
    return NextResponse.json({ ok: true });
  }

  if (!body?.password || !verifyPassword(body.password)) {
    return NextResponse.json({ ok: false, error: "密码不正确" }, { status: 401 });
  }

  await createSession();
  return NextResponse.json({ ok: true });
}
