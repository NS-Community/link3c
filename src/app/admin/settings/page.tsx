import SettingsPanel from "@/components/admin/settings-panel";
import { getDB, storageMode } from "@/lib/db";
import { siteOrigin } from "@/lib/format";

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<string, string> = {
  kv: "Upstash KV",
  file: "本地文件",
  memory: "内存（只读演示）",
};

const MODE_NOTE: Record<string, string> = {
  kv: "当前数据写入 Upstash / Vercel KV，线上修改会长期保存。",
  file: "当前数据写在项目目录的 .data/store.json，适合本地开发和自建服务器。部署到 Vercel 后需要接 KV 才能保存修改。",
  memory: "检测到 Vercel 环境但没有配置 KV：数据保存在内存里，刷新就会回到示例数据。配置 KV_REST_API_URL 与 KV_REST_API_TOKEN 即可正常使用。",
};

export default async function SettingsPage() {
  const db = await getDB();
  return (
    <SettingsPanel
      origin={siteOrigin()}
      slug={db.profile.slug}
      modeLabel={MODE_LABEL[storageMode] ?? storageMode}
      modeNote={MODE_NOTE[storageMode] ?? ""}
    />
  );
}
