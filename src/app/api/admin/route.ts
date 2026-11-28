import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { mutate } from "@/lib/db";
import { normalizeUrl, randomId } from "@/lib/format";
import { isPlatform } from "@/lib/platforms";
import { makeSeed } from "@/lib/seed";
import type { AccentKey, Database, LinkItem, SocialItem, ToneKey } from "@/lib/types";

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

function moveItem<T extends { order: number }>(list: T[], id: string, direction: number): void {
  const sorted = list.slice().sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((item) => (item as unknown as { id: string }).id === id);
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
  if (!(await isAuthed())) return fail("登录状态已失效，请重新登录", 401);

  const body = (await request.json().catch(() => null)) as
    | { op?: string; payload?: Record<string, unknown> }
    | null;
  if (!body?.op) return fail("缺少操作类型");

  const p = body.payload ?? {};

  try {
    switch (body.op) {
      case "profile.update": {
        const slug = str(p.slug, 32).toLowerCase();
        if (slug && !/^[a-z0-9][a-z0-9-]{1,30}$/.test(slug)) {
          return fail("主页地址只能用小写字母、数字和连字符，最少 2 位");
        }
        await mutate((db) => {
          const profile = db.profile;
          profile.name = str(p.name, 40) || profile.name;
          profile.role = str(p.role, 60);
          profile.bio = str(p.bio, 200);
          profile.location = str(p.location, 40);
          profile.avatar = str(p.avatar, 400);
          profile.shareText = str(p.shareText, 120);
          profile.footer = str(p.footer, 60);
          profile.seoTitle = str(p.seoTitle, 80);
          profile.seoDescription = str(p.seoDescription, 160);
          if (slug) profile.slug = slug;
        });
        return ok();
      }

      case "theme.update": {
        const accent = str(p.accent) as AccentKey;
        const tone = str(p.tone) as ToneKey;
        const radius = Number(p.radius);
        if (!ACCENTS.includes(accent)) return fail("未知配色");
        if (!TONES.includes(tone)) return fail("未知底色");
        if (![8, 10, 12].includes(radius)) return fail("圆角取值不正确");
        await mutate((db) => {
          db.profile.theme = { accent, tone, radius };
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
        await mutate((db) => {
          const order = db.links.length ? Math.max(...db.links.map((l) => l.order)) + 1 : 0;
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
          db.links.push(item);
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
        await mutate((db) => {
          const link = db.links.find((item) => item.id === id);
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
        await mutate((db) => {
          const link = db.links.find((item) => item.id === id);
          if (link) link.enabled = !link.enabled;
        });
        return ok();
      }

      case "link.delete": {
        const id = str(p.id);
        await mutate((db) => {
          db.links = db.links.filter((item) => item.id !== id);
          normalizeOrders(db.links);
        });
        return ok();
      }

      case "link.move": {
        const id = str(p.id);
        const direction = Number(p.direction) >= 0 ? 1 : -1;
        await mutate((db) => moveItem(db.links, id, direction));
        return ok();
      }

      case "social.create": {
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台");
        const url = normalizeUrl(str(p.url, 400));
        if (!url) return fail("请填写主页地址");
        const id = randomId("so");
        await mutate((db) => {
          const order = db.socials.length ? Math.max(...db.socials.map((s) => s.order)) + 1 : 0;
          const item: SocialItem = { id, platform, url, enabled: true, order };
          db.socials.push(item);
        });
        return ok({ id });
      }

      case "social.update": {
        const id = str(p.id);
        const platform = str(p.platform, 20);
        if (!isPlatform(platform)) return fail("未知平台");
        const url = normalizeUrl(str(p.url, 400));
        if (!url) return fail("请填写主页地址");
        await mutate((db) => {
          const social = db.socials.find((item) => item.id === id);
          if (!social) throw new Error("图标不存在");
          social.platform = platform;
          social.url = url;
        });
        return ok();
      }

      case "social.toggle": {
        const id = str(p.id);
        await mutate((db) => {
          const social = db.socials.find((item) => item.id === id);
          if (social) social.enabled = !social.enabled;
        });
        return ok();
      }

      case "social.delete": {
        const id = str(p.id);
        await mutate((db) => {
          db.socials = db.socials.filter((item) => item.id !== id);
          normalizeOrders(db.socials);
        });
        return ok();
      }

      case "social.move": {
        const id = str(p.id);
        const direction = Number(p.direction) >= 0 ? 1 : -1;
        await mutate((db) => moveItem(db.socials, id, direction));
        return ok();
      }

      case "short.create": {
        const code = str(p.code, 24).toLowerCase();
        if (!/^[a-z0-9_-]{2,24}$/.test(code)) return fail("短链只能用小写字母、数字、_ 或 -，最少 2 位");
        const target = normalizeUrl(str(p.target, 400));
        if (!target) return fail("请填写目标地址");
        let duplicated = false;
        await mutate((db) => {
          if (db.shorts.some((item) => item.code === code)) {
            duplicated = true;
            return;
          }
          db.shorts.unshift({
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
        await mutate((db) => {
          const short = db.shorts.find((item) => item.id === id);
          if (short) short.enabled = !short.enabled;
        });
        return ok();
      }

      case "short.delete": {
        const id = str(p.id);
        await mutate((db) => {
          db.shorts = db.shorts.filter((item) => item.id !== id);
        });
        return ok();
      }

      case "data.reset": {
        await mutate((db) => {
          const seed = makeSeed();
          (Object.keys(seed) as (keyof Database)[]).forEach((key) => {
            // @ts-expect-error 逐字段覆盖，结构一致
            db[key] = seed[key];
          });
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
