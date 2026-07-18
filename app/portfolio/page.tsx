import Link from "next/link";
import { redirect } from "next/navigation";
import { apiGet, getSessionUser, type ApiBet } from "@/lib/api";
import { formatDateTime, formatPoints, pricePercent } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<ApiBet["status"], { text: string; cls: string }> = {
  open: { text: "待结算", cls: "bg-accentbg text-accent" },
  won: { text: "已获胜", cls: "bg-upbg text-up" },
  lost: { text: "未押中", cls: "bg-edge text-dim" },
  refunded: { text: "已退款", cls: "bg-amber-500/15 text-amber-500" },
};

export default async function PortfolioPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const data = await apiGet<{ bets: ApiBet[] }>("/api/bets");
  const bets = data?.bets ?? [];

  const openBets = bets.filter((b) => b.status === "open");
  const settledBets = bets.filter((b) => b.status !== "open");
  const openStake = openBets.reduce((s, b) => s + b.stake, 0);

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-ink">我的注单</h1>
      <p className="mb-5 text-sm text-dim">
        可用积分 <span className="font-mono text-up">{formatPoints(user.points)}</span>
        {openBets.length > 0 && (
          <>
            {" "}· 待结算 {openBets.length} 笔（共投入 {formatPoints(openStake)} 分）
          </>
        )}
      </p>

      {bets.length === 0 ? (
        <div className="rounded-xl border border-edge bg-card p-10 text-center text-dim">
          还没有注单，去<Link href="/" className="text-accent hover:underline">市场列表</Link>下第一注吧
        </div>
      ) : (
        <div className="space-y-6">
          {openBets.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-sub">待结算</h2>
              <div className="space-y-2">
                {openBets.map((b) => (
                  <Link
                    key={b.id}
                    href={`/market/${b.market_id}`}
                    className="block rounded-xl border border-edge bg-card p-4 hover:border-dim"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{b.market_question}</p>
                        <p className="mt-1 text-xs text-dim">
                          {formatDateTime(b.created_at)} 下注 · 买入价 {pricePercent(b.price)}
                          {b.current_price !== null && ` · 现价 ${pricePercent(b.current_price)}`}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-semibold ${
                            b.outcome_index === 0 ? "bg-upbg text-up" : "bg-downbg text-down"
                          }`}
                        >
                          {b.outcome}
                        </span>
                        <p className="mt-1 text-xs text-dim">
                          投入 {formatPoints(b.stake)} → 押中得{" "}
                          <span className="font-mono text-up">{formatPoints(Math.round(b.shares))}</span>
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {settledBets.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-sub">已结算</h2>
              <div className="space-y-2">
                {settledBets.map((b) => {
                  const s = STATUS_LABEL[b.status];
                  return (
                    <div key={b.id} className="rounded-xl border border-edge bg-card p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-sub">{b.market_question}</p>
                          <p className="mt-1 text-xs text-faint">
                            {formatDateTime(b.created_at)} 下注 · {b.outcome} @ {pricePercent(b.price)} · 结算于{" "}
                            {formatDateTime(b.settled_at)}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className={`rounded px-2 py-0.5 text-xs font-semibold ${s.cls}`}>{s.text}</span>
                          <p className="mt-1 text-xs text-dim">
                            投入 {formatPoints(b.stake)}
                            {b.payout > 0 && (
                              <>
                                {" "}→ 兑付 <span className="font-mono text-up">+{formatPoints(b.payout)}</span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
