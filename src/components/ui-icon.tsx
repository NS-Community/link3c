"use client";

/**
 * 统一图标出口：全部使用 Kubai Icons 的线性版本（outline），
 * 单色、hover 时才播放动画，符合克制原则。
 * 图标包按需引入单个模块，避免把 1000+ 图标打进 bundle。
 */
import type { ComponentType } from "react";

import ArrowDown from "kubai-icons-react/line/icons/arrow-down";
import ArrowLeft from "kubai-icons-react/line/icons/arrow-left";
import ArrowUp from "kubai-icons-react/line/icons/arrow-up";
import ArrowUpRight from "kubai-icons-react/line/icons/arrow-up-right";
import CalendarDays from "kubai-icons-react/line/icons/calendar-days";
import Camera from "kubai-icons-react/line/icons/camera";
import ChartBar from "kubai-icons-react/line/icons/chart-bar";
import ChartDonut from "kubai-icons-react/line/icons/chart-donut";
import ChartLine from "kubai-icons-react/line/icons/chart-line";
import CircleAlert from "kubai-icons-react/line/icons/circle-alert";
import CircleCheck from "kubai-icons-react/line/icons/circle-check";
import CirclePlus from "kubai-icons-react/line/icons/circle-plus";
import CircleX from "kubai-icons-react/line/icons/circle-x";
import Clock from "kubai-icons-react/line/icons/clock";
import Copy from "kubai-icons-react/line/icons/copy";
import Download from "kubai-icons-react/line/icons/download";
import ExternalLink from "kubai-icons-react/line/icons/external-link";
import Eye from "kubai-icons-react/line/icons/eye";
import EyeOff from "kubai-icons-react/line/icons/eye-off";
import FileText from "kubai-icons-react/line/icons/file-text";
import Globe from "kubai-icons-react/line/icons/globe";
import Grip from "kubai-icons-react/line/icons/grip";
import ImageIcon from "kubai-icons-react/line/icons/image";
import Inbox from "kubai-icons-react/line/icons/inbox";
import LayoutDashboard from "kubai-icons-react/line/icons/layout-dashboard";
import LayoutGrid from "kubai-icons-react/line/icons/layout-grid";
import Link2 from "kubai-icons-react/line/icons/link-2";
import LogOut from "kubai-icons-react/line/icons/log-out";
import Mail from "kubai-icons-react/line/icons/mail";
import MapPin from "kubai-icons-react/line/icons/map-pin";
import MessageSquare from "kubai-icons-react/line/icons/message-square";
import Monitor from "kubai-icons-react/line/icons/monitor";
import MousePointerClick from "kubai-icons-react/line/icons/mouse-pointer-click";
import Music from "kubai-icons-react/line/icons/music";
import Palette from "kubai-icons-react/line/icons/palette";
import Pencil from "kubai-icons-react/line/icons/pencil";
import Play from "kubai-icons-react/line/icons/play";
import Plus from "kubai-icons-react/line/icons/plus";
import QrCode from "kubai-icons-react/line/icons/qr-code";
import Search from "kubai-icons-react/line/icons/search";
import Settings from "kubai-icons-react/line/icons/settings";
import Share from "kubai-icons-react/line/icons/share";
import Sliders from "kubai-icons-react/line/icons/sliders";
import Smartphone from "kubai-icons-react/line/icons/smartphone";
import Sparkles from "kubai-icons-react/line/icons/sparkles";
import Tablet from "kubai-icons-react/line/icons/tablet";
import Trash from "kubai-icons-react/line/icons/trash";
import Undo2 from "kubai-icons-react/line/icons/undo-2";
import Users from "kubai-icons-react/line/icons/users";
import Video from "kubai-icons-react/line/icons/video";
import Volume2 from "kubai-icons-react/line/icons/volume-2";
import X from "kubai-icons-react/line/icons/x";

const ICONS: Record<string, ComponentType<{ size?: number | string; color?: string; title?: string }>> = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-up": ArrowUp,
  "arrow-up-right": ArrowUpRight,
  "calendar-days": CalendarDays,
  camera: Camera,
  "chart-bar": ChartBar,
  "chart-donut": ChartDonut,
  "chart-line": ChartLine,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  "circle-plus": CirclePlus,
  "circle-x": CircleX,
  clock: Clock,
  copy: Copy,
  download: Download,
  "external-link": ExternalLink,
  eye: Eye,
  "eye-off": EyeOff,
  "file-text": FileText,
  globe: Globe,
  grip: Grip,
  image: ImageIcon,
  inbox: Inbox,
  "layout-dashboard": LayoutDashboard,
  "layout-grid": LayoutGrid,
  "link-2": Link2,
  "log-out": LogOut,
  mail: Mail,
  "map-pin": MapPin,
  "message-square": MessageSquare,
  monitor: Monitor,
  "mouse-pointer-click": MousePointerClick,
  music: Music,
  palette: Palette,
  pencil: Pencil,
  play: Play,
  plus: Plus,
  "qr-code": QrCode,
  search: Search,
  settings: Settings,
  share: Share,
  sliders: Sliders,
  smartphone: Smartphone,
  sparkles: Sparkles,
  tablet: Tablet,
  trash: Trash,
  "undo-2": Undo2,
  users: Users,
  video: Video,
  "volume-2": Volume2,
  x: X,
};

export type IconName = keyof typeof ICONS;

export default function UiIcon({
  name,
  size = 18,
  color,
  title,
}: {
  name: string;
  size?: number;
  color?: string;
  title?: string;
}) {
  const Icon = ICONS[name] ?? Link2;
  return <Icon size={size} color={color} title={title} />;
}
