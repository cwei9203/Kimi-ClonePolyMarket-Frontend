import type { Metadata } from "next";
import "./globals.css";
import { getSessionUser } from "@/lib/api";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "ClonePolyMarket - 娱乐预测市场",
  description: "使用积分下注的 Polymarket 娱乐克隆，数据与赔率来自 Polymarket 公开 API",
};

export const dynamic = "force-dynamic";

// 首屏前根据 localStorage 设定亮/暗，默认暗色，避免闪烁
const themeInit = `try{var t=localStorage.getItem("cpm-theme");if(t==="light"){document.documentElement.classList.remove("dark")}else{document.documentElement.classList.add("dark")}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <html lang="zh-CN" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen">
        <Navbar user={user ? { username: user.username, points: user.points } : null} />
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
