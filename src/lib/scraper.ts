/**
 * scraper.ts
 * ─────────────────────────────────────────────────────────────
 * Fetches and parses the Bulkstats leaderboard page.
 *
 * Strategy
 * ────────
 * Bulkstats renders a server-side HTML table.  We:
 *   1. GET the leaderboard URL with a realistic browser User-Agent
 *   2. Load the HTML into cheerio
 *   3. Walk the table rows, extracting address, name, PnL columns
 *   4. Parse $ / K / M / B suffixed numbers robustly
 *   5. Enrich each row (shortAddress, tier, isProfitable)
 *   6. Return a typed array — never throws, returns [] on hard failure
 *
 * Selector resilience
 * ───────────────────
 * The selectors below target structural patterns (table rows containing
 * wallet-address-shaped text) rather than brittle class names, so minor
 * CSS refactors on the target site won't break parsing.
 *
 * Fallback
 * ────────
 * If the live fetch fails for any reason (network, CORS, site down,
 * HTML structure changed) the function returns `{ traders: [], error }`.
 * The API route then decides whether to serve stale cache or mock data.
 */

import * as cheerio from "cheerio";
import type { LeaderboardTrader, ScrapedTrader, LeaderboardTimeframe } from "@/types/leaderboard";

// ─── Config ───────────────────────────────────────────────────

const BASE_URL = process.env.BULKSTATS_BASE_URL ?? "https://www.bulkstats.pro";

/** URL patterns per timeframe — update if the site adds new routes */
const TIMEFRAME_PATHS: Record<LeaderboardTimeframe, string> = {
  "24h": "/leaderboard?period=24h",
  "7d":  "/leaderboard?period=7d",
  "30d": "/leaderboard?period=30d",
  "all": "/leaderboard",
};

const FETCH_TIMEOUT_MS = 10_000;

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
    "AppleWebKit/537.36 (KHTML, like Gecko) " +
    "Chrome/124.0.0.0 Safari/537.36",
  "Accept":
    "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control":   "no-cache",
};

// ─── Scraper result type ──────────────────────────────────────

export interface ScrapeResult {
  traders: LeaderboardTrader[];
  error:   string | null;
  /** Raw HTML length — useful for debugging / detecting bot blocks */
  htmlBytes: number;
}

// ─── Number parser ────────────────────────────────────────────

/**
 * Parse "$1.24M", "-$88K", "1,234,567", "0.5B" → number.
 * Returns NaN on unrecognisable input.
 */
export function parsePnl(raw: string): number {
  if (!raw) return NaN;

  // Strip currency symbol, commas, whitespace
  let s = raw.replace(/[$,\s]/g, "").trim();

  // Handle explicit minus/plus that might appear after stripping $
  const negative = s.startsWith("-") || s.startsWith("(");
  s = s.replace(/^[-+(]|[)]/g, "");

  const multipliers: Record<string, number> = {
    k: 1_000,
    m: 1_000_000,
    b: 1_000_000_000,
  };

  const suffix = s.slice(-1).toLowerCase();
  const mult = multipliers[suffix] ?? 1;
  const numeric = parseFloat(mult > 1 ? s.slice(0, -1) : s);

  if (isNaN(numeric)) return NaN;
  return negative ? -(numeric * mult) : numeric * mult;
}

/**
 * Parse a percentage string "72.4%" → 0.724.
 */
export function parsePct(raw: string): number {
  const n = parseFloat(raw.replace(/[%\s]/g, ""));
  return isNaN(n) ? NaN : n / 100;
}

// ─── Address helpers ──────────────────────────────────────────

const ADDRESS_RE = /0x[a-fA-F0-9]{10,}/;

