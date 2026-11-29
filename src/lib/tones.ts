import type { ToneKey } from "./types";

export type ToneMeta = {
  key: ToneKey;
  label: string;
  note: string;
  bg: string;
  surface: string;
  ink: string;
  dark?: boolean;
};

/** 十种页面底色：四种纯色、三种纸纹、两款深色、一款雾绿。 */
export const TONES: ToneMeta[] = [
  { key: "paper", label: "灰白", note: "默认", bg: "#fafafa", surface: "#ffffff", ink: "#1b1b1a" },
  { key: "warm", label: "暖白", note: "纸张感", bg: "#f7f5f0", surface: "#fffdfa", ink: "#1f1c17" },
  { key: "cool", label: "冷灰", note: "偏工作", bg: "#f2f4f4", surface: "#ffffff", ink: "#1a1c1d" },
  { key: "dark", label: "深色", note: "夜间", bg: "#121313", surface: "#181a19", ink: "#ececeb", dark: true },
  { key: "grid", label: "方格纸", note: "24px 网格", bg: "#f4f5f0", surface: "#fbfcf8", ink: "#1c1e18" },
  { key: "dot", label: "点阵", note: "18px 点", bg: "#faf7f1", surface: "#fffdf8", ink: "#211d15" },
  { key: "linen", label: "亚麻", note: "细交叉线", bg: "#f3f0e8", surface: "#fbf9f2", ink: "#211e17" },
  { key: "sage", label: "雾绿", note: "低饱和绿", bg: "#e9efea", surface: "#f7faf7", ink: "#1a211c" },
  { key: "clay", label: "陶土", note: "暖红棕", bg: "#f3e8e1", surface: "#fff8f4", ink: "#241b16" },
  { key: "inkblue", label: "藏蓝", note: "深蓝", bg: "#17212c", surface: "#1e2a37", ink: "#eef2f6", dark: true },
];

export function toneMeta(key: ToneKey): ToneMeta {
  return TONES.find((item) => item.key === key) ?? TONES[0];
}
