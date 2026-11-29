import { NextResponse } from "next/server";
import { getSessionUserId, hashPassword } from "@/lib/auth";
import { defaultSettings, emptyBlock, isBlockType } from "@/lib/blocks";
import { mutate } from "@/lib/db";
import { normalizeUrl, randomId } from "@/lib/format";
import { isPlatform } from "@/lib/platforms";
import { renameUserSlug } from "@/lib/pages";
import type { AccentKey, Block, BlockType, LinkItem, SocialItem, ToneKey, User } from "@/lib/types";

const ACCENTS: AccentKey[] = ["moss", "ink", "ochre", "graphite", "brick"];
const TONES: ToneKey[] = ["paper", "warm", "cool", "dark", "grid", "dot", "linen", "sage", "clay", "inkblue"];
const LAYOUTS: Block["layout"][] = ["single", "wide", "carousel", "grid"];

function str(value: unknown, max = 240): string {
  return typeof value === "string" ? value.slice(0, max).trim() : "";
}

function bool(value: unknown): boolean {
  return value === true || value === "true";
}

function images(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => str(item, 400))
    .filter((item) => item.startsWith("/") || /^https?:\/\//i.test(item))
    .slice(0, 9);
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

/** 把前端传进来的字段合并到模块上，按类型校验必填项。 */
function applyBlock(block: Block, p: Record<string, unknown>): string | null {
  block.title = str(p.title, 80);
  block.text = str(p.text, 400);
  block.hint = str(p.hint, 120);
  const platform = str(p.platform, 20);
  if (platform && isPlatform(platform)) block.platform = platform;
  block.featured = bool(p.featured);
  block.images = images(p.images);
  const layout = str(p.layout, 20) as Block["layout"];
  block.layout = LAYOUTS.includes(layout) ? layout : "single";

  const rawUrl = str(p.url, 400);
  if (block.type === "link" || block.type === "video" || block.type === "file") {
    const url = normalizeUrl(rawUrl);
    if (!url) return "请填写有效地址（http/https 开头）";
    block.url = url;
  } else if (block.type === "music" || block.type === "map" || block.type === "qr") {
    block.url = rawUrl ? normalizeUrl(rawUrl) ?? rawUrl : "";
  } else {
    block.url = rawUrl;
  }

  if (block.type === "link" && !block.title) return "链接标题不能为空";
  if (block.type === "group" && !block.title) return "分组标题不能为空";
  if (block.type === "form" && !block.title) return "表单标题不能为空";
  if (block.type === "text" && !block.text) return "正文不能为空";
  if (block.type === "copy" && !block.text) return "要复制的内容不能为空";
  if (block.type === "image" && !block.images.length) return "至少填一张图片地址";
  if (block.type === "qr" && !block.url && !block.text) return "二维码要有内容或链接";
  return null;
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
          profile.cover = str(p.cover, 400);
          profile.tags = Array.isArray(p.tags)
            ? p.tags.map((tag) => str(tag, 12)).filter(Boolean).slice(0, 6)
            : str(p.tags, 80)
                .split(/[,，、]/)
                .map((tag) => tag.trim())
                .filter(Boolean)
                .slice(0, 6);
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

      /** 页面级开关：搜索、品牌、背景音乐、访问密码、弹窗、SEO 关键词。 */
      case "settings.update": {
        const password = str(p.password, 24);
        if (password && (password.length < 4 || password.length > 12)) return fail("访问密码填 4—12 位");
        const popupRaw = (p.popup ?? {}) as Record<string, unknown>;
        const music = str(p.music, 400);
        if (music && !normalizeUrl(music)) return fail("背景音乐要填 http/https 地址");
        await withUser((user) => {
          user.settings = {
            ...user.settings,
            searchable: p.searchable === undefined ? user.settings.searchable : bool(p.searchable),
            showBranding: p.showBranding === undefined ? user.settings.showBranding : bool(p.showBranding),
            music,
            password,
            passwordHint: str(p.passwordHint, 60),
            seoKeywords: str(p.seoKeywords, 120),
            popup: {
              enabled: bool(popupRaw.enabled),
              title: str(popupRaw.title, 40),
              text: str(popupRaw.text, 200),
              image: str(popupRaw.image, 400),
              url: normalizeUrl(str(popupRaw.url, 400)) ?? "",
            },
          };
        });
        return ok();
      }

      case "block.create":
      case "link.create": {
        const requested = str(p.type, 20) || "link";
        if (!isBlockType(requested)) return fail("未知的模块类型");
        const type: BlockType = body.op === "link.create" ? "link" : requested;
        const id = randomId(type === "link" ? "lk" : "b");
        const state = { error: "" };
        await withUser((user) => {
          const order = user.blocks.length ? Math.max(...user.blocks.map((item) => item.order)) + 1 : 0;
          const item = emptyBlock(id, type, order);
          state.error = applyBlock(item, p) ?? "";
          if (!state.error) user.blocks.push(item);
        });
        if (state.error) return fail(state.error);
        return ok({ id });
      }

      case "block.update":
      case "link.update": {
        const id = str(p.id);
        const state = { error: "" };
        await withUser((user) => {
          const item = user.blocks.find((block) => block.id === id);
          if (!item) {
            state.error = "模块不存在";
            return;
          }
          state.error = applyBlock(item, { ...p, url: p.url ?? item.url, title: p.title ?? item.title }) ?? "";
        });
        if (state.error) return fail(state.error);
        return ok();
      }

      case "block.toggle":
      case "link.toggle": {
        const id = str(p.id);
        await withUser((user) => {
          const item = user.blocks.find((block) => block.id === id);
          if (item) item.enabled = !item.enabled;
        });
        return ok();
      }

      case "block.delete":
      case "link.delete": {
        const id = str(p.id);
        await withUser((user) => {
          user.blocks = user.blocks.filter((item) => item.id !== id);
          user.submissions = user.submissions.filter((item) => item.blockId !== id);
          normalizeOrders(user.blocks);
        });
        return ok();
      }

      case "block.move":
      case "link.move": {
        const id = str(p.id);
        const direction = Number(p.direction) >= 0 ? 1 : -1;
        await withUser((user) => moveItem(user.blocks, id, direction));
        return ok();
      }

      case "submission.delete": {
        const id = str(p.id);
        await withUser((user) => {
          user.submissions = user.submissions.filter((item) => item.id !== id);
        });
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
          user.blocks = [];
          user.socials = [];
          user.shorts = [];
          user.submissions = [];
          user.settings = defaultSettings();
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

export type { LinkItem };
