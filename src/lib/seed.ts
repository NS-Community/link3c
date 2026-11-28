import type { Database, DayStat } from "./types";

const DAY = 24 * 60 * 60 * 1000;

function dayKey(offset: number): string {
  const d = new Date(Date.now() - offset * DAY);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** 用固定序列生成近 30 天的示例访问数据，保证每次种子结果一致。 */
function seedDays(): Record<string, DayStat> {
  const views = [312, 401, 388, 512, 604, 488, 553, 690, 742, 611, 598, 720, 803, 688, 651, 704, 812, 768, 690, 733, 845, 902, 878, 766, 714, 802, 918, 864, 793, 851];
  const clickRate = [0.34, 0.31, 0.36, 0.29, 0.33, 0.35, 0.3, 0.28, 0.32, 0.36, 0.31, 0.27, 0.3, 0.34, 0.33, 0.29, 0.31, 0.35, 0.32, 0.28, 0.3, 0.33, 0.36, 0.31, 0.29, 0.34, 0.32, 0.3, 0.35, 0.31];
  const days: Record<string, DayStat> = {};
  for (let i = 0; i < 30; i += 1) {
    const v = views[i];
    days[dayKey(29 - i)] = { views: v, clicks: Math.round(v * clickRate[i]) };
  }
  return days;
}

export function makeSeed(): Database {
  const now = new Date().toISOString();
  return {
    version: 1,
    profile: {
      slug: "jiangye",
      name: "江野",
      role: "视频剪辑 / 独立开发",
      bio: "做 Minecraft 长视频和一些前端小工具。周更，偶尔开播。",
      location: "河北 · 邢台",
      avatar: "/avatar.jpg",
      shareText: "江野的链接页：视频、作品集和合作方式都在这里。",
      footer: "link3c · 自助链接页",
      seoTitle: "江野 · 视频剪辑 / 独立开发",
      seoDescription: "Minecraft 长视频、剪辑作品集、素材下载与合作联系方式。",
      theme: { accent: "moss", tone: "paper", radius: 10 },
    },
    links: [
      {
        id: "lk_video",
        title: "最新视频：1.20 渲染距离实测",
        hint: "B 站 · 12 分钟",
        url: "https://www.bilibili.com/video/BV1GJ411x7h7",
        platform: "bilibili",
        enabled: true,
        featured: true,
        order: 0,
        clicks: 1842,
        createdAt: now,
      },
      {
        id: "lk_works",
        title: "作品集：2024—2026 剪辑合集",
        hint: "共 24 支短片",
        url: "https://jiangye.work/works",
        platform: "site",
        enabled: true,
        featured: false,
        order: 1,
        clicks: 964,
        createdAt: now,
      },
      {
        id: "lk_wechat",
        title: "公众号：江野的工作台",
        hint: "每周三更新",
        url: "https://mp.weixin.qq.com/s/jiangye-workbench",
        platform: "wechat",
        enabled: true,
        featured: false,
        order: 2,
        clicks: 712,
        createdAt: now,
      },
      {
        id: "lk_pack",
        title: "素材与预设下载",
        hint: "转场 / 字幕 / LUT",
        url: "https://jiangye.work/pack",
        platform: "site",
        enabled: true,
        featured: false,
        order: 3,
        clicks: 528,
        createdAt: now,
      },
      {
        id: "lk_book",
        title: "预约咨询（剪辑 / 账号诊断）",
        hint: "30 分钟，工作日 19:00 后",
        url: "https://cal.com/jiangye/30min",
        platform: "site",
        enabled: true,
        featured: false,
        order: 4,
        clicks: 301,
        createdAt: now,
      },
      {
        id: "lk_mail",
        title: "合作邮箱",
        hint: "商务与授权请走邮件",
        url: "mailto:hi@jiangye.work",
        platform: "mail",
        enabled: true,
        featured: false,
        order: 5,
        clicks: 187,
        createdAt: now,
      },
      {
        id: "lk_live",
        title: "直播回放（存档）",
        hint: "暂停更新",
        url: "https://space.bilibili.com/jiangye/live",
        platform: "bilibili",
        enabled: false,
        featured: false,
        order: 6,
        clicks: 44,
        createdAt: now,
      },
    ],
    socials: [
      { id: "so_bili", platform: "bilibili", url: "https://space.bilibili.com/jiangye", enabled: true, order: 0 },
      { id: "so_xhs", platform: "xiaohongshu", url: "https://www.xiaohongshu.com/user/profile/jiangye", enabled: true, order: 1 },
      { id: "so_gh", platform: "github", url: "https://github.com/jiangye", enabled: true, order: 2 },
      { id: "so_yt", platform: "youtube", url: "https://www.youtube.com/@jiangye", enabled: true, order: 3 },
      { id: "so_x", platform: "x", url: "https://x.com/jiangye", enabled: true, order: 4 },
      { id: "so_tg", platform: "telegram", url: "https://t.me/jiangye", enabled: true, order: 5 },
      { id: "so_mail", platform: "mail", url: "mailto:hi@jiangye.work", enabled: false, order: 6 },
    ],
    shorts: [
      { id: "sh_ma", code: "ma", target: "https://mp.weixin.qq.com/s/jiangye-workbench", note: "公众号入口", enabled: true, clicks: 236, createdAt: now },
      { id: "sh_work", code: "work", target: "https://jiangye.work/works", note: "作品集（投简历用）", enabled: true, clicks: 148, createdAt: now },
      { id: "sh_pack", code: "pack", target: "https://jiangye.work/pack", note: "素材包 · 视频简介里放", enabled: true, clicks: 97, createdAt: now },
    ],
    stats: {
      days: seedDays(),
      referrers: {
        "直接访问": 4126,
        "哔哩哔哩": 3280,
        "微信": 1744,
        "小红书": 892,
        "GitHub": 431,
        "Google": 208,
      },
      devices: {
        "移动端": 7120,
        "桌面端": 2964,
        "平板": 587,
      },
    },
    updatedAt: now,
  };
}
