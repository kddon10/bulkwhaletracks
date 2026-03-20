/**
 * analyzeTrader.ts
 * ─────────────────────────────────────────────────────────────
 * Analyzes raw trader statistics and returns behavioral insights,
 * a classification label, and a short human-readable insight string.
 *
 * Used by the Whale Profile center panel and the leaderboard tier badges.
 */

// ─── Types ────────────────────────────────────────────────────

export interface TraderInput {
  /** Total number of closed trades */
  tradesCount: number;
  /** Realized PnL in USD (can be negative) */
  totalPnl: number;
  /** Number of winning trades */
  wins: number;
  /** Number of losing trades */
  losses: number;
  /** Mean leverage used across all trades (e.g. 8.4 = 8.4x) */
  avgLeverage: number;
}

export type TraderClass =
  | "Safe Trader"
  | "Sniper"
  | "Degenerate"
  | "Momentum Chaser";

export interface TraderInsight {
  /** 0–1 ratio, e.g. 0.72 = 72% win rate */
  winRate: number;
  /** Formatted string, e.g. "72.0%" */
  winRateLabel: string;
  /** Raw avgLeverage echoed from input */
  avgLeverage: number;
  /** Formatted string, e.g. "8.4x" */
  avgLeverageLabel: string;
  /** Behavioral archetype */
  classification: TraderClass;
  /** One-line human-readable summary */
  insight: string;
  /** 0–100 composite "edge score" for UI progress bars */
  edgeScore: number;
  /** Risk level for badge coloring */
  riskLevel: "low" | "medium" | "high" | "extreme";
  /** Underlying metric breakdowns for transparency */
  metrics: {
    consistency: number;   // 0–1  (how far win rate deviates from coin-flip)
    aggression:  number;   // 0–1  (leverage-driven risk appetite)
    proficiency: number;   // 0–1  (PnL per trade normalized)
    activity:    number;   // 0–1  (trades-per-session proxy)
  };
}

// ─── Constants ────────────────────────────────────────────────

const LEVERAGE_THRESHOLDS = {
  safe:     5,    // ≤ 5x  → conservative
  moderate: 12,   // ≤ 12x → moderate
  high:     20,   // ≤ 20x → high risk
                  // > 20x → extreme / degen
} as const;

const WIN_RATE_THRESHOLDS = {
  sniper:    0.70, // ≥ 70%  → surgical precision
  solid:     0.55, // ≥ 55%  → reliable edge
  coin_flip: 0.45, // ≥ 45%  → roughly random
                   // < 45%  → consistent loser
} as const;

// ─── Helpers ─────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// ─── Core function ────────────────────────────────────────────

/**
 * Analyze a trader's statistics and return behavioral insights.
 *
 * Classification priority (first match wins):
 *   1. Sniper          — ≥70% WR + ≤12x lev + profitable
 *   2. Degenerate      — >12x lev + (low WR or losing)
 *   3. Degenerate      — >12x lev + profitable (risky even when winning)
 *   4. Momentum Chaser — >200 trades + ≥55% WR + profitable + ≤12x lev
 *   5. Safe Trader     — ≤5x lev + ≥45% WR + profitable
 *   6. Degenerate      — unprofitable + <45% WR
 *   7. Momentum Chaser — >200 trades + <55% WR (overtrading)
 *   8. Safe Trader     — catch-all
 *
 * @example
 * const result = analyzeTrader({
 *   tradesCount: 90,
 *   totalPnl: 420_000,
 *   wins: 72,
 *   losses: 18,
 *   avgLeverage: 6.0,
 * });
 * // result.classification → "Sniper"
 * // result.insight        → "Elite precision — few trades, nearly all winners"
 */
