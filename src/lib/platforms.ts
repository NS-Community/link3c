import type { PlatformKey } from "./types";

export const PLATFORM_LABELS: Record<PlatformKey, string> = {
  bilibili: "哔哩哔哩",
  xiaohongshu: "小红书",
  douyin: "抖音",
  wechat: "微信",
  weibo: "微博",
  zhihu: "知乎",
  youtube: "YouTube",
  x: "X",
  github: "GitHub",
  telegram: "Telegram",
  instagram: "Instagram",
  discord: "Discord",
  tiktok: "TikTok",
  rss: "RSS",
  mail: "邮箱",
  site: "网站",
};

export const PLATFORM_KEYS = Object.keys(PLATFORM_LABELS) as PlatformKey[];

export function platformLabel(key: PlatformKey): string {
  return PLATFORM_LABELS[key] ?? "链接";
}

export function isPlatform(value: string): value is PlatformKey {
  return (PLATFORM_KEYS as string[]).includes(value);
}
