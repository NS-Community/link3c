"use client";

import { useEffect } from "react";

/** 记录一次浏览；后台预览（?preview=1）不计数，同一会话只记一次。 */
export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (window.location.search.includes("preview=1")) return;
    if (sessionStorage.getItem(`l3c_view_${slug}`)) return;
    sessionStorage.setItem(`l3c_view_${slug}`, "1");

    const timer = setTimeout(() => {
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "view",
          slug,
          referrer: document.referrer,
          width: window.innerWidth,
        }),
        keepalive: true,
      }).catch(() => undefined);
    }, 600);

    return () => clearTimeout(timer);
  }, [slug]);

  return null;
}
