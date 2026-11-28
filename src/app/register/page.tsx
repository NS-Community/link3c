import ClaimForm from "@/components/home/claim-form";
import { storageMode } from "@/lib/db";
import { requestOrigin } from "@/lib/origin";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const host = (await requestOrigin()).replace(/^https?:\/\//, "");
  const demo = storageMode === "memory";
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div>
          <h1 className="login-title">创建一个页面</h1>
          <p className="login-desc">
            地址就是你发出去的那个链接。名字、简介、配色都能之后改，地址建好后也能改一次。
          </p>
        </div>
        <ClaimForm host={host} disabled={demo} />
        <p className="hint" style={{ margin: 0 }}>
          创建后直接进入后台，第一件事是加一条「最新视频」或「作品集」。
        </p>
      </div>
    </div>
  );
}
