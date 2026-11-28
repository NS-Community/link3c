import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "l3c_session";
const SECRET = process.env.AUTH_SECRET || "link3c-local-dev-secret";

/** scrypt 存密码，格式 scrypt$salt$hash。 */
export function hashPassword(password: string, salt?: string): string {
  const useSalt = salt || crypto.randomBytes(12).toString("hex");
  const hash = crypto.scryptSync(password, useSalt, 32).toString("hex");
  return `scrypt$${useSalt}$${hash}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expected] = parts;
  const actual = crypto.scryptSync(password, salt, 32).toString("hex");
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(userId: string): string {
  return crypto.createHmac("sha256", SECRET).update(userId).digest("hex").slice(0, 40);
}

export function sessionValue(userId: string): string {
  return `${userId}.${sign(userId)}`;
}

export function parseSession(value: string | undefined): string | null {
  if (!value) return null;
  const index = value.lastIndexOf(".");
  if (index <= 0) return null;
  const userId = value.slice(0, index);
  const signature = value.slice(index + 1);
  const expected = sign(userId);
  if (signature.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? userId : null;
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  return parseSession(store.get(SESSION_COOKIE)?.value);
}

export async function isLoggedIn(): Promise<boolean> {
  return (await getSessionUserId()) !== null;
}

export async function requireUser(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return userId;
}

export async function createSession(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, sessionValue(userId), {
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

/** 访问密码通过后写入的通行证 cookie，按页面 + 密码签名，改密码即失效。 */
export function gateCookieName(slug: string): string {
  return `l3c_gate_${slug.replace(/[^a-z0-9-]/g, "")}`;
}

function gateSign(slug: string, password: string): string {
  return crypto.createHmac("sha256", SECRET).update(`${slug}:${password}`).digest("hex").slice(0, 32);
}

export function gateValue(slug: string, password: string): string {
  return gateSign(slug, password);
}

export function checkGate(value: string | undefined, slug: string, password: string): boolean {
  if (!value) return false;
  const expected = gateSign(slug, password);
  if (value.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
