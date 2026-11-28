import { headers } from "next/headers";
import { siteOrigin } from "./format";

/** 页面里需要展示“本站域名”时用它：优先环境变量，其次取当前请求的 Host。 */
export async function requestOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return siteOrigin();

  const store = await headers();
  const host = store.get("x-forwarded-host") || store.get("host");
  if (!host) return siteOrigin();

  const proto =
    store.get("x-forwarded-proto") ||
    (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
