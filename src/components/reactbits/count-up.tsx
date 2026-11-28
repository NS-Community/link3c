"use client";

/**
 * React Bits · Count Up（改为纯 rAF 实现，去掉 motion 依赖）
 * 参考：https://reactbits.dev/text-animations/count-up
 * 只在进入视口后播放一次，并遵循 prefers-reduced-motion。
 */
import { useEffect, useRef, useState } from "react";

type CountUpProps = {
  to: number;
  from?: number;
  duration?: number;
  className?: string;
};

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export default function CountUp({ to, from = 0, duration = 1200, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(from);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }

    let frame = 0;
    let start = 0;

    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(from + (to - from) * easeOutExpo(progress)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [from, to, duration]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString("zh-CN")}
    </span>
  );
}
