/**
 * 本地视觉验收：用 Edge 无头模式给关键页面截图，方便对着自查清单逐条看。
 * 用法：node scripts/screenshot.mjs [baseUrl] [outDir]
 */
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = process.argv[3] || ".shots";
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

await fs.mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--force-device-scale-factor=2"],
});

const shot = async (page, name, fullPage = false) => {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log("shot:", name);
};

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2 });

  await page.goto(BASE, { waitUntil: "networkidle0", timeout: 60000 });
  await shot(page, "home-375");
  await shot(page, "home-375-full", true);

  // 分享浮层
  await page.click('button[aria-label="分享这个页面"]');
  await new Promise((r) => setTimeout(r, 900));
  await shot(page, "home-375-share");
  await page.keyboard.press("Escape");

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await shot(page, "home-1440");

  // 灰度版，检查层级是否还成立
  await page.evaluate(() => {
    document.documentElement.style.filter = "grayscale(1)";
  });
  await shot(page, "home-1440-gray");
  await page.evaluate(() => {
    document.documentElement.style.filter = "";
  });

  await page.goto(`${BASE}/login`, { waitUntil: "networkidle0" });
  await page.type('input[type="password"]', "link3c");
  await Promise.all([
    page.click('button[type="submit"]'),
    page.waitForFunction(() => location.pathname === "/admin", { timeout: 20000 }),
  ]);

  await page.setViewport({ width: 1440, height: 1080, deviceScaleFactor: 1 });
  for (const [route, name] of [
    ["/admin", "admin-overview"],
    ["/admin/links", "admin-links"],
    ["/admin/shorts", "admin-shorts"],
    ["/admin/appearance", "admin-appearance"],
    ["/admin/profile", "admin-profile"],
    ["/admin/settings", "admin-settings"],
  ]) {
    await page.goto(BASE + route, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 400));
    await shot(page, name, route === "/admin" ? true : true);
  }

  // 后台移动端
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2 });
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle0" });
  await shot(page, "admin-375", true);
} finally {
  await browser.close();
}
