"use client";

import { useState } from "react";
import SwipeToast from "@/components/reactbits/swipe-toast";
import UiIcon from "@/components/ui-icon";
import { useDashboard } from "@/components/dashboard/use-dashboard";
import { relativeTime } from "@/lib/format";
import type { Submission } from "@/lib/types";

export default function InboxList({ submissions }: { submissions: Submission[] }) {
  const { run, busy, toast, setToast } = useDashboard();
  const [open, setOpen] = useState<string | null>(null);

  const remove = async (item: Submission) => {
    if (!window.confirm(`删除「${item.name || item.contact || "这条留言"}」？`)) return;
    await run("submission.delete", { id: item.id }, "已删除");
  };

  if (!submissions.length) {
    return <p className="empty">还没有人留言。主页放一个表单模块，收到的内容都会进这里。</p>;
  }

  return (
    <>
      <div className="panel-body panel-body--tight">
        {submissions.map((item) => (
          <div className="list-row" key={item.id}>
            <div style={{ minWidth: 0 }}>
              <div className="list-title">
                <UiIcon name="message-square" size={14} />
                <span>{item.name || item.contact || "匿名"}</span>
                {item.contact ? <span className="list-meta">{item.contact}</span> : null}
              </div>
              <div
                className="inbox-message"
                data-open={open === item.id}
                onClick={() => setOpen(open === item.id ? null : item.id)}
              >
                {item.message}
              </div>
              <div className="list-meta">
                <span>{item.blockTitle}</span>
                <span>·</span>
                <span>{relativeTime(item.createdAt)}</span>
              </div>
            </div>
            <div className="list-actions">
              <button
                type="button"
                className="btn btn-icon btn-sm btn-danger"
                aria-label="删除"
                disabled={busy}
                onClick={() => remove(item)}
              >
                <UiIcon name="trash" size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <SwipeToast open={Boolean(toast)} message={toast} onClose={() => setToast("")} />
    </>
  );
}
