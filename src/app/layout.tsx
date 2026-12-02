import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Sidebar from "@/components/shell/Sidebar";
import "@fontsource-variable/vazirmatn";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "داروخانه مهر | سامانه CRM",
    template: "%s | داروخانه مهر",
  },
  description:
    "سامانه یکپارچه مدیریت ارتباط با مشتریان، نسخه‌ها، صندوق فروش و انبار داروخانه مهر",
  applicationName: "CRM داروخانه مهر",
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="text-slate-800 antialiased">
        <div className="flex min-h-screen flex-col lg:flex-row">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 py-6 lg:px-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
