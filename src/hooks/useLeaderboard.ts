"use client";

/**
 * useLeaderboard.ts
 * ─────────────────────────────────────────────────────────────
 * React hook that fetches from /api/leaderboard with:
 *   - automatic polling (default every 30s, matching server TTL)
 *   - loading / error / stale states
 *   - timeframe switching without flash
 *   - manual refetch / cache-bust
 *   - source metadata (fromCache, fetchedAt, isStale)
 *
 * Usage:
 *   const { traders, loading, error, isStale, refetch, setTimeframe } =
 *     useLeaderboard({ timeframe: "24h", limit: 20 });
 */

import { useState, useEffect, useCallback, useRef } from "react";
import type { LeaderboardTrader, LeaderboardTimeframe } from "@/types/leaderboard";

// ─── Options ──────────────────────────────────────────────────

export interface UseLeaderboardOptions {
  timeframe?:   LeaderboardTimeframe;
  limit?:       number;
  /** Polling interval in ms. Set to 0 to disable. Default: 30_000 */
  pollMs?:      number;
  /** Called whenever new data arrives */
  onUpdate?:    (traders: LeaderboardTrader[]) => void;
}

// ─── Return value ─────────────────────────────────────────────

export interface UseLeaderboardResult {
  traders:    LeaderboardTrader[];
  loading:    boolean;
  /** True on the very first load (no data yet) */
  initialLoad: boolean;
  /** Non-null when the last fetch failed */
  error:      string | null;
  /** True when we're showing data that's older than the cache TTL */
  isStale:    boolean;
  /** ISO string of when the current data was fetched */
  fetchedAt:  string | null;
  /** Whether current data came from server cache */
  fromCache:  boolean;
  /** Source indicator: "live" | "cache" | "stale" | "mock" */
  dataSource: "live" | "cache" | "stale" | "mock" | null;
  /** Total traders on the leaderboard (across all pages) */
  total:      number;
  timeframe:  LeaderboardTimeframe;
  setTimeframe: (tf: LeaderboardTimeframe) => void;
  /** Trigger an immediate refresh, optionally bypassing the server cache */
  refetch:    (bust?: boolean) => Promise<void>;
}

// ─── Hook ─────────────────────────────────────────────────────

export function useLeaderboard({
  timeframe:  initialTimeframe = "all",
  limit       = 50,
  pollMs      = 30_000,
  onUpdate,
}: UseLeaderboardOptions = {}): UseLeaderboardResult {

  const [timeframe,   setTimeframeState]  = useState<LeaderboardTimeframe>(initialTimeframe);
  const [traders,     setTraders]         = useState<LeaderboardTrader[]>([]);
  const [loading,     setLoading]         = useState(false);
  const [initialLoad, setInitialLoad]     = useState(true);
  const [error,       setError]           = useState<string | null>(null);
  const [isStale,     setIsStale]         = useState(false);
  const [fetchedAt,   setFetchedAt]       = useState<string | null>(null);
  const [fromCache,   setFromCache]       = useState(false);
  const [dataSource,  setDataSource]      = useState<UseLeaderboardResult["dataSource"]>(null);
  const [total,       setTotal]           = useState(0);

  const pollRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted    = useRef(true);
  const abortRef     = useRef<AbortController | null>(null);

  // ── Core fetch ───────────────────────────────────────────
  const fetchData = useCallback(async (
    tf: LeaderboardTimeframe,
    bust = false,
  ) => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      timeframe: tf,
      limit:     String(limit),
      ...(bust ? { bust: "1" } : {}),
    });

    try {
      const res = await fetch(`/api/leaderboard?${params}`, {
        signal: abortRef.current.signal,
      });

      if (!isMounted.current) return;

      const cacheHeader = res.headers.get("X-Cache") ?? "MISS";
      const json = await res.json();

      if (!isMounted.current) return;

      if (json.success) {
        const data: LeaderboardTrader[] = json.data;
        setTraders(data);
        setTotal(json.total ?? data.length);
        setFetchedAt(json.fetchedAt ?? null);
        setFromCache(json.fromCache ?? false);
        setIsStale(false);
        setDataSource(
          cacheHeader === "HIT"  ? "cache" :
          cacheHeader === "MISS" ? "live"  : "live"
        );
        onUpdate?.(data);
      } else {
        // Partial / degraded response
        const stale = json.staleData as LeaderboardTrader[] | undefined;
        if (stale && stale.length > 0) {
          setTraders(stale);
          setTotal(stale.length);
          setFetchedAt(json.fetchedAt ?? null);
          setIsStale(true);
          setDataSource(cacheHeader === "MOCK" ? "mock" : "stale");
          onUpdate?.(stale);
        }
        setError(json.error ?? "Unknown error");
      }
    } catch (err: unknown) {
      if (!isMounted.current) return;
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Fetch failed");
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setInitialLoad(false);
      }
    }
  }, [limit, onUpdate]);

  // ── Timeframe change ─────────────────────────────────────
  const setTimeframe = useCallback((tf: LeaderboardTimeframe) => {
    setTimeframeState(tf);
    setInitialLoad(true);
  }, []);

  // ── Manual refetch ───────────────────────────────────────
  const refetch = useCallback(async (bust = false) => {
    await fetchData(timeframe, bust);
  }, [fetchData, timeframe]);

  // ── Polling ──────────────────────────────────────────────
  useEffect(() => {
    isMounted.current = true;

    fetchData(timeframe);

    if (pollMs > 0) {
      const schedulePoll = () => {
        pollRef.current = setTimeout(async () => {
          if (!isMounted.current) return;
          await fetchData(timeframe);
          if (isMounted.current) schedulePoll();
        }, pollMs);
      };
      schedulePoll();
    }

    return () => {
      isMounted.current = false;
      if (pollRef.current) clearTimeout(pollRef.current);
      abortRef.current?.abort();
    };
  }, [timeframe, fetchData, pollMs]);

  return {
    traders,
    loading,
    initialLoad,
    error,
    isStale,
    fetchedAt,
    fromCache,
    dataSource,
    total,
    timeframe,
    setTimeframe,
    refetch,
  };
}
