import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "l3c_session";

const PASSWORD = process.env.ADMIN_PASSWORD || "link3c";
const SECRET = process.env.AUTH_SECRET || "link3c-local-dev-secret";

function signature(value: string): string {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex").slice(0, 40);
}

export function sessionValue(): string {
  return signature(PASSWORD);
}

export function verifyPassword(input: string): boolean {
  const a = Buffer.from(input.padEnd(64, "\0"));
  const b = Buffer.from(PASSWORD.padEnd(64, "\0"));
  return crypto.timingSafeEqual(a, b) && input.length === PASSWORD.length;
}

export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === sessionValue();
}

export async function requireAuth(): Promise<void> {
  if (!(await isAuthed())) redirect("/login");
}

export async function createSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
