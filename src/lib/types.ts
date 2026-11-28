export type PlatformKey =
  | "bilibili"
  | "xiaohongshu"
  | "douyin"
  | "wechat"
  | "weibo"
  | "zhihu"
  | "youtube"
  | "x"
  | "github"
  | "telegram"
  | "instagram"
  | "discord"
  | "tiktok"
  | "mail"
  | "site"
  | "rss";

export type AccentKey = "moss" | "ink" | "ochre" | "graphite" | "brick";

export type ToneKey = "paper" | "warm" | "cool" | "dark";

export type Theme = {
  accent: AccentKey;
  tone: ToneKey;
  radius: number;
};

export type Profile = {
  slug: string;
  name: string;
  role: string;
  bio: string;
  location: string;
  avatar: string;
  shareText: string;
  footer: string;
  seoTitle: string;
  seoDescription: string;
  theme: Theme;
};

export type LinkItem = {
  id: string;
  title: string;
  hint: string;
  url: string;
  platform: PlatformKey;
  enabled: boolean;
  featured: boolean;
  order: number;
  clicks: number;
  createdAt: string;
};

export type SocialItem = {
  id: string;
  platform: PlatformKey;
  url: string;
  enabled: boolean;
  order: number;
};

export type ShortLink = {
  id: string;
  code: string;
  target: string;
  note: string;
  enabled: boolean;
  clicks: number;
  createdAt: string;
};

export type DayStat = {
  views: number;
  clicks: number;
};

export type Stats = {
  days: Record<string, DayStat>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
};

export type Database = {
  version: number;
  profile: Profile;
  links: LinkItem[];
  socials: SocialItem[];
  shorts: ShortLink[];
  stats: Stats;
  updatedAt: string;
};
