"use client";

/**
 * React Bits · Swipe Toast（自动消失 + 横向滑动关闭）
 * 参考：https://reactbits.dev/components/swipe-toast
 * 用于复制链接、保存设置这类轻提示。
 */
import { useEffect, useRef, useState } from "react";
import CircleCheck from "kubai-icons-react/line/icons/circle-check";
import X from "kubai-icons-react/line/icons/x";

export default function SwipeToast({
  open,
  message,
  onClose,
  duration = 2400,
}: {
  open: boolean;
  message: string;
  onClose: () => void;
  duration?: number;
}) {
  const [offset, setOffset] = useState(0);
  const startX = useRef<number | null>(null);
  const closing = useRef(onClose);
  closing.current = onClose;

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => closing.current(), duration);
    return () => clearTimeout(timer);
  }, [open, duration, message]);

  useEffect(() => {
    if (!open) setOffset(0);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="toast"
      role="status"
      style={{
        transform: `translate(calc(-50% + ${offset}px), 0)`,
        opacity: Math.max(0, 1 - Math.abs(offset) / 120),
        transition: startX.current === null ? "transform 160ms ease, opacity 160ms ease" : "none",
      }}
      onPointerDown={(event) => {
        startX.current = event.clientX;
        (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (startX.current === null) return;
        setOffset(event.clientX - startX.current);
      }}
      onPointerUp={() => {
        if (Math.abs(offset) > 60) {
          closing.current();
        } else {
          setOffset(0);
        }
        startX.current = null;
      }}
    >
      <CircleCheck size={16} color="var(--accent)" />
      <span style={{ flex: 1 }}>{message}</span>
      <button type="button" className="toast-close" onClick={() => closing.current()} aria-label="关闭提示">
        <X size={14} />
      </button>
    </div>
  );
}
