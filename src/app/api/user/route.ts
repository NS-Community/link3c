import { NextResponse } from "next/server";
import { getSessionUserId, hashPassword } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { normalizeUrl, randomId } from "@/lib/format";
import { isPlatform } from "@/lib/platforms";
import { renameUserSlug } from "@/lib/pages";
import type { AccentKey, LinkItem, SocialItem, ToneKey, User } from "@/lib/types";

const ACCENTS: AccentKey[] = ["moss", "ink", "ochre", "graphite", "brick"];
const TONES: ToneKey[] = ["paper", "warm", "cool", "dark"];

function str(value: unknown, max = 240): string {
  return typeof value === "string" ? value.slice(0, max).trim() : "";
}

function bool(value: unknown): boolean {
  return value === true || value === "true";
}

function normalizeOrders<T extends { order: number }>(list: T[]): void {
  list
    .slice()
    .sort((a, b) => a.order - b.order)
    .forEach((item, index) => {
      item.order = index;
    });
}

function moveItem<T extends { order: number; id: string }>(list: T[], id: string, direction: number): void {
  const sorted = list.slice().sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((item) => item.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= sorted.length) return;
  const a = sorted[index];
  const b = sorted[target];
  const tmp = a.order;
  a.order = b.order;
  b.order = tmp;
  normalizeOrders(list);
}

