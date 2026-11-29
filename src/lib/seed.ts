import { scryptSync } from "node:crypto";
import { defaultSettings, emptyBlock } from "./blocks";
import type { Block, Database, DayStat, Profile, ShortLink, SocialItem, Stats, User } from "./types";

const DAY = 24 * 60 * 60 * 1000;

function dayKey(offset: number): string {
  const d = new Date(Date.now() - offset * DAY);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 示例数据统一用 link3c 作为演示密码，哈希在运行时算，不把明文写进仓库。 */
export function seedPasswordHash(password = "link3c"): string {
  const salt = "link3c-seed-salt";
  return `scrypt$${salt}$${scryptSync(password, salt, 32).toString("hex")}`;
}

function seedDays(scale: number): Record<string, DayStat> {
  const views = [312, 401, 388, 512, 604, 488, 553, 690, 742, 611, 598, 720, 803, 688, 651, 704, 812, 768, 690, 733, 845, 902, 878, 766, 714, 802, 918, 864, 793, 851];
  const rate = [0.34, 0.31, 0.36, 0.29, 0.33, 0.35, 0.3, 0.28, 0.32, 0.36, 0.31, 0.27, 0.3, 0.34, 0.33, 0.29, 0.31, 0.35, 0.32, 0.28, 0.3, 0.33, 0.36, 0.31, 0.29, 0.34, 0.32, 0.3, 0.35, 0.31];
  const days: Record<string, DayStat> = {};
  for (let i = 0; i < 30; i += 1) {
    const v = Math.round(views[i] * scale);
    days[dayKey(29 - i)] = { views: v, clicks: Math.round(v * rate[i]) };
  }
  return days;
}

function baseProfile(partial: Partial<Profile> & { name: string }): Profile {
  return {
    name: partial.name,
    role: partial.role ?? "",
    bio: partial.bio ?? "",
    location: partial.location ?? "",
    avatar: partial.avatar ?? "",
    cover: partial.cover ?? "",
    tags: partial.tags ?? [],
    shareText: partial.shareText ?? `${partial.name}的链接页`,
    footer: partial.footer ?? "link3c · 自助链接页",
    seoTitle: partial.seoTitle ?? partial.name,
    seoDescription: partial.seoDescription ?? partial.bio ?? "",
    theme: partial.theme ?? { accent: "moss", tone: "paper", radius: 10 },
  };
}

function stats(scale: number, referrers: Record<string, number>): Stats {
  return {
    days: seedDays(scale),
    referrers,
    devices: { 移动端: Math.round(7120 * scale), 桌面端: Math.round(2964 * scale), 平板: Math.round(587 * scale) },
  };
}

/** 造模块的短手：一个函数覆盖全部类型，字段留空由渲染端忽略。 */
function block(
  id: string,
  type: Block["type"],
  order: number,
  data: Partial<Block> = {},
): Block {
  return {
    ...emptyBlock(id, type, order),
    ...data,
  };
}

function link(
  id: string,
  title: string,
  url: string,
  platform: Block["platform"],
  order: number,
  clicks: number,
  extra: Partial<Block> = {},
): Block {
  return block(id, "link", order, { title, url, platform, clicks, ...extra });
}

export function makeSeed(): Database {
  const now = new Date().toISOString();
  const passwordHash = seedPasswordHash();

  const jiangye: User = {
    id: "u_jiangye",
    slug: "jiangye",
    passwordHash,
    createdAt: new Date(Date.now() - 210 * DAY).toISOString(),
    profile: baseProfile({
      name: "江野",
      role: "视频剪辑 / 独立开发",
      bio: "做 Minecraft 长视频和一些前端小工具。周更，偶尔开播。",
      location: "河北 · 邢台",
      avatar: "/avatar.jpg",
      cover: "/cover-desk.jpg",
      tags: ["剪辑", "Minecraft", "接稿"],
      shareText: "江野的链接页：视频、作品集和合作方式都在这里。",
      seoTitle: "江野 · 视频剪辑 / 独立开发",
      seoDescription: "Minecraft 长视频、剪辑作品集、素材下载与合作联系方式。",
      theme: { accent: "moss", tone: "grid", radius: 10 },
    }),
    blocks: [
      block("b_jy_group_video", "group", 0, { title: "视频" }),
      block("b_jy_video", "video", 1, {
        title: "最新视频：1.20 渲染距离实测",
        hint: "B 站 · 12 分钟",
        url: "https://www.bilibili.com/video/BV1GJ411x7h7",
        images: ["/cover-video.jpg"],
        clicks: 1842,
        featured: true,
      }),
      block("b_jy_text", "text", 3, {
        text: "一个人做一期要十六天：脚本三天，录制两天，剩下的都在剪。所以更新慢，但没有水视频。",
      }),
      link("lk_works", "作品集：2024—2026 剪辑合集", "https://jiangye.work/works", "site", 4, 964, { hint: "共 24 支短片" }),
      block("b_jy_group_pack", "group", 5, { title: "素材与资料" }),
      block("b_jy_copy", "copy", 6, {
        title: "网盘提取码",
        text: "jy3c",
        hint: "点右边的按钮复制，粘贴到网盘页面",
        clicks: 316,
      }),
      block("b_jy_file", "file", 7, {
        title: "剪辑预设与 LUT 清单",
        hint: "PDF · 12 页",
        url: "https://jiangye.work/pack.pdf",
        clicks: 204,
      }),
      link("lk_pack", "素材与预设下载", "https://jiangye.work/pack", "site", 8, 528, { hint: "转场 / 字幕 / LUT" }),
      block("b_jy_group_contact", "group", 9, { title: "联系" }),
      block("b_jy_form", "form", 10, {
        title: "合作咨询",
        text: "留个称呼和联系方式，说清楚要做什么。工作日 19:00 后回。",
        hint: "收到后会回一封邮件。",
      }),
      block("b_jy_qr", "qr", 11, {
        title: "公众号：江野的工作台",
        text: "扫码关注，每周三更新制作笔记。",
        url: "https://mp.weixin.qq.com/s/jiangye-workbench",
      }),
      block("b_jy_map", "map", 13, {
        title: "工作室",
        text: "邢台 · 桥东区 · 预约后给门牌号",
        hint: "线下只接预约",
      }),
      block("b_jy_divider", "divider", 14),
      link("lk_book", "预约咨询（剪辑 / 账号诊断）", "https://cal.com/jiangye/30min", "site", 15, 301, { hint: "工作日 19:00 后" }),
      link("lk_mail", "合作邮箱", "mailto:hi@jiangye.work", "mail", 16, 187, { hint: "商务与授权请走邮件" }),
      link("lk_live", "直播回放（存档）", "https://space.bilibili.com/jiangye/live", "bilibili", 17, 44, { hint: "暂停更新", enabled: false }),
    ],
    socials: [
      { id: "so_bili", platform: "bilibili", url: "https://space.bilibili.com/jiangye", enabled: true, order: 0 },
      { id: "so_xhs", platform: "xiaohongshu", url: "https://www.xiaohongshu.com/user/profile/jiangye", enabled: true, order: 1 },
      { id: "so_gh", platform: "github", url: "https://github.com/jiangye", enabled: true, order: 2 },
      { id: "so_yt", platform: "youtube", url: "https://www.youtube.com/@jiangye", enabled: true, order: 3 },
      { id: "so_x", platform: "x", url: "https://x.com/jiangye", enabled: true, order: 4 },
      { id: "so_tg", platform: "telegram", url: "https://t.me/jiangye", enabled: true, order: 5 },
    ],
    shorts: [
      { id: "sh_ma", code: "ma", target: "https://mp.weixin.qq.com/s/jiangye-workbench", note: "公众号入口", enabled: true, clicks: 236, createdAt: now },
      { id: "sh_work", code: "work", target: "https://jiangye.work/works", note: "作品集，投简历用", enabled: true, clicks: 148, createdAt: now },
    ],
    submissions: [
      {
        id: "sb_jy_1",
        blockId: "b_jy_form",
        blockTitle: "合作咨询",
        name: "陈默",
        contact: "chenmo@example.com",
        message: "想约一支 3 分钟的独立游戏宣传片，8 月上线，预算 1.2 万左右。",
        createdAt: new Date(Date.now() - 2 * DAY).toISOString(),
      },
      {
        id: "sb_jy_2",
        blockId: "b_jy_form",
        blockTitle: "合作咨询",
        name: "小柯",
        contact: "微信 ke_2026",
        message: "想问下渲染那期的工程文件能不能买。",
        createdAt: new Date(Date.now() - 6 * DAY).toISOString(),
      },
    ],
    settings: {
      ...defaultSettings(),
      seoKeywords: "Minecraft, 剪辑, 作品集, 邢台",
    },
    stats: stats(1, { 直接访问: 4126, 哔哩哔哩: 3280, 微信: 1744, 小红书: 892, GitHub: 431 }),
  };

  const ache: User = {
    id: "u_ache",
    slug: "ache",
    passwordHash,
    createdAt: new Date(Date.now() - 46 * DAY).toISOString(),
    profile: baseProfile({
      name: "阿澈",
      role: "插画 / 接稿",
      bio: "画场景和机械设定。接商稿，档期看下个月。",
      location: "成都",
      avatar: "/ache.jpg",
      cover: "/cover-draw.jpg",
      tags: ["插画", "场景", "机械设定"],
      shareText: "阿澈的接稿页：约稿说明、作品集和排期。",
      theme: { accent: "ink", tone: "clay", radius: 10 },
    }),
    blocks: [
      block("b_ac_text", "text", 0, {
        text: "接商稿：场景、机械设定、书籍封面。不做人物立绘，不改别人的图。",
      }),
      link("lk_ache_book", "约稿说明与报价", "https://ache.art/commission", "site", 1, 412, { hint: "先看这篇再私信", featured: true }),
      block("b_ac_group", "group", 2, { title: "排期" }),
      block("b_ac_copy", "copy", 3, {
        title: "本月档期",
        text: "8 月剩 2 个位，9 月可排 3 个",
        hint: "复制给约稿的人看",
      }),
      link("lk_ache_works", "作品集 2026", "https://ache.art/gallery", "site", 4, 288, { hint: "场景 / 机械 / 封面" }),
      block("b_ac_form", "form", 5, {
        title: "约稿登记",
        text: "写清楚用途、尺寸和交稿时间，三天内回复。",
        hint: "报价按用途算，学生社团另有价。",
      }),
      link("lk_ache_weibo", "微博：更新最快的地方", "https://weibo.com/ache", "weibo", 6, 176, { hint: "每天一张草稿" }),
      block("b_ac_map", "map", 7, { title: "寄样书到这里", text: "成都市武侯区 · 快递柜 3 号", hint: "先私信再寄" }),
    ],
    socials: [
      { id: "so_ache_wb", platform: "weibo", url: "https://weibo.com/ache", enabled: true, order: 0 },
      { id: "so_ache_xhs", platform: "xiaohongshu", url: "https://www.xiaohongshu.com/user/profile/ache", enabled: true, order: 1 },
      { id: "so_ache_bili", platform: "bilibili", url: "https://space.bilibili.com/ache", enabled: true, order: 2 },
    ],
    shorts: [{ id: "sh_ache_oc", code: "oc", target: "https://ache.art/commission", note: "私信自动回复用", enabled: true, clicks: 61, createdAt: now }],
    submissions: [
      {
        id: "sb_ac_1",
        blockId: "b_ac_form",
        blockTitle: "约稿登记",
        name: "阿岚",
        contact: "alan@example.com",
        message: "独立杂志封面，A4，9 月中要，预算 4000。",
        createdAt: new Date(Date.now() - 9 * DAY).toISOString(),
      },
    ],
    settings: defaultSettings(),
    stats: stats(0.32, { 直接访问: 812, 微博: 604, 小红书: 388, 哔哩哔哩: 120 }),
  };

  const xiaoman: User = {
    id: "u_xiaoman",
    slug: "xiaoman",
    passwordHash,
    createdAt: new Date(Date.now() - 18 * DAY).toISOString(),
    profile: baseProfile({
      name: "小满",
      role: "高二 / 胶片摄影",
      bio: "拍胶片，也拍学校走廊。周末在体育馆后面等人。",
      location: "河北 · 邢台",
      avatar: "/xiaoman.jpg",
      cover: "/photo-roof.jpg",
      tags: ["胶片", "高二", "邢台"],
      shareText: "小满的照片都在这个链接里。",
      theme: { accent: "brick", tone: "warm", radius: 8 },
    }),
    blocks: [
      block("b_xm_carousel", "image", 0, {
        title: "这学期拍的",
        text: "Kodak Gold 200，傍晚的走廊光线最好。",
        images: ["/photo-hall.jpg", "/photo-roof.jpg"],
        layout: "carousel",
        clicks: 88,
      }),
      block("b_xm_text", "text", 1, {
        text: "相机是爸爸留下的 Canon AE-1，测光坏了，靠手机测。一卷 36 张，拍完要等两周。",
      }),
      link("lk_xm_album", "这学期的相册", "https://xiaoman.film/album", "site", 2, 96, { hint: "用 135 彩负拍的", featured: true }),
      block("b_xm_copy", "copy", 3, { title: "冲扫店地址", text: "邢台 · 中兴大街 88 号 · 二楼", hint: "老板周六不在" }),
      link("lk_xm_shop", "冲扫店推荐（本地）", "https://xiaoman.film/lab", "site", 4, 41, { hint: "便宜但慢" }),
      block("b_xm_qr", "qr", 5, {
        title: "摄影群",
        text: "每周日早上在达活泉公园拍，群里说时间。",
      }),
      link("lk_xm_mail", "找我拍照", "mailto:hi@xiaoman.film", "mail", 6, 18, { hint: "周末有空" }),
    ],
    socials: [
      { id: "so_xm_xhs", platform: "xiaohongshu", url: "https://www.xiaohongshu.com/user/profile/xiaoman", enabled: true, order: 0 },
      { id: "so_xm_mail", platform: "mail", url: "mailto:hi@xiaoman.film", enabled: true, order: 1 },
    ],
    shorts: [{ id: "sh_xm_pic", code: "pic", target: "https://xiaoman.film/album", note: "贴在课本后面的", enabled: true, clicks: 22, createdAt: now }],
    submissions: [],
    settings: defaultSettings(),
    stats: stats(0.09, { 直接访问: 208, 小红书: 164, 微信: 72 }),
  };

  const laozhou: User = {
    id: "u_laozhou",
    slug: "laozhou",
    passwordHash,
    createdAt: new Date(Date.now() - 130 * DAY).toISOString(),
    profile: baseProfile({
      name: "老周",
      role: "剪辑师 / 线下课",
      bio: "剪片子十年，带过三十个徒弟。工作日回消息。",
      location: "北京",
      avatar: "/laozhou.jpg",
      cover: "/cover-class.jpg",
      tags: ["剪辑课", "北京", "小班"],
      shareText: "老周的课表和作品，都在这一个链接里。",
      theme: { accent: "graphite", tone: "inkblue", radius: 10 },
    }),
    blocks: [
      block("b_lz_group", "group", 0, { title: "课程" }),
      link("lk_lz_course", "第十一期剪辑课（报名）", "https://laozhou.studio/course", "site", 1, 1204, { hint: "小班，还剩 4 个名额", featured: true }),
      block("b_lz_file", "file", 2, {
        title: "课程大纲与作业清单",
        hint: "PDF · 6 页",
        url: "https://laozhou.studio/syllabus.pdf",
        clicks: 328,
      }),
      block("b_lz_text", "text", 3, {
        text: "六周，每周一次线下，两次一对一。作业必须交，不交不给结课证明。",
      }),
      block("b_lz_form", "form", 4, {
        title: "报名咨询",
        text: "写一下现在用什么软件、剪过什么，方便判断适不适合。",
        hint: "名额满了会排到下一期。",
      }),
      block("b_lz_group2", "group", 5, { title: "作品" }),
      link("lk_lz_works", "广告片与纪录片作品", "https://laozhou.studio/reel", "site", 6, 742, { hint: "2023—2026" }),
      link("lk_lz_book", "一对一咨询", "https://laozhou.studio/call", "site", 7, 396, { hint: "每小时，先看作品" }),
      link("lk_lz_zhihu", "知乎：剪辑问答", "https://www.zhihu.com/people/laozhou", "zhihu", 8, 231, { hint: "问题都能搜到" }),
    ],
    socials: [
      { id: "so_lz_zh", platform: "zhihu", url: "https://www.zhihu.com/people/laozhou", enabled: true, order: 0 },
      { id: "so_lz_bili", platform: "bilibili", url: "https://space.bilibili.com/laozhou", enabled: true, order: 1 },
      { id: "so_lz_web", platform: "site", url: "https://laozhou.studio", enabled: true, order: 2 },
    ],
    shorts: [{ id: "sh_lz_c", code: "course", target: "https://laozhou.studio/course", note: "直播时反复念的", enabled: true, clicks: 402, createdAt: now }],
    submissions: [
      {
        id: "sb_lz_1",
        blockId: "b_lz_form",
        blockTitle: "报名咨询",
        name: "许一",
        contact: "xu_yi@example.com",
        message: "剪过两年婚礼，想转广告，Premiere 熟，达芬奇刚学。",
        createdAt: new Date(Date.now() - 4 * DAY).toISOString(),
      },
      {
        id: "sb_lz_2",
        blockId: "b_lz_form",
        blockTitle: "报名咨询",
        name: "王瑞",
        contact: "电话 139****2210",
        message: "零基础，能跟得上吗？",
        createdAt: new Date(Date.now() - 11 * DAY).toISOString(),
      },
    ],
    settings: { ...defaultSettings(), searchable: false },
    stats: stats(0.55, { 直接访问: 2140, 哔哩哔哩: 1690, 微信: 803, Google: 212 }),
  };

  return { version: 3, users: [jiangye, ache, xiaoman, laozhou], updatedAt: now };
}

export function emptyUser(id: string, slug: string, passwordHash: string, name?: string): User {
  return {
    id,
    slug,
    passwordHash,
    createdAt: new Date().toISOString(),
    profile: baseProfile({ name: name?.trim() || slug }),
    blocks: [],
    socials: [],
    shorts: [],
    submissions: [],
    settings: defaultSettings(),
    stats: { days: {}, referrers: {}, devices: {} },
  };
}

export type { ShortLink, SocialItem };
