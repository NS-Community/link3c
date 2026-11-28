# link3c

个人链接聚合页的完整实现：一个 375px 下能看的主页 + 一套能真的用的后台。

不是营销落地页。对外只有一个东西——你的个人主页；后台负责把它维护好。

| 移动端主页 | 分享浮层 | 后台概览 |
| --- | --- | --- |
| ![移动端主页](docs/preview-mobile.png) | ![分享浮层](docs/preview-share.png) | ![后台概览](docs/preview-admin.png) |


## 功能

**公开主页**

- 头像、昵称、一句简介、所在地、社交图标行、全宽链接按钮、低调页脚
- 重点链接带极浅的强调色描边，其余全是白底 1px 边框
- 分享浮层：二维码、复制链接、调用系统分享
- 移动优先，触控目标 ≥ 44px，链接可键盘聚焦，`prefers-reduced-motion` 下不播动效
- 四种底色（灰白 / 暖白 / 冷灰 / 深色）× 五种低饱和强调色 × 三档圆角

**后台**

- 概览：今日 / 7 天 / 30 天浏览与点击、近 14 天柱状图、链接点击排行、来源与设备分布
- 链接：增删改、启停、上下移、重点展示、平台图标
- 社交图标：增删改、启停、排序
- 短链：`/s/短码` 固定地址，后台换目标页面不用换二维码
- 外观：强调色 / 底色 / 圆角，右侧 375px 实时预览（iframe，不落库）
- 资料：昵称、身份、简介、地址、SEO 标题与描述
- 设置：主页二维码下载 SVG、JSON/CSV 导出、存储模式说明、恢复示例数据

## 本地跑起来

```bash
npm install
npm run dev          # http://localhost:3000
```

后台地址 `/admin`，默认密码 `link3c`。想改密码就复制 `.env.example` 为 `.env.local`：

```bash
ADMIN_PASSWORD=your-password
AUTH_SECRET=一串够长的随机字符串
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

数据默认写在 `.data/store.json`（已在 `.gitignore` 里），删掉就回到示例数据。

## 部署到 Vercel

1. 把仓库连到 Vercel，Framework 选 Next.js，其它默认。
2. 环境变量填 `ADMIN_PASSWORD`、`AUTH_SECRET`、`NEXT_PUBLIC_SITE_URL`（也就是你的域名，二维码和短链都用它）。
3. 想要线上修改长期保留，再挂一个 Upstash Redis（Vercel 市场里一键装），把 `KV_REST_API_URL` 和 `KV_REST_API_TOKEN` 填进去。

Vercel 的 Serverless 文件系统是只读的，所以没配 KV 时页面会以「内存只读演示」运行：能浏览、能点链接，但后台改动刷新后会回到示例数据。本地和自建服务器没有这个限制。

## 数据与结构

```
src/
  app/
    page.tsx              主页（也是后台外观预览的入口）
    [slug]/page.tsx       用 /你的短名 访问同一份数据
    go/[id]/route.ts      链接点击计数 + 302
    s/[code]/route.ts     短链跳转
    api/                  track / qr / auth / admin / export
    admin/                概览、链接、社交图标、短链、外观、资料、设置
    login/                后台登录
  components/
    profile-view.tsx      主页渲染
    share-sheet.tsx       分享浮层
    admin/                后台各管理器
    reactbits/            React Bits 组件（无额外依赖版本）
  lib/
    db.ts                 kv / file / memory 三种存储适配
    seed.ts               示例数据
    auth.ts               HMAC 会话
```

存储层按 `kv → file → memory` 降级，数据结构一致，换环境不用改代码。

## 用到的外部资源

- [React Bits](https://reactbits.dev/)：`Count Up`、`Animated Content`、`Squish Switch`、`Swipe Toast`、`Status Mark`。为了不给站点塞 motion/gsap，按原行为重写成纯 CSS + rAF，动效统一 150–180ms。
- [Kubai Icons](https://icons.kubai.design/)：`kubai-icons-react/line` 线性图标，按需单模块引入，只在 hover 时播动画。
- [simple-icons](https://simpleicons.org/)：平台轮廓路径（CC0），构建期内联成 `src/lib/brand-paths.ts`，客户端不加载整包。重新生成：`node scripts/build-brand-paths.js`。

## 本地截图自查

```bash
npm run dev -- -p 3100
node scripts/screenshot.mjs http://localhost:3100 .shots
```

会输出 375px 主页、分享浮层、桌面版、灰度版和后台各页，方便对照验收清单。

## 设计约束（自查清单）

- 375px 宽仍然像真实个人主页，不像模板
- 灰度截图里层级靠边框和背景差，不靠阴影
- 去掉所有阴影仍然成立（全站只用 1px 边框和背景层级）
- 按钮一眼可点，不是装饰卡
- 首屏没有口号和大标题
- 品牌色面积小，无渐变、无发光、无玻璃、无 3D
- 图标只有线性图标和平台轮廓，没有 emoji
- 文案具体，没有「赋能 / 一站式 / 开启未来」

## License

MIT。示例头像由 AI 生成，示例数据均为虚构。
