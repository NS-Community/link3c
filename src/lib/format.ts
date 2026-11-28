export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function lastDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    out.push(dayKey(new Date(Date.now() - i * 86400000)));
  }
  return out;
}

export function compact(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(n >= 100000 ? 0 : 1)}万`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function percent(part: number, total: number): string {
  if (!total) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

export function shortDate(key: string): string {
  const [y, m, d] = key.split("-");
  return `${Number(m)}/${Number(d)}${y ? "" : ""}`;
}

export function hostOf(url: string): string {
  try {
    const u = new URL(url.startsWith("mailto:") ? "mailto:placeholder" : url);
    if (u.protocol === "mailto:") return url.replace("mailto:", "");
    return u.host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day} 天前`;
    return new Date(iso).toLocaleDateString("zh-CN");
}

export function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export function normalizeUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  if (/^(mailto:|tel:|https?:)/i.test(value)) return value;
  return `https://${value}`;
}
