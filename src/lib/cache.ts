/**
 * cache.ts
 * ─────────────────────────────────────────────────────────────
 * In-process cache for the leaderboard scraper.
 *
 * TTL:   30 seconds (configurable via LEADERBOARD_CACHE_TTL_MS)
 * Scope: single Node.js process (survives across requests in the same
 *        Next.js server instance, resets on cold start / deploy)
 *
 * Supports:
 *   - get(key)           → CacheEntry | null
 *   - set(key, data)     → void
 *   - isStale(entry)     → boolean
 *   - clear(key?)        → void (key omitted = wipe all)
 *   - stats()            → { size, keys }
 */

import type { CacheEntry, LeaderboardTrader } from "@/types/leaderboard";

// ─── Config ───────────────────────────────────────────────────

const DEFAULT_TTL_MS =
  Number(process.env.LEADERBOARD_CACHE_TTL_MS ?? 30_000);

// ─── Store ────────────────────────────────────────────────────
// Stored on `globalThis` so it survives Next.js hot-reload in dev.
// In production the module is a singleton anyway.

declare global {
  // eslint-disable-next-line no-var
  var __leaderboardCache: Map<string, CacheEntry> | undefined;
}

const store: Map<string, CacheEntry> =
  globalThis.__leaderboardCache ??
  (globalThis.__leaderboardCache = new Map());

// ─── Public API ───────────────────────────────────────────────

/**
 * Retrieve a cache entry by key.
 * Returns null if the key is absent (does NOT check staleness —
 * callers decide whether to serve stale data).
 */
export function cacheGet(key: string): CacheEntry | null {
  return store.get(key) ?? null;
}

/**
 * Write data into the cache.
 *
 * @param key     Cache key (e.g. "leaderboard:24h")
 * @param data    Array of enriched traders
 * @param ttlMs   Override TTL for this entry (default: DEFAULT_TTL_MS)
 */
export function cacheSet(
  key: string,
  data: LeaderboardTrader[],
  ttlMs: number = DEFAULT_TTL_MS,
): void {
  const now = Date.now();
  store.set(key, {
    data,
    fetchedAt:  new Date(now).toISOString(),
    expiresAt:  now + ttlMs,
  });
}

/**
 * Returns true when the entry exists but is past its TTL.
 * A fresh entry returns false. A missing key also returns false
 * (callers should check `cacheGet` first).
 */
export function cacheIsStale(entry: CacheEntry): boolean {
  return Date.now() > entry.expiresAt;
}

/**
 * Delete one entry, or wipe the entire cache when key is omitted.
 */
export function cacheClear(key?: string): void {
  if (key === undefined) {
    store.clear();
  } else {
    store.delete(key);
  }
}

/**
 * Diagnostic snapshot — useful for a /api/cache-stats debug endpoint.
 */
export function cacheStats(): { size: number; keys: string[] } {
  return { size: store.size, keys: [...store.keys()] };
}

/**
 * Build a canonical cache key from a timeframe string.
 */
export function cacheKey(timeframe: string): string {
  return `leaderboard:${timeframe}`;
}
