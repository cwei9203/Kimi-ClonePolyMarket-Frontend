"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "注册失败");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("网络错误，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm">
      <h1 className="mb-6 text-center text-xl font-bold text-ink">注册</h1>
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-edge bg-card p-6">
        <div>
          <label className="text-xs text-dim">用户名（2-20 位，唯一）</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-edge bg-field px-3 py-2 text-ink outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="text-xs text-dim">密码（至少 4 位）</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={4}
            className="mt-1 w-full rounded-lg border border-edge bg-field px-3 py-2 text-ink outline-none focus:border-accent"
          />
        </div>
        {error && <p className="text-sm text-down">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-sky-600 py-2.5 font-semibold text-white hover:bg-sky-500 disabled:opacity-40"
        >
          {submitting ? "注册中…" : "注册并领取 10,000 积分"}
        </button>
        <p className="text-center text-sm text-dim">
          已有账号？<Link href="/login" className="text-accent hover:underline">直接登录</Link>
        </p>
        <p className="text-center text-xs text-faint">积分仅供娱乐，用完即止，不可充值</p>
      </form>
    </div>
  );
}
