import type { Metadata } from "next";
import "./globals.css";
import { siteOrigin } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: {
    default: "江野 · 视频剪辑 / 独立开发",
    template: "%s",
  },
  description: "Minecraft 长视频、剪辑作品集、素材下载与合作联系方式。",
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
