"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";

export default function CopyButton({
  text,
  label = "复制",
  className = "btn btn-sm",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [toast, setToast] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setToast("已复制到剪贴板");
    } catch {
      setToast("浏览器拒绝了复制，请手动选中地址");
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={copy}>
        <UiIcon name="copy" size={13} />
        {label}
      </button>
      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