/** Shorten 0x4f3abc...c9e12d → 0x4f3a…c9e1 */
export function shortenAddress(address: string): string {
  if (address.length < 12) return address;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/** Infer tier from rank */
function rankToTier(rank: number): LeaderboardTrader["tier"] {
  if (rank <= 2)  return "apex";
  if (rank <= 10) return "elite";
  if (rank <= 30) return "pro";
  return "retail";
}

// ─── HTML parser ─────────────────────────────────────────────

/**
 * Parse a cheerio-loaded HTML document into scraped trader rows.
 *
 * We look for <tr> elements that contain either:
 *   a) an element with text matching a 0x wallet address, or
 *   b) common leaderboard column patterns (rank number + dollar amounts)
 *
 * Column order mapping (best-guess for Bulkstats, adjust if changed):
 *   [0] rank  [1] wallet/name  [2] pnl_total  [3] pnl_24h  [4] pnl_7d
 *   [5] win_rate  [6] trades  [7] volume
 */
function parseLeaderboardHtml(html: string): ScrapedTrader[] {
  const $ = cheerio.load(html);
  const traders: ScrapedTrader[] = [];

  // ── Strategy 1: standard <table> ─────────────────────────
  // Find the leaderboard table — prefer one that has wallet-address cells
  let $rows = $("table tbody tr, table tr").filter((_i, el) => {
    const text = $(el).text();
    return ADDRESS_RE.test(text) || /^\s*\d+\s/.test(text);
  });

  // ── Strategy 2: if no table, look for list / card rows ───
  if ($rows.length === 0) {
    $rows = $("[class*='row'], [class*='trader'], [class*='leaderboard'] > *").filter(
      (_i, el) => ADDRESS_RE.test($(el).text()),
    );
  }

  $rows.each((i, el) => {
    const $cells = $(el).find("td, th, [class*='cell'], [class*='col']");
    const cellTexts = $cells
      .map((_j, cell) => $(cell).text().replace(/\s+/g, " ").trim())
      .get();

    if (cellTexts.length < 2) return; // skip header / spacer rows

    // ── Locate the address cell ───────────────────────────
    let address = "";
    let label   = "";
    let addressCellIdx = -1;

    for (let ci = 0; ci < cellTexts.length; ci++) {
      const match = cellTexts[ci].match(ADDRESS_RE);
      if (match) {
        address = match[0];
        addressCellIdx = ci;
        // Label is either a separate preceding cell or text before the address
        label = cellTexts[ci].replace(address, "").trim() ||
                (ci > 0 ? cellTexts[ci - 1] : "");
        break;
      }
    }

    if (!address) return; // no wallet found in this row — skip

    // ── Extract rank ──────────────────────────────────────
    const rankRaw = cellTexts[0];
    const rank =
      parseInt(rankRaw, 10) ||
      (traders.length + 1);

    // ── Extract PnL columns ───────────────────────────────
    // Heuristic: cells containing "$" or "K"/"M"/"B" suffixes are PnL
    const dollarCells = cellTexts.filter(
      (t, ci) => ci !== addressCellIdx && /[$\d]/.test(t) && /[KMB$]|^\d/.test(t),
    );

    const pnlTotal = dollarCells[0] ? parsePnl(dollarCells[0]) : NaN;
    const pnl24h   = dollarCells[1] ? parsePnl(dollarCells[1]) : NaN;
    const pnl7d    = dollarCells[2] ? parsePnl(dollarCells[2]) : NaN;

    // ── Win rate ──────────────────────────────────────────
    const pctCell = cellTexts.find(t => t.includes("%"));
    const winRate = pctCell ? parsePct(pctCell) : NaN;

    // ── Trades count ──────────────────────────────────────
    const tradesCell = cellTexts.find(t => /^\d+$/.test(t.trim()) && parseInt(t, 10) > 0);
    const tradesCount = tradesCell ? parseInt(tradesCell, 10) : NaN;

    // ── Volume ────────────────────────────────────────────
    const volumeCell = dollarCells[3] ?? dollarCells[dollarCells.length - 1];
    const volume = volumeCell && volumeCell !== dollarCells[0] ? parsePnl(volumeCell) : NaN;

    traders.push({
      address,
      label: label || shortenAddress(address),
      rank,
      pnlTotal: isNaN(pnlTotal) ? 0        : pnlTotal,
      pnl24h:   isNaN(pnl24h)   ? null      : pnl24h,
      pnl7d:    isNaN(pnl7d)    ? null      : pnl7d,
      winRate:  isNaN(winRate)   ? null      : winRate,
      tradesCount: isNaN(tradesCount) ? null : tradesCount,
      volume:   isNaN(volume)   ? null       : volume,
    });
  });

  return traders;
}

// ─── Enrichment ───────────────────────────────────────────────

function enrich(raw: ScrapedTrader): LeaderboardTrader {
  return {
    ...raw,
    shortAddress: shortenAddress(raw.address),
    tier:         rankToTier(raw.rank),
    isProfitable: raw.pnlTotal > 0,
  };
}

// ─── Main scrape function ────────────────────────────────────

export async function scrapeLeaderboard(
  timeframe: LeaderboardTimeframe = "all",
): Promise<ScrapeResult> {
  const path = TIMEFRAME_PATHS[timeframe] ?? TIMEFRAME_PATHS.all;
  const url  = `${BASE_URL}${path}`;

  let html = "";

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const response = await fetch(url, {
      headers: REQUEST_HEADERS,
      signal:  controller.signal,
      // Next.js fetch cache — bypass to always get fresh HTML
      cache: "no-store",
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return {
        traders:   [],
        error:     `HTTP ${response.status} ${response.statusText} from ${url}`,
        htmlBytes: 0,
      };
    }

    html = await response.text();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      traders:   [],
      error:     `Fetch failed: ${message}`,
      htmlBytes: 0,
    };
  }

  try {
    const raw     = parseLeaderboardHtml(html);
    const traders = raw.map(enrich);

    return {
      traders,
      error:     traders.length === 0 ? "Parsed 0 rows — HTML structure may have changed" : null,
      htmlBytes: html.length,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      traders:   [],
      error:     `Parse failed: ${message}`,
      htmlBytes: html.length,
    };
  }
}
