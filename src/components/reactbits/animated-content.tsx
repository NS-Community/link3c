"use client";

/**
 * React Bits · Animated Content（只保留挂载时的一次 170ms 位移淡入）
 * 参考：https://reactbits.dev/animations/animated-content
 * 没有滚动视差、没有循环动画，减少动效噪音。
 */
import type { ReactNode } from "react";

export default function AnimatedContent({
  children,
  delay = 0,
  y = 4,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <div
      className={["rb-animated", className].filter(Boolean).join(" ")}
      style={{ animationDelay: `${delay}ms`, ["--rb-y" as string]: `${y}px` }}
    >
      {children}
    </div>
  );
}
