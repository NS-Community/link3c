/**
 * React Bits · Status Mark（状态点 + 文案，避免彩色贴纸式标签）
 * 参考：https://reactbits.dev/components/status-mark
 */
export default function StatusMark({
  tone = "muted",
  children,
}: {
  tone?: "ok" | "warn" | "muted";
  children: React.ReactNode;
}) {
  return (
    <span className="mark" data-tone={tone}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}
