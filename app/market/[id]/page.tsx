import { notFound } from "next/navigation";
import { apiGet, getSessionUser, parseJsonArray, type ApiMarket } from "@/lib/api";
import { formatDate, formatVolume, pricePercent } from "@/lib/format";
import BetPanel from "./BetPanel";

export const dynamic = "force-dynamic";

export default async function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [marketData, user] = await Promise.all([
    apiGet<{ market: ApiMarket }>(`/api/markets/${id}`),
    getSessionUser(),
  ]);
  if (!marketData) notFound();
  const market = marketData.market;

  const outcomes = parseJsonArray(market.outcomes);
  const prices = parseJsonArray(market.outcome_prices).map(Number);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="flex items-start gap-4">
          {market.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={market.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
          )}
          <div>
            {market.event_title && <p className="text-xs text-dim">{market.event_title}</p>}
            <h1 className="text-lg font-bold text-ink">{market.question}</h1>
            <p className="mt-1 text-sm text-dim">
              总成交量 {formatVolume(market.volume)} · 24h {formatVolume(market.volume24hr)} · 截止{" "}
              {formatDate(market.end_date)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {outcomes.map((o, i) => {
            const p = prices[i] ?? 0;
            const isWinner = market.resolved && market.winning_outcome === o;
            return (
              <div
                key={o}
                className={`rounded-xl border p-4 ${
                  isWinner ? "border-up bg-upbg" : "border-edge bg-card"
                }`}
              >
                <div className="text-sm text-dim">{o}</div>
                <div className="mt-1 text-2xl font-bold text-ink">{pricePercent(p)}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-edge">
                  <div
                    className={`h-full ${i === 0 ? "bg-up" : "bg-down"}`}
                    style={{ width: `${Math.round(p * 100)}%` }}
                  />
                </div>
                {isWinner && <div className="mt-2 text-xs font-medium text-up">✓ 已获胜结算</div>}
              </div>
            );
          })}
        </div>

        {market.description && (
          <div className="mt-6 rounded-xl border border-edge bg-card p-4">
            <h2 className="mb-2 text-sm font-semibold text-sub">市场规则</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-dim">
              {market.description.slice(0, 1500)}
            </p>
          </div>
        )}
      </div>

      <div>
        <BetPanel
          marketId={market.id}
          outcomes={outcomes}
          prices={prices}
          closed={market.closed}
          resolved={market.resolved}
          winningOutcome={market.winning_outcome}
          loggedIn={!!user}
          userPoints={user?.points ?? 0}
        />
      </div>
    </div>
  );
}
