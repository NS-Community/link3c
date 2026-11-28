import type { Metadata } from "next";
import "./globals.css";
import { siteOrigin } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "link3c · 把你的入口收进一个链接",
    template: "%s",
  },
  description: "注册一个地址，把视频、店铺、公众号、预约表和联系方式放进同一个链接页，附点击统计与二维码。",
  applicationName: "link3c",
  formatDetection: { telephone: false, email: false },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
