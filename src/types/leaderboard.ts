/**
 * leaderboard.ts
 * Types for the Bulkstats leaderboard scraper pipeline.
 * Imported by the API route, scraper, cache layer, and frontend hook.
 */

// ─── Raw scraped row (exactly what HTML gives us) ─────────────
export interface ScrapedTrader {
  /** On-chain wallet address, e.g. "0x4f3a...c9e1" */
  address: string;
  /** Display name / label from the site, falls back to shortened address */
  label: string;
  /** Rank position as shown on page (1-indexed) */
  rank: number;
  /** Total PnL in USD — may be negative */
  pnlTotal: number;
  /** 24-hour PnL if the page exposes it, else null */
  pnl24h: number | null;
  /** 7-day PnL if the page exposes it, else null */
  pnl7d: number | null;
  /** Win-rate as 0–1 fraction, null if not available */
  winRate: number | null;
  /** Total trades count, null if not available */
  tradesCount: number | null;
  /** Total volume in USD, null if not available */
  volume: number | null;
}

// ─── Enriched trader (scraper output + derived fields) ────────
export interface LeaderboardTrader extends ScrapedTrader {
  /** Shortened wallet for display: "0x4f3a…c9e1" */
  shortAddress: string;
  /** Tier derived from rank / PnL */
  tier: "apex" | "elite" | "pro" | "retail";
  /** True if PnL is positive */
  isProfitable: boolean;
}

// ─── API response shapes ──────────────────────────────────────
export interface LeaderboardSuccess {
  success: true;
  data:         LeaderboardTrader[];
  total:        number;
  /** ISO timestamp of when the data was fetched */
  fetchedAt:    string;
  /** ISO timestamp when cache expires */
  cacheExpiresAt: string;
  /** True if this response was served from cache */
  fromCache:    boolean;
  /** Which timeframe was requested */
  timeframe:    LeaderboardTimeframe;
}

export interface LeaderboardError {
  success: false;
  error:   string;
  /** Stale cached data, if available, so the UI degrades gracefully */
  staleData?: LeaderboardTrader[];
  fetchedAt?: string;
}

export type LeaderboardResponse = LeaderboardSuccess | LeaderboardError;

// ─── Query params ─────────────────────────────────────────────
export type LeaderboardTimeframe = "24h" | "7d" | "30d" | "all";

export interface LeaderboardQuery {
  timeframe?: LeaderboardTimeframe;
  limit?:     number;   // default 50
  page?:      number;   // default 1
}

// ─── Cache entry (internal) ───────────────────────────────────
export interface CacheEntry {
  data:      LeaderboardTrader[];
  fetchedAt: string;
  expiresAt: number;   // Date.now() ms timestamp
}
