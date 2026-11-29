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

export type ToneKey =
  | "paper"
  | "warm"
  | "cool"
  | "dark"
  | "grid"
  | "dot"
  | "linen"
  | "sage"
  | "clay"
  | "inkblue";

export type Theme = {
  accent: AccentKey;
  tone: ToneKey;
  radius: number;
};

export type Profile = {
  name: string;
  role: string;
  bio: string;
  location: string;
  avatar: string;
  cover: string;
  tags: string[];
  shareText: string;
  footer: string;
  seoTitle: string;
  seoDescription: string;
  theme: Theme;
};

/** 页面上的一个模块。链接只是其中最常用的一种。 */
export type BlockType =
  | "link"
  | "text"
  | "group"
  | "divider"
  | "copy"
  | "image"
  | "video"
  | "music"
  | "file"
  | "map"
  | "qr"
  | "form";

export type Block = {
  id: string;
  type: BlockType;
  title: string;
  /** 副标题、说明文字、复制内容、表单提示，按类型取用。 */
  text: string;
  hint: string;
  url: string;
  platform: PlatformKey;
  enabled: boolean;
  featured: boolean;
  order: number;
  clicks: number;
  createdAt: string;
  /** image 模块的多张图，最多 9 张。 */
  images: string[];
  /** image 布局；video 的来源；music 的播放方式。 */
  layout: "single" | "wide" | "carousel" | "grid";
  provider: string;
};

/** 兼容旧代码里的 LinkItem 名字，实际就是 link 类型的模块。 */
export type LinkItem = Block;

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

/** 表单模块收到的一条留言。 */
export type Submission = {
  id: string;
  blockId: string;
  blockTitle: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
};

/** 打开页面时弹一次的浮层，用来放二维码或公告。 */
export type Popup = {
  enabled: boolean;
  title: string;
  text: string;
  image: string;
  url: string;
};

export type PageSettings = {
  /** 是否出现在首页目录和站内搜索。 */
  searchable: boolean;
  /** 是否显示底部 "link3c · 自助链接页"。 */
  showBranding: boolean;
  /** 背景音乐地址，留空即关闭。 */
  music: string;
  /** 访问密码，留空即公开。 */
  password: string;
  passwordHint: string;
  seoKeywords: string;
  popup: Popup;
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

/** 一个注册用户 = 一个公开主页，地址是 /slug。 */
export type User = {
  id: string;
  slug: string;
  passwordHash: string;
  createdAt: string;
  profile: Profile;
  blocks: Block[];
  socials: SocialItem[];
  shorts: ShortLink[];
  submissions: Submission[];
  settings: PageSettings;
  stats: Stats;
};

export type Database = {
  version: number;
  users: User[];
  updatedAt: string;
};