const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return fail("登录状态已失效，请重新登录", 401);

  const body = (await request.json().catch(() => null)) as
    | { op?: string; payload?: Record<string, unknown> }
    | null;
  if (!body?.op) return fail("缺少操作类型");

  const p = body.payload ?? {};

  /** 所有写操作都限定在当前会话用户自己的页面上。 */
  const withUser = (fn: (user: User) => void) =>
    mutate((db) => {
      const user = db.users.find((item) => item.id === userId);
      if (!user) throw new Error("账号不存在");
      fn(user);
    });

  try {
    switch (body.op) {
      case "profile.update": {
        const slug = str(p.slug, 24).toLowerCase();
        await withUser((user) => {
          const profile = user.profile;
          profile.name = str(p.name, 40) || profile.name;
          profile.role = str(p.role, 60);
          profile.bio = str(p.bio, 200);
          profile.location = str(p.location, 40);
          profile.avatar = str(p.avatar, 400);
          profile.shareText = str(p.shareText, 120);
          profile.footer = str(p.footer, 60);
          profile.seoTitle = str(p.seoTitle, 80);
          profile.seoDescription = str(p.seoDescription, 160);
        });
        if (slug) {
          const renamed = await renameUserSlug(userId, slug);
          if (!renamed.ok) return fail(renamed.error ?? "地址改不了");
        }
        return ok({ slug });
      }

      case "theme.update": {
        const accent = str(p.accent) as AccentKey;
        const tone = str(p.tone) as ToneKey;
        const radius = Number(p.radius);
        if (!ACCENTS.includes(accent)) return fail("未知配色");
        if (!TONES.includes(tone)) return fail("未知底色");
        if (![8, 10, 12].includes(radius)) return fail("圆角取值不正确");
        await withUser((user) => {
          user.profile.theme = { accent, tone, radius };
        });
        return ok();
      }

      case "link.create": {
        const title = str(p.title, 80);
        if (!title) return fail("链接标题不能为空");
        const url = normalizeUrl(str(p.url, 400));
        if (!url) return fail("请填写链接地址");
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台图标");
        const id = randomId("lk");
        await withUser((user) => {
          const order = user.links.length ? Math.max(...user.links.map((item) => item.order)) + 1 : 0;
          const item: LinkItem = {
            id,
            title,
            hint: str(p.hint, 60),
            url,
            platform,
            enabled: true,
            featured: bool(p.featured),
            order,
            clicks: 0,
            createdAt: new Date().toISOString(),
          };
          user.links.push(item);
        });
        return ok({ id });
      }

      case "link.update": {
        const id = str(p.id);
        const title = str(p.title, 80);
        const url = normalizeUrl(str(p.url, 400));
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台图标");
        if (!url) return fail("请填写链接地址");
        await withUser((user) => {
          const link = user.links.find((item) => item.id === id);
          if (!link) throw new Error("链接不存在");
          link.title = title || link.title;
          link.hint = str(p.hint, 60);
          link.url = url;
          link.platform = platform;
          link.featured = bool(p.featured);
        });
        return ok();
      }

      case "link.toggle": {
        const id = str(p.id);
        await withUser((user) => {
          const link = user.links.find((item) => item.id === id);
          if (link) link.enabled = !link.enabled;
        });
        return ok();
      }

      case "link.delete": {
        const id = str(p.id);
        await withUser((user) => {
          user.links = user.links.filter((item) => item.id !== id);
          normalizeOrders(user.links);
        });
        return ok();
      }

      case "link.move": {
        const id = str(p.id);
        const direction = Number(p.direction) >= 0 ? 1 : -1;
        await withUser((user) => moveItem(user.links, id, direction));
        return ok();
      }

      case "social.create": {
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台");
        const url = normalizeUrl(str(p.url, 400));
        if (!url) return fail("请填写主页地址");
        await withUser((user) => {
          const order = user.socials.length ? Math.max(...user.socials.map((item) => item.order)) + 1 : 0;
          const item: SocialItem = { id: randomId("so"), platform, url, enabled: true, order };
          user.socials.push(item);
        });
        return ok();
      }

      case "social.update": {
        const id = str(p.id);
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台");
        const url = normalizeUrl(str(p.url, 400));
        if (!url) return fail("请填写主页地址");
        await withUser((user) => {
          const social = user.socials.find((item) => item.id === id);
          if (!social) throw new Error("图标不存在");
          social.platform = platform;
          social.url = url;
        });
        return ok();
      }

      case "social.toggle": {
        const id = str(p.id);
        await withUser((user) => {
          const social = user.socials.find((item) => item.id === id);
          if (social) social.enabled = !social.enabled;
        });
        return ok();
      }

      case "social.delete": {
        const id = str(p.id);
        await withUser((user) => {
          user.socials = user.socials.filter((item) => item.id !== id);
          normalizeOrders(user.socials);
        });
        return ok();
      }

      case "social.move": {
        const id = str(p.id);
        const direction = Number(p.direction) >= 0 ? 1 : -1;
        await withUser((user) => moveItem(user.socials, id, direction));
        return ok();
      }

      case "short.create": {
        const code = str(p.code, 24).toLowerCase();
        if (!/^[a-z0-9_-]{2,24}$/.test(code)) return fail("短链只能用小写字母、数字、_ 或 -，最少 2 位");
        const target = normalizeUrl(str(p.target, 400));
        if (!target) return fail("请填写目标地址");
        let duplicated = false;
        await withUser((user) => {
          if (user.shorts.some((item) => item.code === code)) {
            duplicated = true;
            return;
          }
          user.shorts.unshift({
            id: randomId("sh"),
            code,
            target,
            note: str(p.note, 60),
            enabled: true,
            clicks: 0,
            createdAt: new Date().toISOString(),
          });
        });
        if (duplicated) return fail("这个短链已被占用，换一个");
        return ok();
      }

      case "short.toggle": {
        const id = str(p.id);
        await withUser((user) => {
          const short = user.shorts.find((item) => item.id === id);
          if (short) short.enabled = !short.enabled;
        });
        return ok();
      }

      case "short.delete": {
        const id = str(p.id);
        await withUser((user) => {
          user.shorts = user.shorts.filter((item) => item.id !== id);
        });
        return ok();
      }

      case "page.reset": {
        await withUser((user) => {
          user.links = [];
          user.socials = [];
          user.shorts = [];
          user.stats = { days: {}, referrers: {}, devices: {} };
          user.profile.bio = "";
          user.profile.role = "";
          user.profile.location = "";
        });
        return ok();
      }

      case "account.password": {
        const password = str(p.password, 72);
        if (password.length < 6) return fail("密码至少 6 位");
        await withUser((user) => {
          user.passwordHash = hashPassword(password);
        });
        return ok();
      }

      default:
        return fail("未知操作", 400);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "操作失败";
    return fail(message, 500);
  }
}
