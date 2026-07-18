import { apiGet, getSessionUser, type RankRow } from "@/lib/api";
import { formatPoints } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const [user, data] = await Promise.all([
    getSessionUser(),
    apiGet<{ rows: RankRow[] }>("/api/leaderboard"),
  ]);
  const rows = data?.rows ?? [];

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-ink">积分排行榜</h1>
      <p className="mb-5 text-sm text-dim">按当前可用积分排名（未结算的注单已扣除积分）</p>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-edge bg-card p-10 text-center text-dim">
          还没有用户，快来注册成为第一名
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-edge">
          <table className="w-full text-sm">
            <thead className="bg-card text-left text-xs text-dim">
              <tr>
                <th className="px-4 py-3 font-medium">排名</th>
                <th className="px-4 py-3 font-medium">用户</th>
                <th className="px-4 py-3 text-right font-medium">注单数</th>
                <th className="px-4 py-3 text-right font-medium">积分</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {rows.map((r, i) => {
                const isMe = user?.username.toLowerCase() === r.username.toLowerCase();
                return (
                  <tr key={r.username} className={isMe ? "bg-accentbg" : "bg-card"}>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          i === 0
                            ? "bg-amber-500/20 text-amber-500"
                            : i === 1
                              ? "bg-slate-400/20 text-slate-400"
                              : i === 2
                                ? "bg-orange-600/20 text-orange-500"
                                : "text-dim"
                        }`}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sub">
                      {r.username}
                      {isMe && <span className="ml-2 text-xs text-accent">（我）</span>}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-dim">{r.bet_count}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-up">
                      {formatPoints(r.points)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
