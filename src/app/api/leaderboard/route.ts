/**
 * /api/leaderboard/route.ts
 * ─────────────────────────────────────────────────────────────
 * GET /api/leaderboard
 *
 * Query params:
 *   timeframe  "24h" | "7d" | "30d" | "all"   (default "all")
 *   limit      number                           (default 50, max 100)
 *   page       number                           (default 1)
 *   bust       any                              (bypass cache for one request)
 *
 * Response shape:  LeaderboardResponse  (see src/types/leaderboard.ts)
 *
 * Caching logic:
 *   1. Check in-memory cache for this timeframe key
 *   2. If fresh → return immediately (fromCache: true)
 *   3. If stale or absent → scrape Bulkstats
 *   4. If scrape succeeds → update cache, return fresh data
 *   5. If scrape fails    → return stale cache (if any) with error note,
 *                           or fall back to mock data so the UI never breaks
 *
 * Headers:
 *   Cache-Control: public, s-maxage=30, stale-while-revalidate=60
 *   X-Cache: HIT | MISS
 *   X-Fetched-At: <ISO timestamp>
 */

import { NextRequest, NextResponse } from "next/server";
import { scrapeLeaderboard }         from "@/lib/scraper";
import { cacheGet, cacheSet, cacheIsStale, cacheKey } from "@/lib/cache";
import { MOCK_LEADERBOARD }          from "@/lib/leaderboard-mock";
import type {
  LeaderboardTimeframe,
  LeaderboardResponse,
} from "@/types/leaderboard";

// ─── Validation helpers ───────────────────────────────────────

const VALID_TIMEFRAMES: LeaderboardTimeframe[] = ["24h", "7d", "30d", "all"];
const MAX_LIMIT = 100;

function parseTimeframe(raw: string | null): LeaderboardTimeframe {
  if (raw && VALID_TIMEFRAMES.includes(raw as LeaderboardTimeframe)) {
    return raw as LeaderboardTimeframe;
  }
  return "all";
}

function parseLimit(raw: string | null): number {
  const n = parseInt(raw ?? "50", 10);
  return isNaN(n) || n < 1 ? 50 : Math.min(n, MAX_LIMIT);
}

function parsePage(raw: string | null): number {
  const n = parseInt(raw ?? "1", 10);
  return isNaN(n) || n < 1 ? 1 : n;
}

// ─── Route handler ────────────────────────────────────────────

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl;

  const timeframe = parseTimeframe(searchParams.get("timeframe"));
  const limit     = parseLimit(searchParams.get("limit"));
  const page      = parsePage(searchParams.get("page"));
  const bust      = searchParams.has("bust");

  const key      = cacheKey(timeframe);
  const cached   = cacheGet(key);
  const isFresh  = cached && !cacheIsStale(cached) && !bust;

  // ── Cache hit ────────────────────────────────────────────
  if (isFresh && cached) {
    const offset   = (page - 1) * limit;
    const pageData = cached.data.slice(offset, offset + limit);

    const body: LeaderboardResponse = {
      success:        true,
      data:           pageData,
      total:          cached.data.length,
      fetchedAt:      cached.fetchedAt,
      cacheExpiresAt: new Date(cached.expiresAt).toISOString(),
      fromCache:      true,
      timeframe,
    };

    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        "X-Cache":       "HIT",
        "X-Fetched-At":  cached.fetchedAt,
      },
    });
  }

  // ── Cache miss / stale — scrape live ─────────────────────
  const { traders, error, htmlBytes } = await scrapeLeaderboard(timeframe);

  // ── Scrape succeeded ─────────────────────────────────────
  if (traders.length > 0) {
    cacheSet(key, traders);

    const fresh     = cacheGet(key)!;
    const offset    = (page - 1) * limit;
    const pageData  = traders.slice(offset, offset + limit);

    const body: LeaderboardResponse = {
      success:        true,
      data:           pageData,
      total:          traders.length,
      fetchedAt:      fresh.fetchedAt,
      cacheExpiresAt: new Date(fresh.expiresAt).toISOString(),
      fromCache:      false,
      timeframe,
    };

    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        "X-Cache":       "MISS",
        "X-Fetched-At":  fresh.fetchedAt,
        "X-HTML-Bytes":  String(htmlBytes),
      },
    });
  }

  // ── Scrape failed — try stale cache ─────────────────────
  if (cached && cached.data.length > 0) {
    const offset   = (page - 1) * limit;
    const pageData = cached.data.slice(offset, offset + limit);

    const body: LeaderboardResponse = {
      success:    false,
      error:      error ?? "Scrape returned no data",
      staleData:  pageData,
      fetchedAt:  cached.fetchedAt,
    };

    return NextResponse.json(body, {
      status: 206, // Partial Content — stale data available
      headers: {
        "Cache-Control": "no-store",
        "X-Cache":       "STALE",
        "X-Error":       error ?? "scrape_empty",
      },
    });
  }

  // ── Hard failure — return mock data so UI never breaks ───
  console.error("[/api/leaderboard] Scrape failed, serving mock data:", error);

  const offset   = (page - 1) * limit;
  const pageData = MOCK_LEADERBOARD.slice(offset, offset + limit);

  const body: LeaderboardResponse = {
    success:    false,
    error:      error ?? "Scrape failed and no cache available — using mock data",
    staleData:  pageData,
  };

  return NextResponse.json(body, {
    status: 206,
    headers: {
      "Cache-Control": "no-store",
      "X-Cache":       "MOCK",
      "X-Error":       "scrape_failed_mock_fallback",
    },
  });
}
