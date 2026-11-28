import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/login-form";
import { isAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAuthed()) redirect("/admin");

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div>
          <h1 className="login-title">登录 link3c 后台</h1>
          <p className="login-desc" style={{ marginTop: 6 }}>
            管理链接、短链和数据。密码来自环境变量 ADMIN_PASSWORD，未配置时默认 link3c。
          </p>
        </div>
        <LoginForm />
        <p className="hint" style={{ margin: 0 }}>
          对外主页无需登录即可访问。
        </p>
      </div>
    </div>
  );
}
