import type { Block, BlockType, PageSettings, PlatformKey } from "./types";

export const BLOCK_TYPES: { type: BlockType; label: string; desc: string }[] = [
  { type: "link", label: "链接", desc: "一个按钮，点开跳到任意网址" },
  { type: "group", label: "分组", desc: "一行小标题，把下面的内容归在一起" },
  { type: "text", label: "文本", desc: "一段说明文字，可换行" },
  { type: "image", label: "图片", desc: "单图、横幅、轮播或九宫格" },
  { type: "video", label: "视频", desc: "B 站 / YouTube / 直链，页内播放" },
  { type: "music", label: "音乐", desc: "一条音频，带播放器" },
  { type: "copy", label: "复制", desc: "提取码、WiFi 密码这类要复制的内容" },
  { type: "file", label: "文件", desc: "PDF、简历、素材包，点开即看" },
  { type: "form", label: "表单", desc: "收集称呼、联系方式和留言" },
  { type: "map", label: "地址", desc: "写一个地点，给出地图入口" },
  { type: "qr", label: "二维码", desc: "公众号、群、小程序，可扫码" },
  { type: "divider", label: "分隔线", desc: "一条横线，断开两组内容" },
];

export const BLOCK_LABEL: Record<BlockType, string> = BLOCK_TYPES.reduce(
  (acc, item) => {
    acc[item.type] = item.label;
    return acc;
  },
  {} as Record<BlockType, string>,
);

export function defaultSettings(): PageSettings {
  return {
    searchable: true,
    showBranding: true,
    music: "",
    password: "",
    passwordHint: "",
    seoKeywords: "",
    popup: { enabled: false, title: "", text: "", image: "", url: "" },
  };
}

export function emptyBlock(id: string, type: BlockType, order: number): Block {
  return {
    id,
    type,
    title: "",
    text: "",
    hint: "",
    url: "",
    platform: "site",
    enabled: true,
    featured: false,
    order,
    clicks: 0,
    createdAt: new Date().toISOString(),
    images: [],
    layout: type === "image" ? "single" : "single",
    provider: "",
  };
}

const AUDIO_RE = /\.(mp3|m4a|wav|oga|ogg|aac)(\?.*)?$/i;

/** 从 B 站 / YouTube 地址里认出可以嵌入的视频。 */
export function videoEmbed(url: string): { kind: "iframe" | "video" | "link"; src: string } {
  if (!url) return { kind: "link", src: "" };
  const bilibili = url.match(/bilibili\.com\/video\/(BV[a-zA-Z0-9]+)/i);
  if (bilibili) {
    return { kind: "iframe", src: `https://player.bilibili.com/player.html?bvid=${bilibili[1]}&high_quality=1` };
  }
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i);
  if (yt) return { kind: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  if (/\/(?:video|movie)\.mp4|\.mp4(\?.*)?$/i.test(url)) return { kind: "video", src: url };
  return { kind: "link", src: url };
}

export function audioSource(url: string): string | null {
  return AUDIO_RE.test(url) ? url : null;
}

/** 高德网页版搜索，不需要 key。 */
export function mapHref(address: string, url: string): string {
  if (url) return url;
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(address)}`;
}

export function isBlockType(value: string): value is BlockType {
  return BLOCK_TYPES.some((item) => item.type === value);
}

export function normalizeBlock(block: Partial<Block> & { id: string }, index: number): Block {
  const type = (block.type && isBlockType(block.type) ? block.type : "link") as BlockType;
  return {
    id: block.id,
    type,
    title: block.title ?? "",
    text: block.text ?? "",
    hint: block.hint ?? "",
    url: block.url ?? "",
    platform: (block.platform ?? "site") as PlatformKey,
    enabled: block.enabled ?? true,
    featured: block.featured ?? false,
    order: typeof block.order === "number" ? block.order : index,
    clicks: block.clicks ?? 0,
    createdAt: block.createdAt ?? new Date().toISOString(),
    images: Array.isArray(block.images) ? block.images.slice(0, 9) : [],
    layout: block.layout === "wide" || block.layout === "carousel" || block.layout === "grid" ? block.layout : "single",
    provider: block.provider ?? "",
  };
}

export const LAYOUT_LABEL: Record<Block["layout"], string> = {
  single: "单张",
  wide: "横幅",
  carousel: "横向轮播",
  grid: "网格",
};
