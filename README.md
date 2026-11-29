# link3c

一个可以自己注册的链接聚合站。谁都能占一个 `站点/用户名` 的地址，把视频、店铺、公众号、预约表放进同一页，并且各自有独立后台。

站内分三层：产品首页（注册入口、示例页面墙、模块与底色样张、最近创建的页面）、`/用户名` 个人主页、`/dashboard` 自己的后台。主页不是一条条链接按钮，而是一串可自由拼接的模块。

| 产品首页 | 个人主页 | 后台概览 |
| --- | --- | --- |
| ![产品首页](docs/preview-home.png) | ![个人主页](docs/preview-profile.jpg) | ![后台概览](docs/preview-dashboard.png) |

| 后台内容 | 后台留言 | 后台统计 |
| --- | --- | --- |
| ![后台内容](docs/preview-content.png) | ![后台留言](docs/preview-inbox.png) | ![后台统计](docs/preview-analytics.png) |

## 功能

**账号**

- 注册即得一个地址：3—24 位小写字母、数字、`-`，站点路由词（`dashboard`、`api`、`login` 等）保留不可占用
- 密码用 scrypt 加盐哈希，会话是 HMAC 签名的 httpOnly cookie，不存明文
- 地址之后可以改，旧地址会 404；账号数据完全隔离，`/api/user` 只操作当前会话的那一页

**公开主页 `/用户名`**

- 十二种模块：链接、分组、文本、图片（单图 / 横幅 / 轮播 / 九宫格）、视频（B 站 / YouTube / mp4 页内播放）、音乐（mp3 播放器）、复制（提取码一键带走）、文件（PDF 等）、表单、地址（高德入口）、二维码、分隔线
- B 站与 YouTube 地址自动转成嵌入播放器，图片最多九张，轮播可横滑
- 表单直接收进后台收件箱，带隐藏蜜罐字段挡机器人
- 页面级开关：访问密码（签名 cookie 通行证）、打开弹一次公告浮层、背景音乐、底部品牌、首页目录可见性、SEO 关键词
- 分享浮层：二维码、复制链接、调用系统分享
- 触控目标 ≥ 44px，链接可键盘聚焦，`prefers-reduced-motion` 下不播动效
- 封面横幅（头像叠压）、标签 chips、分组目录（≥2 组时可点击跳转）、内容更新时间页脚
- 十种底色：灰白 / 暖白 / 冷灰 / 深色 / 方格纸 / 点阵 / 亚麻 / 雾绿 / 陶土 / 藏蓝，纸纹用 SVG 线纹，不用渐变 × 五种低饱和强调色 × 三档圆角

**后台 `/dashboard`**

- 概览：今日 / 7 天 / 30 天浏览与点击、近 14 天柱状图、模块点击排行、来源与设备分布
- 内容：十二种模块的新增、编辑、启停、上下移、删除；表单模块显示收到的留言数
- 留言：收件箱（点开看全文、单条删除、导出 CSV），最多保留 500 条
- 统计：近 30 天柱状图、来源与设备占比、模块点击排行（按点击量）
- 社交图标：增删改、启停、排序
- 短链：`/s/用户名/短码` 固定地址，后台换目标不用换二维码
- 外观：强调色 / 底色 / 圆角，下方 375px 实时预览（iframe + URL 参数，不落库）
- 资料：昵称、身份、简介、地点、封面图、标签、SEO 标题与描述
- 设置：主页二维码下载 SVG、页面设置（搜索 / 品牌 / 音乐 / 密码 / 弹窗 / SEO）、JSON / CSV / 留言 CSV 导出、存储模式说明、清空页面内容（账号保留）

## 和 link3.cc 的对照

link3.cc 是商业化的中文链接页 SaaS。把它的前端主包拆开看过，实际模块包括：链接、单图 / 大图 / 轮播 / 九宫格、网易云与 QQ 音乐、B 站 / YouTube / 抖音 / 快手 / 视频号 / 爱奇艺 / 优酷 / A 站 / m3u8 直播、PDF、文本、复制、分割线、分组、表单问卷、打赏、地图、导航、站内搜索、初始弹窗、背景音乐、主题动画、SEO、访问密码，以及浏览量 / 点击量 / 渠道 / 设备 / 省市统计；账号侧还有收藏、订单、收入、保证金、提现和两级推广返佣。

这个仓库对齐了其中能自托管、不依赖支付和微信生态的部分：

- 十二种模块：链接、分组、文本、图片（单图 / 横幅 / 轮播 / 九宫格）、视频（B 站 / YouTube / mp4，点击后加载）、音乐（mp3 播放器）、复制、文件、表单、地址、二维码、分隔线
- 页面级能力：访问密码、打开弹一次浮层、背景音乐、底部品牌开关、首页目录开关、SEO 关键词与标题描述
- 运营侧：短链、主页二维码、留言收件箱、JSON / CSV / 留言 CSV 导出、30 天浏览与点击、来源与设备、模块点击排行
- 外观：十种底色 × 五种强调色 × 三档圆角，后台实时预览

明确没做，也不打算做成半成品：

