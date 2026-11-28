import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/dashboard/login-form";
import { isLoggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/dashboard");

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div>
          <h1 className="login-title">登录你的页面</h1>
          <p className="login-desc" style={{ marginTop: 6 }}>
            用注册时填的地址和密码进来。忘记密码的话，目前只能重新建一个地址。
          </p>
        </div>
        <LoginForm />
        <p className="hint" style={{ margin: 0 }}>
          示例账号 jiangye / link3c · <Link href="/register" style={{ color: "var(--accent)" }}>还没有页面</Link>
        </p>
      </div>
    </div>
  );
}
