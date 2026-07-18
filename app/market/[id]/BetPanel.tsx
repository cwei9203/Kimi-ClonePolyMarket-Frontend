"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPoints, pricePercent } from "@/lib/format";

interface Props {
  marketId: string;
  outcomes: string[];
  prices: number[];
  closed: boolean;
  resolved: boolean;
  winningOutcome: string | null;
  loggedIn: boolean;
  userPoints: number;
}

export default function BetPanel({
  marketId,
  outcomes,
  prices,
  closed,
  resolved,
  winningOutcome,
  loggedIn,
  userPoints,
}: Props) {
  const router = useRouter();
  const [outcomeIndex, setOutcomeIndex] = useState(0);
  const [stakeInput, setStakeInput] = useState("100");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const stake = parseInt(stakeInput, 10);
  const stakeValid = Number.isInteger(stake) && stake >= 1;
  const price = prices[outcomeIndex] ?? 0;
  const shares = stakeValid && price > 0 ? stake / price : 0;

  async function submit() {
    if (!stakeValid || submitting) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/bets", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ marketId, outcomeIndex, stake }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "下注失败" });
      } else {
        setMessage({
          type: "ok",
          text: `下注成功！以 ${pricePercent(data.bet.price)} 买入 ${data.bet.shares} 份「${data.bet.outcome}」，押中可兑付 ${formatPoints(data.bet.potentialPayout)} 分`,
        });
        router.refresh();
      }
    } catch {
      setMessage({ type: "err", text: "网络错误，请重试" });
    } finally {
      setSubmitting(false);
    }
  }

  if (resolved) {
    return (
      <div className="rounded-xl border border-edge bg-card p-5 text-sm text-dim">
        该市场已结算
        {winningOutcome && winningOutcome !== "__refund__" ? `，获胜选项：「${winningOutcome}」` : "（退款）"}。
      </div>
    );
  }

  if (closed) {
    return (
      <div className="rounded-xl border border-edge bg-card p-5 text-sm text-dim">
        该市场已关闭，等待 Polymarket 公布结果后自动结算。
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="rounded-xl border border-edge bg-card p-5 text-center">
        <p className="text-sm text-dim">登录后即可使用积分下注</p>
        <div className="mt-3 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-lg border border-edge px-4 py-2 text-sm text-sub hover:border-dim"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500"
          >
            注册领 10,000 分
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-edge bg-card p-5">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">下注</span>
        <span className="text-dim">
          余额 <span className="font-mono text-up">{formatPoints(userPoints)}</span> 分
        </span>
      </div>

      <div className="flex gap-2">
        {outcomes.map((o, i) => (
          <button
            key={o}
            onClick={() => setOutcomeIndex(i)}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
              outcomeIndex === i
                ? i === 0
                  ? "border-up bg-upbg text-up"
                  : "border-down bg-downbg text-down"
                : "border-edge text-dim hover:border-dim"
            }`}
          >
            {o} {pricePercent(prices[i] ?? 0)}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <label className="text-xs text-dim">投入积分</label>
        <input
          type="number"
          min={1}
          step={1}
          value={stakeInput}
          onChange={(e) => setStakeInput(e.target.value)}
          className="mt-1 w-full rounded-lg border border-edge bg-field px-3 py-2 font-mono text-ink outline-none focus:border-accent"
        />
        <div className="mt-2 flex gap-2">
          {[100, 500, 1000].map((v) => (
            <button
              key={v}
              onClick={() => setStakeInput(String(v))}
              className="rounded-md border border-edge px-2 py-1 text-xs text-dim hover:border-dim"
            >
              {v}
            </button>
          ))}
          <button
            onClick={() => setStakeInput(String(userPoints))}
            className="rounded-md border border-edge px-2 py-1 text-xs text-dim hover:border-dim"
          >
            全部
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-1 rounded-lg bg-base p-3 text-sm">
        <div className="flex justify-between text-dim">
          <span>当前赔率（买入价）</span>
          <span className="font-mono text-ink">{pricePercent(price)}</span>
        </div>
        <div className="flex justify-between text-dim">
          <span>可获得份额</span>
          <span className="font-mono text-ink">{shares.toFixed(2)} 份</span>
        </div>
        <div className="flex justify-between text-dim">
          <span>押中兑付</span>
          <span className="font-mono text-up">{formatPoints(Math.round(shares))} 分</span>
        </div>
      </div>

      {message && (
        <div
          className={`mt-3 rounded-lg p-3 text-sm ${
            message.type === "ok" ? "bg-upbg text-up" : "bg-downbg text-down"
          }`}
        >
          {message.text}
        </div>
      )}

      <button
        onClick={submit}
        disabled={!stakeValid || submitting || stake > userPoints}
        className="mt-4 w-full rounded-lg bg-sky-600 py-2.5 font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submitting ? "提交中…" : stake > userPoints ? "余额不足" : "确认下注"}
      </button>
      <p className="mt-2 text-center text-xs text-faint">按 Polymarket 实时价格成交；积分仅供娱乐，不可充值</p>
    </div>
  );
}
