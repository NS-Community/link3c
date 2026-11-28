import QRCode from "qrcode";

/** 生成二维码 SVG：前台分享浮层和后台下载共用。 */
export async function GET(request: Request) {
  const text = new URL(request.url).searchParams.get("text") || "";
  if (!text) return new Response("missing text", { status: 400 });
  if (text.length > 512) return new Response("text too long", { status: 400 });

  const svg = await QRCode.toString(text, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1b1b1a", light: "#ffffff" },
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
