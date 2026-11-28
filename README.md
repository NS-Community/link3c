# link3c

一个可以自己注册的链接聚合站。谁都能占一个 `站点/用户名` 的地址，把视频、店铺、公众号、预约表放进同一页，并且各自有独立后台。

站内分三层：产品首页（注册入口 + 最近创建的页面）、`/用户名` 个人主页、`/dashboard` 自己的后台。没有营销落地页，主页就是一堆能点的按钮。

| 产品首页 | 个人主页 | 后台概览 |
| --- | --- | --- |
| ![产品首页](docs/preview-home.png) | ![个人主页](docs/preview-profile.png) | ![后台概览](docs/preview-dashboard.png) |

## 功能

**账号**

- 注册即得一个地址：3—24 位小写字母、数字、`-`，站点路由词（`dashboard`、`api`、`login` 等）保留不可占用
- 密码用 scrypt 加盐哈希，会话是 HMAC 签名的 httpOnly cookie，不存明文
- 地址之后可以改，旧地址会 404；账号数据完全隔离，`/api/user` 只操作当前会话的那一页

**公开主页 `/用户名`**

- 头像、昵称、一句简介、身份与地点、社交图标行、全宽链接按钮、低调页脚
- 重点链接带极浅的强调色描边，其余全是 1px 边框
- 分享浮层：二维码、复制链接、调用系统分享
- 触控目标 ≥ 44px，链接可键盘聚焦，`prefers-reduced-motion` 下不播动效
- 四种底色（灰白 / 暖白 / 冷灰 / 深色）× 五种低饱和强调色 × 三档圆角

**后台 `/dashboard`**

- 概览：今日 / 7 天 / 30 天浏览与点击、近 14 天柱状图、链接点击排行、来源与设备分布
- 链接：增删改、启停、上下移、重点展示、平台图标
- 社交图标：增删改、启停、排序
- 短链：`/s/用户名/短码` 固定地址，后台换目标不用换二维码
- 外观：强调色 / 底色 / 圆角，下方 375px 实时预览（iframe + URL 参数，不落库）
- 资料：昵称、身份、简介、地点、SEO 标题与描述
- 设置：主页二维码下载 SVG、JSON/CSV 导出、存储模式说明、清空页面内容（账号保留）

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
    dashboard/               概览、链接、社交图标、短链、外观、资料、设置
    api/
      auth/                  register / login / logout
      user/                  当前账号的增删改（会话隔离）
      track/                 按用户名记浏览
      qr/  export/           二维码、数据导出
  components/
    home/                    首页表单与目录
    profile-view.tsx         主页渲染
    share-sheet.tsx          分享浮层
    dashboard/               后台各管理器
    reactbits/               React Bits 组件（无额外依赖版本）
  lib/
    types.ts                 User / Database 结构
    pages.ts                 用户名规则、注册、改名、记账
    db.ts                    kv / file / memory 三种存储适配
    auth.ts                  scrypt 密码 + HMAC 会话
    seed.ts                  四个示例账号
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

冒烟脚本覆盖注册、重名、登录、会话隔离、链接增删改、点击与短链跳转、统计上报、导出、预览参数和保留地址。截图脚本输出 375px 首页、个人主页、分享浮层、注册/登录页、桌面与灰度版，以及后台七页和移动端后台。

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
