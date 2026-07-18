import { cookies } from "next/headers";

// 后端 API 地址（服务端调用用运行时环境变量，容器内指向 backend 服务名）
const API_BASE = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000";

export interface SessionUser {
  id: number;
  username: string;
  points: number;
}

export interface ApiMarket {
  id: string;
  question: string;
  slug: string | null;
  description: string | null;
  image: string | null;
  event_title: string | null;
  outcomes: string; // JSON array string
  outcome_prices: string; // JSON array string
  volume: number;
  volume24hr: number;
  liquidity: number;
  end_date: string | null;
  closed: boolean;
  resolved: boolean;
  winning_outcome: string | null;
  accepting_orders: boolean;
  updated_at: string;
}

export interface ApiBet {
  id: number;
  user_id: number;
  market_id: string;
  market_question: string;
  outcome: string;
  outcome_index: number;
  price: number;
  stake: number;
  shares: number;
  status: "open" | "won" | "lost" | "refunded";
  payout: number;
  created_at: string;
  settled_at: string | null;
  current_price: number | null;
}

export interface RankRow {
  username: string;
  points: number;
  bet_count: number;
}

/** 服务端调用后端 API，自动带上当前请求的 cookie */
export async function apiGet<T>(path: string): Promise<T | null> {
  try {
    const store = await cookies();
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { cookie: store.toString() },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const data = await apiGet<{ user: SessionUser }>("/api/auth/me");
  return data?.user ?? null;
}

export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}
