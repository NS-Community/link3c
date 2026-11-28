import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 关掉开发环境的角落浮标，截图和自查时页面更接近线上。
  devIndicators: false,
  images: {
    // 头像、链接图标都允许使用外链图片，部署到 Vercel 时无需额外配置。
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