- 支付相关：打赏、付费内容、订单、收入、保证金、提现、推广返佣。这些需要支付通道、结算和合规主体，不是一个链接页仓库该假装拥有的能力。
- 自定义域名自动化：要接 DNS 校验和证书签发，属于部署层，不是页面功能；现在靠 Vercel 域名 + `NEXT_PUBLIC_SITE_URL`。
- 文件上传：模块只收 URL，不提供对象存储，避免把仓库变成需要 S3 的半套系统。
- 多语言、团队协作、访客地域库：前者要维护词条，后两者要账号体系与 IP 库，当前版本不做。
- 统计没有 UV 去重和首次 / 回访区分，只有 PV 与点击；这是有意保持简单，避免引入指纹。

## 本地跑起来

```bash
npm install
npm run dev          # http://localhost:3000
```

打开 `/` 注册一个地址，或者直接登录示例账号：

| 地址 | 密码 | 页面 |
| --- | --- | --- |
| `/jiangye` | `link3c` | 江野，视频剪辑 / 独立开发 |
| `/ache` | `link3c` | 阿澈，插画 / 接稿 |
| `/xiaoman` | `link3c` | 小满，高二 / 胶片摄影 |
| `/laozhou` | `link3c` | 老周，剪辑师 / 线下课 |

环境变量（复制 `.env.example` 为 `.env.local`）：

```bash
AUTH_SECRET=一串够长的随机字符串
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

数据默认写在 `.data/store.json`（已在 `.gitignore` 里），删掉就回到示例数据。

## 部署到 Vercel

1. 把仓库连到 Vercel，Framework 选 Next.js，其它默认。
2. 环境变量填 `AUTH_SECRET`、`NEXT_PUBLIC_SITE_URL`（你的域名，二维码、短链和复制地址都用它）。
3. 线上要长期保存注册和修改，再挂一个 Upstash Redis（Vercel 市场里一键装），填 `KV_REST_API_URL` 和 `KV_REST_API_TOKEN`。

Vercel 的文件系统只读，所以没配 KV 时会进入演示模式：能浏览示例页面、能点链接、能登录示例账号，但注册入口会被关闭（避免注册完随实例重启就消失），改动也只留在当前实例内存里。接上 KV 后一切正常，本地和自建服务器没有这个限制。

## 数据与结构

```
src/
  app/
    page.tsx                 产品首页：注册入口 + 最近创建的页面
    register/page.tsx        创建页面
    login/page.tsx           登录
    [slug]/page.tsx          个人主页（支持 ?preview=1&accent=&tone=&radius= 预览）
    go/[slug]/[id]/route.ts  链接点击计数 + 302
    s/[slug]/[code]/route.ts 短链跳转
    dashboard/               概览、内容、留言、统计、社交图标、短链、外观、资料、设置
    api/
      auth/                  register / login / logout
      user/                  当前账号的增删改（会话隔离）
      form/                  公开页面表单提交（写入收件箱）
      unlock/                访问密码校验 + 通行证 cookie
      track/                 按用户名记浏览
      qr/  export/           二维码、数据导出（JSON / CSV / 留言 CSV）
  components/
    home/                    首页表单与目录
    profile-view.tsx         主页渲染（按模块类型分发）
    profile-extras.tsx       复制 / 表单 / 弹窗 / 背景音乐
    profile-gate.tsx         访问密码门
    share-sheet.tsx          分享浮层
    dashboard/               后台各管理器
    reactbits/               React Bits 组件（无额外依赖版本）
  lib/
    types.ts                 User / Block / Submission / Settings 结构
    blocks.ts                模块默认值、类型表、视频与音频解析
    pages.ts                 用户名规则、注册、改名、记账
    db.ts                    kv / file / memory 三种存储适配 + 旧 links 迁移
    auth.ts                  scrypt 密码 + HMAC 会话 + 页面通行证
    seed.ts                  四个示例账号 + 模块化示例内容
```

存储层按 `kv → file → memory` 降级，数据结构一致，换环境不用改代码。

## 用到的外部资源

- [React Bits](https://reactbits.dev/)：`Count Up`、`Animated Content`、`Squish Switch`、`Swipe Toast`、`Status Mark`。为了不给站点塞 motion/gsap，按原行为重写成纯 CSS + rAF，动效统一 150–180ms。
- [Kubai Icons](https://icons.kubai.design/)：`kubai-icons-react/line` 线性图标，按需单模块引入，只在 hover 时播动画。
- [simple-icons](https://simpleicons.org/)：平台轮廓路径（CC0），构建期内联成 `src/lib/brand-paths.ts`，客户端不加载整包。重新生成：`node scripts/build-brand-paths.js`。

## 本地自查

```bash
npm run dev -- -p 3201
pwsh -File scripts/smoke.ps1 -Base http://localhost:3201
node scripts/screenshot.mjs http://localhost:3201 .shots
```

冒烟脚本覆盖注册、重名、登录、会话隔离、链接与十二种模块的增删改、模块调序、点击与短链跳转、匿名表单提交、留言导出、页面设置、访问密码、统计上报、导出、预览参数和保留地址。截图脚本输出 375px 首页、个人主页、分享浮层、注册/登录页、桌面与灰度版，以及后台九页和移动端后台。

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
