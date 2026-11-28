import { hashPassword } from "./auth";
import { getDB, mutate } from "./db";
import { dayKey, randomId } from "./format";
import { emptyUser } from "./seed";
import type { Database, User } from "./types";

/** 这些地址留给站点自己的路由，不能被用户占用。 */
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "dashboard",
  "login",
  "register",
  "logout",
  "go",
  "s",
  "u",
  "new",
  "create",
  "explore",
  "about",
  "help",
  "terms",
  "privacy",
  "settings",
  "static",
  "assets",
  "qr",
  "_next",
  "link3c",
];

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,22})[a-z0-9]$/;

export function validateSlug(input: string): string | null {
  const slug = input.trim().toLowerCase();
  if (!slug) return "先填一个页面地址";
  if (RESERVED_SLUGS.includes(slug)) return "这个地址被站点占用了，换一个";
  if (!SLUG_RE.test(slug)) return "地址只能用 3—24 位小写字母、数字和 -，不能以 - 开头或结尾";
  return null;
}

export async function getUserBySlug(slug: string): Promise<User | null> {
  const db = await getDB();
  const lower = slug.toLowerCase();
  return db.users.find((user) => user.slug === lower) ?? null;
}

export async function getUserById(id: string | null): Promise<User | null> {
  if (!id) return null;
  const db = await getDB();
  return db.users.find((user) => user.id === id) ?? null;
}

export async function listUsers(): Promise<User[]> {
  const db = await getDB();
  return db.users.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function registerUser(input: {
  slug: string;
  password: string;
  name?: string;
}): Promise<{ ok: true; user: User } | { ok: false; error: string }> {
  const slug = input.slug.trim().toLowerCase();
  const slugError = validateSlug(slug);
  if (slugError) return { ok: false, error: slugError };
  if (input.password.length < 6) return { ok: false, error: "密码至少 6 位" };

  const id = randomId("u");
  let outcome: { ok: true; user: User } | { ok: false; error: string } = { ok: false, error: "注册失败" };

  await mutate((db: Database) => {
    const taken = db.users.some((user) => user.slug === slug);
    if (taken) {
      outcome = { ok: false, error: "这个地址已经有人用了，换一个吧" };
      return;
    }
    const user = emptyUser(id, slug, hashPassword(input.password), input.name);
    db.users.push(user);
    outcome = { ok: true, user };
  });

  return outcome;
}

export async function renameUserSlug(userId: string, slug: string): Promise<{ ok: boolean; error?: string }> {
  const lower = slug.trim().toLowerCase();
  const error = validateSlug(lower);
  if (error) return { ok: false, error };

  let outcome: { ok: boolean; error?: string } = { ok: false, error: "地址没变" };
  await mutate((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) {
      outcome = { ok: false, error: "账号不存在" };
      return;
    }
    if (user.slug === lower) {
      outcome = { ok: true };
      return;
    }
    if (db.users.some((item) => item.id !== userId && item.slug === lower)) {
      outcome = { ok: false, error: "这个地址已经有人用了" };
      return;
    }
    user.slug = lower;
    outcome = { ok: true };
  });
  return outcome;
}

export function recordView(user: User, referrer: string, width: number, sourceMap: Record<string, string>): void {
  const today = dayKey();
  const day = user.stats.days[today] ?? { views: 0, clicks: 0 };
  user.stats.days[today] = { views: day.views + 1, clicks: day.clicks };

  let source = "直接访问";
  if (referrer) {
    try {
      const host = new URL(referrer).host.replace(/^www\./, "");
      source = sourceMap[host] ?? host;
    } catch {
      source = "直接访问";
    }
  }
  user.stats.referrers[source] = (user.stats.referrers[source] || 0) + 1;

  const device = width && width < 640 ? "移动端" : width && width < 1024 ? "平板" : "桌面端";
  user.stats.devices[device] = (user.stats.devices[device] || 0) + 1;
}

export function recordClick(user: User): void {
  const today = dayKey();
  const day = user.stats.days[today] ?? { views: 0, clicks: 0 };
  user.stats.days[today] = { views: day.views, clicks: day.clicks + 1 };
}
