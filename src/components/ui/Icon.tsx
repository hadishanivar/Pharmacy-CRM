/**
 * Inline SVG icon set.
 *
 * Icons are drawn locally (24×24 outline grid) instead of relying on emoji or an
 * external icon font: emoji coverage differs between operating systems and some
 * environments render them as empty boxes. Using `currentColor` keeps icons in
 * sync with the text colour of their context.
 */

import type { SVGProps } from "react";

export const ICON_NAMES = [
  "dashboard",
  "users",
  "user",
  "prescription",
  "receipt",
  "pill",
  "bell",
  "megaphone",
  "chart",
  "moon",
  "filter",
  "search",
  "plus",
  "close",
  "alert",
  "check",
  "calendar",
  "cake",
  "gift",
  "money",
  "card",
  "cart",
  "star",
  "crown",
  "sms",
  "phone",
  "shield",
  "clock",
  "trash",
  "edit",
  "arrow-up",
  "arrow-down",
  "trend",
  "folder",
  "tag",
  "logo",
  "sparkles",
  "box",
  "truck",
  "download",
  "print",
  "refresh",
  "message",
  "heart-pulse",
  "ban",
  "wifi",
  "eye",
  "send",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

/* Paths are expressed on a 24×24 grid. */
const PATHS: Record<IconName, string> = {
  dashboard: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z",
  users:
    "M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM17 4.2a3.5 3.5 0 0 1 0 6.6M21 20v-1.5a4 4 0 0 0-3-3.87",
  user: "M19 21v-2a5 5 0 0 0-5-5h-4a5 5 0 0 0-5 5v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  prescription:
    "M7 3h7l4 4v14H7V3ZM14 3v4h4M10 12h5M10 16h5M10 8.5h1.5",
  receipt:
    "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6M9 16h3",
  pill: "M10.5 3.5a4.24 4.24 0 0 1 6 6l-7 7a4.24 4.24 0 0 1-6-6l7-7ZM7 7l6 6",
  bell: "M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M13.7 20a2 2 0 0 1-3.4 0",
  megaphone:
    "M3 11v2a1 1 0 0 0 1 1h2l9 5V5L6 10H4a1 1 0 0 0-1 1ZM19 9a3 3 0 0 1 0 6M6 14v5",
  chart: "M4 20V4M4 20h16M8 16v-4M12.5 16V8M17 16v-6",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  filter: "M3 5h18l-7 8v6l-4 2v-8L3 5Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  alert: "M12 8v5M12 16.5v.5M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  check: "M4.5 12.5 9 17l10.5-10.5",
  calendar: "M7 3v3M17 3v3M3.5 9.5h17M5 5h14a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 19 21H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 5ZM8 13h2M14 13h2M8 17h2M14 17h2",
  cake: "M4 21h16M5 21v-6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6M12 12V9M12 6.5V4M9 9h6M8.5 15.5c1 .8 2 .8 3 0s2-.8 3 0 2 .8 3 0",
  gift: "M3.5 11.5h17V21h-17v-9.5ZM12 11.5V21M3.5 7.5h17v4h-17v-4ZM12 7.5H8.2a2.1 2.1 0 1 1 0-4.2C10.4 3.3 12 7.5 12 7.5ZM12 7.5h3.8a2.1 2.1 0 1 0 0-4.2C13.6 3.3 12 7.5 12 7.5Z",
  money: "M3 7h18v10H3V7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 10v.01M18 14v.01",
  card: "M3 7h18v11H3V7ZM3 11h18M6.5 15h3",
  cart: "M3 4h2l2.5 10.5h9.8L20 7H6M9 20a1.3 1.3 0 1 0 0-2.6A1.3 1.3 0 0 0 9 20ZM17.5 20a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6Z",
  star: "m12 3.5 2.7 5.6 6 .9-4.4 4.3 1.1 6.1L12 17.5l-5.4 2.9 1.1-6.1L3.3 10l6-.9L12 3.5Z",
  crown: "M3 7.5 6.5 17h11L21 7.5l-5 3.5-4-6-4 6-5-3.5ZM6.5 20h11",
  sms: "M20 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10ZM8.5 8.5h7M8.5 12h4",
  phone:
    "M8.4 3.5H5.6A2.1 2.1 0 0 0 3.6 6c.7 7.7 6.7 13.7 14.4 14.4a2.1 2.1 0 0 0 2.5-2v-2.8l-4-1.4-1.9 2.3a13.4 13.4 0 0 1-5.6-5.6l2.3-1.9-1.4-4Z",
  shield: "M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6L12 3ZM9 12l2 2 4-4",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10.5 11v6M13.5 11v6",
  edit: "M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4ZM14.5 5.5l4 4",
  "arrow-up": "M12 19V5M5.5 11.5 12 5l6.5 6.5",
  "arrow-down": "M12 5v14M5.5 12.5 12 19l6.5-6.5",
  trend: "M3 17l5.5-5.5 3.5 3.5L21 6M15.5 6H21v5.5",
  folder: "M3.5 7.5A2 2 0 0 1 5.5 5.5h3.7l2 2.5h7.3a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z",
  tag: "M20.5 12.6 12 21l-9-9V4h8l9.5 8.6ZM7.6 7.6v.01",
  logo: "M12 3v2M6.5 4.8 7.6 6.6M17.5 4.8 16.4 6.6M4 10.5h2.2M17.8 10.5H20M5.2 6.5A9 9 0 1 0 12 21a9 9 0 0 0 6.8-14.5M12 8.5v7M8.5 12h7",
  sparkles: "m12 4 1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6L12 4ZM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z",
  box: "M20.5 7.8 12 3 3.5 7.8v8.4L12 21l8.5-4.8V7.8ZM3.5 7.8 12 12.6l8.5-4.8M12 12.6V21",
  truck: "M3 6h11v10H3V6ZM14 9.5h4l3 3.5V16h-7M7.5 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM17.5 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z",
  download: "M12 3.5v11M7.5 10 12 14.5 16.5 10M4.5 17.5V20h15v-2.5",
  print: "M7 8V3.5h10V8M7 16H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 8h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 16h-2M7 13h10v7.5H7V13Z",
  refresh: "M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5",
  message: "M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-5A8.5 8.5 0 1 1 21 11.5Z",
  "heart-pulse": "M20.5 12H17l-2 4-3-7-2 3H3.5M12 20.5S3.5 15.4 3.5 9.3A4.9 4.9 0 0 1 12 5.9a4.9 4.9 0 0 1 8.5 3.4c0 1.2-.4 2.4-1 3.5",
  ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.6 5.6l12.8 12.8",
  wifi: "M5 12.5a10 10 0 0 1 14 0M8 15.8a5.7 5.7 0 0 1 8 0M12 19.5h.01",
  eye: "M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  send: "M21 3 10.5 13.5M21 3l-6.5 18-4-8-8-4L21 3Z",
};

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.7,
  className,
  ...rest
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
} & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
