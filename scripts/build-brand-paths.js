/**
 * 从 simple-icons 抽出品牌轮廓路径，内联成 src/lib/brand-paths.ts。
 * 客户端只需要 SVG path 字符串，不必把整个图标库打进 bundle。
 * 用法：node scripts/build-brand-paths.js
 */
const fs = require("node:fs");
const si = require("simple-icons");

const map = {
  bilibili: "siBilibili",
  xiaohongshu: "siXiaohongshu",
  wechat: "siWechat",
  weibo: "siSinaweibo",
  zhihu: "siZhihu",
  youtube: "siYoutube",
  x: "siX",
  github: "siGithub",
  telegram: "siTelegram",
  instagram: "siInstagram",
  discord: "siDiscord",
  tiktok: "siTiktok",
  rss: "siRss",
};

let out =
  "// 品牌轮廓路径来自 simple-icons（CC0 1.0），构建期内联，避免运行时依赖。\n" +
  "// 重新生成：node scripts/build-brand-paths.js\n" +
  "export const BRAND_PATHS: Record<string, string> = {\n";

for (const [key, name] of Object.entries(map)) {
  const icon = si[name];
  if (!icon) {
    console.warn("missing icon:", name);
    continue;
  }
  out += `  ${key}: "${icon.path}",\n`;
}

out += "};\n";
fs.writeFileSync("src/lib/brand-paths.ts", out);
console.log("brand paths written:", Object.keys(map).length);