export function analyzeTrader(input: TraderInput): TraderInsight {
  const { tradesCount, totalPnl, wins, losses, avgLeverage } = input;

  // ── Guard: prevent division by zero ──────────────────────
  const totalTrades = wins + losses;
  if (totalTrades === 0 || tradesCount <= 0) {
    return {
      winRate: 0,
      winRateLabel: "0.0%",
      avgLeverage: round2(avgLeverage),
      avgLeverageLabel: `${avgLeverage.toFixed(1)}x`,
      classification: "Safe Trader",
      insight: "Insufficient data to analyze",
      edgeScore: 0,
      riskLevel: "low",
      metrics: { consistency: 0, aggression: 0, proficiency: 0, activity: 0 },
    };
  }

  // ── Derived ratios ────────────────────────────────────────

  const winRate = clamp(wins / totalTrades, 0, 1);

  /**
   * Consistency: reward win rates far from 50/50 in either direction.
   * 100% or 0% wins → 1.0 | 50% wins → 0.0
   */
  const consistency = clamp(Math.abs(winRate - 0.5) * 2, 0, 1);

  /**
   * Aggression: normalized leverage. >20x → 1.0 | 1x → ~0.0
   */
  const aggression = clamp((avgLeverage - 1) / 24, 0, 1);

  /**
   * Proficiency: PnL per trade vs $5K benchmark. Clamped 0–1.
   */
  const pnlPerTrade = totalPnl / totalTrades;
  const proficiency = clamp(pnlPerTrade / 5_000, 0, 1);

  /**
   * Activity: 500+ trades → 1.0 (uses tradesCount for all-time context).
   */
  const activity = clamp(tradesCount / 500, 0, 1);

  const metrics = {
    consistency: round2(consistency),
    aggression:  round2(aggression),
    proficiency: round2(proficiency),
    activity:    round2(activity),
  };

  // ── Edge score (0–100 composite) ─────────────────────────
  const aggressionPenalty = Math.max(0, aggression - 0.4) * 0.5;
  const edgeRaw =
    proficiency  * 0.45 +
    consistency  * 0.35 +
    activity     * 0.20 -
    aggressionPenalty;

  const edgeScore = Math.round(clamp(edgeRaw, 0, 1) * 100);

  // ── Risk level ───────────────────────────────────────────
  const riskLevel: TraderInsight["riskLevel"] =
    avgLeverage <= LEVERAGE_THRESHOLDS.safe     ? "low"
    : avgLeverage <= LEVERAGE_THRESHOLDS.moderate ? "medium"
    : avgLeverage <= LEVERAGE_THRESHOLDS.high     ? "high"
    : "extreme";

  // ── Flags ────────────────────────────────────────────────
  const isHighLeverage  = avgLeverage > LEVERAGE_THRESHOLDS.moderate;
  const isLowWinRate    = winRate < WIN_RATE_THRESHOLDS.coin_flip;
  const isSolidWinRate  = winRate >= WIN_RATE_THRESHOLDS.solid;
  const isSniperWinRate = winRate >= WIN_RATE_THRESHOLDS.sniper;
  const isProfitable    = totalPnl > 0;
  const isHighActivity  = tradesCount > 200;

  // ── Classification (priority ladder) ────────────────────
  let classification: TraderClass;
  let insight: string;

  if (isSniperWinRate && !isHighLeverage && isProfitable) {
    // Surgical precision: high WR + controlled risk + positive PnL
    classification = "Sniper";
    insight = winRate >= 0.80
      ? "Elite precision — few trades, nearly all winners"
      : "Consistent edge with controlled risk";

  } else if (isHighLeverage && (isLowWinRate || !isProfitable)) {
    // High leverage compounding poor results — textbook degen
    classification = "Degenerate";
    insight = avgLeverage > LEVERAGE_THRESHOLDS.high
      ? "Extreme leverage, high volatility, inconsistent performance"
      : "High leverage offsetting a weak win rate";

  } else if (isHighLeverage && isProfitable) {
    // High leverage but still making money — degen territory even when winning
    classification = "Degenerate";
    insight = isSolidWinRate
      ? "High leverage with positive results — risky but working for now"
      : "Profitable despite low win rate — leverage amplifying select wins";

  } else if (isHighActivity && isSolidWinRate && isProfitable && !isHighLeverage) {
    // Lots of trades, consistent winners, low-to-moderate leverage → trend follower
    classification = "Momentum Chaser";
    insight = "Rides trends aggressively — strong in bull markets";

  } else if (avgLeverage <= LEVERAGE_THRESHOLDS.safe && winRate >= WIN_RATE_THRESHOLDS.coin_flip && isProfitable) {
    // Conservative, profitable, controlled → the safe archetype
    classification = "Safe Trader";
    insight = isSolidWinRate
      ? "Disciplined risk management, steady compounding"
      : "Conservative approach, slim but positive edge";

  } else if (!isProfitable && isLowWinRate) {
    // Losing money and low win rate → clear negative signal
    classification = "Degenerate";
    insight = "Losses outpace wins — strategy needs rethinking";

  } else if (isHighActivity && !isSolidWinRate) {
    // High frequency without the edge to back it up → overtrading
    classification = "Momentum Chaser";
    insight = "Overtrading — frequency not translating to consistent profit";

  } else {
    // Catch-all: mixed or ambiguous profile
    classification = "Safe Trader";
    insight = isProfitable
      ? "Balanced trader — no dominant edge, but staying profitable"
      : "Mixed results — refining strategy over time";
  }

  return {
    winRate:          round2(winRate),
    winRateLabel:     `${(winRate * 100).toFixed(1)}%`,
    avgLeverage:      round2(avgLeverage),
    avgLeverageLabel: `${avgLeverage.toFixed(1)}x`,
    classification,
    insight,
    edgeScore,
    riskLevel,
    metrics,
  };
}

// ─── Batch helper ─────────────────────────────────────────────

/**
 * Analyze an array of traders and attach insights to each.
 * Useful for leaderboard ranking or bulk processing.
 */
export function analyzeTraders<T extends TraderInput>(
  traders: T[]
): (T & { insight: TraderInsight })[] {
  return traders.map((t) => ({ ...t, insight: analyzeTrader(t) }));
}

// ─── Classification metadata ──────────────────────────────────

export const CLASSIFICATION_META: Record<
  TraderClass,
  { color: string; bgColor: string; borderColor: string; symbol: string; description: string }
> = {
  "Safe Trader": {
    color:       "text-brand",
    bgColor:     "bg-brand/10",
    borderColor: "border-brand/25",
    symbol:      "◈",
    description: "Consistent, low-risk approach with steady compounding.",
  },
  "Sniper": {
    color:       "text-bull",
    bgColor:     "bg-bull/10",
    borderColor: "border-bull/25",
    symbol:      "◎",
    description: "High win rate, precise entries, controlled risk.",
  },
  "Degenerate": {
    color:       "text-bear",
    bgColor:     "bg-bear/10",
    borderColor: "border-bear/25",
    symbol:      "◆",
    description: "Excessive leverage or poor risk management.",
  },
  "Momentum Chaser": {
    color:       "text-warn",
    bgColor:     "bg-warn/10",
    borderColor: "border-warn/25",
    symbol:      "▲",
    description: "High-frequency trader riding trends, variable results.",
  },
};
