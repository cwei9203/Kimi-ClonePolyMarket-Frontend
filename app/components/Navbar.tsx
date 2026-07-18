"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPoints } from "@/lib/format";
import ThemeToggle from "./ThemeToggle";

export default function Navbar({ user }: { user: { username: string; points: number } | null }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-10 border-b border-edge bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-ink">
          Clone<span className="text-accent">Poly</span>Market
        </Link>
        <nav className="flex items-center gap-4 text-sm text-dim">
          <Link href="/" className="hover:text-ink">
            市场
          </Link>
          <Link href="/leaderboard" className="hover:text-ink">
            排行榜
          </Link>
          {user && (
            <Link href="/portfolio" className="hover:text-ink">
              我的注单
            </Link>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="rounded-full bg-upbg px-3 py-1 font-mono text-up">
                {formatPoints(user.points)} 分
              </span>
              <span className="text-sub">{user.username}</span>
              <button onClick={logout} className="text-dim hover:text-ink">
                退出
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sub hover:text-ink">
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-sky-600 px-3 py-1.5 font-medium text-white hover:bg-sky-500"
              >
                注册领 10,000 分
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
