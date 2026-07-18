import Link from "next/link";
import { apiGet, parseJsonArray, type ApiMarket } from "@/lib/api";
import { formatDate, formatVolume } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await apiGet<{ markets: ApiMarket[] }>("/api/markets");
  const markets = data?.markets ?? null;

  return (
    <div>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">热门预测市场</h1>
          <p className="mt-1 text-sm text-dim">行情与赔率实时来自 Polymarket，每分钟同步一次</p>
        </div>
      </div>

      {markets === null ? (
        <div className="rounded-xl border border-edge bg-card p-10 text-center text-dim">
          无法连接后端服务，请确认 backend 已启动
        </div>
      ) : markets.length === 0 ? (
        <div className="rounded-xl border border-edge bg-card p-10 text-center text-dim">
          行情同步中，请稍候刷新…（首次启动需要几秒钟从 Polymarket 拉取数据）
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {markets.map((m) => {
            const outcomes = parseJsonArray(m.outcomes);
            const prices = parseJsonArray(m.outcome_prices).map(Number);
            return (
              <Link
                key={m.id}
                href={`/market/${m.id}`}
                className="group rounded-xl border border-edge bg-card p-4 transition hover:border-dim"
              >
                <div className="flex gap-3">
                  {m.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                  )}
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 text-sm font-medium text-ink">{m.question}</h2>
                    <p className="mt-1 text-xs text-dim">
                      24h 量 {formatVolume(m.volume24hr)} · 截止 {formatDate(m.end_date)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  {outcomes.slice(0, 2).map((o, i) => {
                    const p = prices[i] ?? 0;
                    const bullish = i === 0;
                    return (
                      <span
                        key={o}
                        className={`flex-1 rounded-lg px-3 py-1.5 text-center text-sm font-semibold ${
                          bullish ? "bg-upbg text-up" : "bg-downbg text-down"
                        }`}
                      >
                        {o} {Math.round(p * 100)}%
                      </span>
                    );
                  })}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
