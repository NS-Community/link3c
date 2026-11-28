"use client";

import { BRAND_PATHS } from "@/lib/brand-paths";
import { PLATFORM_LABELS, PLATFORM_KEYS } from "@/lib/platforms";
import type { PlatformKey } from "@/lib/types";

export const PLATFORMS = PLATFORM_KEYS.map((key) => ({ key, label: PLATFORM_LABELS[key] }));

/** 抖音没有可用的官方轮廓路径，用音符轮廓代替，避免错用其他品牌标志。 */
const NOTE_PATH = "M15.6 3v11.9a3.4 3.4 0 1 1-2.2-3.2V6.4l7.4-1.7v9.6a3.4 3.4 0 1 1-2.2-3.2V3z";

const GENERIC: Record<string, string> = { douyin: NOTE_PATH };

export function PlatformGlyph({ platform, size = 18 }: { platform: PlatformKey; size?: number }) {
  const path = BRAND_PATHS[platform] ?? GENERIC[platform];

  if (path) {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
        <path d={path} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {platform === "mail" ? (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </>
      ) : platform === "site" ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.7 12h16.6M12 3.5c2.4 2.4 2.4 14.6 0 17M12 3.5c-2.4 2.4-2.4 14.6 0 17" />
        </>
      ) : (
        <>
          <path d="M10.6 13.4a4 4 0 0 0 5.7 0l2.1-2.1a4 4 0 0 0-5.7-5.7l-1.2 1.2" />
          <path d="M13.4 10.6a4 4 0 0 0-5.7 0l-2.1 2.1a4 4 0 0 0 5.7 5.7l1.2-1.2" />
        </>
      )}
    </svg>
  );
}
