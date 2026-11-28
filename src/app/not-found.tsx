import Link from "next/link";

export default function NotFound() {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <span className="hint" style={{ margin: 0 }}>
          404
        </span>
        <h1 className="login-title">这个地址还没有人用</h1>
        <p className="login-desc">
          可能是地址打错了，也可能对方刚换了用户名。你也可以直接把这个地址占下来。
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/" className="btn">
            回首页
          </Link>
          <Link href="/register" className="btn btn-primary">
            创建页面
          </Link>
        </div>
      </div>
    </div>
  );
}
