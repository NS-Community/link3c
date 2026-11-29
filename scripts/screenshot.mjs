/**
 * 本地视觉验收：用 Edge 无头模式给关键页面截图，方便对着自查清单逐条看。
 * 用法：node scripts/screenshot.mjs [baseUrl] [outDir]
 */
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = process.argv[2] || "http://localhost:3200";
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

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2 });

  // 产品首页
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(500);
  await shot(page, "home-375");
  await shot(page, "home-375-full", true);

  // 个人主页
  await page.goto(`${BASE}/jiangye`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(600);
  await shot(page, "profile-375");
  await shot(page, "profile-375-full", true);

  // 分享浮层
  await page.click('button[aria-label="分享这个页面"]');
  await wait(900);
  await shot(page, "profile-375-share");
  await page.keyboard.press("Escape");

  // 注册页
  await page.goto(`${BASE}/register`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(400);
  await shot(page, "register-375");

  // 登录页
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(400);
  await shot(page, "login-375");

  // 404
  await page.goto(`${BASE}/nobody-here`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(300);
  await shot(page, "notfound-375");

  // 桌面：首页 + 个人页 + 灰度
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(400);
  await shot(page, "home-1440");

  await page.goto(`${BASE}/jiangye`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(600);
  await shot(page, "profile-1440");
  await page.evaluate(() => {
    document.documentElement.style.filter = "grayscale(1)";
  });
  await wait(200);
  await shot(page, "profile-1440-gray");
  await page.evaluate(() => {
    document.documentElement.style.filter = "";
  });

  // 登录进后台：直接打接口，避免表单提交后偶发不跳转
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(300);
  const login = await page.evaluate(async () => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", slug: "jiangye", password: "link3c" }),
    });
    return { status: res.status, body: await res.text() };
  });
  if (login.status !== 200) throw new Error(`登录失败 ${login.status} ${login.body}`);
  await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(400);

  await page.setViewport({ width: 1440, height: 1080, deviceScaleFactor: 1 });
  for (const [route, name] of [
    ["/dashboard", "dashboard-overview"],
    ["/dashboard/content", "dashboard-content"],
    ["/dashboard/inbox", "dashboard-inbox"],
    ["/dashboard/analytics", "dashboard-analytics"],
    ["/dashboard/socials", "dashboard-socials"],
    ["/dashboard/shorts", "dashboard-shorts"],
    ["/dashboard/appearance", "dashboard-appearance"],
    ["/dashboard/profile", "dashboard-profile"],
    ["/dashboard/settings", "dashboard-settings"],
  ]) {
    await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
    await wait(400);
    await shot(page, name, true);
  }

  // 后台移动端
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 2 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(400);
  await shot(page, "dashboard-375", true);
} finally {
  await browser.close();
}

