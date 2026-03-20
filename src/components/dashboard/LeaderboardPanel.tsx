"use client";

/**
 * LeaderboardPanel.tsx
 * ─────────────────────────────────────────────────────────────
 * Whale leaderboard connected to /api/leaderboard.
 * Drops in as a direct replacement for the mock WhaleLeaderboard.
 *
 * Props:
 *   onSelectTrader(trader) — fires when a row is clicked
 *   selectedAddress        — controlled selected wallet address
 */

import { useState } from "react";
import { RefreshCw, Wifi, WifiOff, AlertCircle, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import type { LeaderboardTrader, LeaderboardTimeframe } from "@/types/leaderboard";

// ─── Props ────────────────────────────────────────────────────

interface LeaderboardPanelProps {
  onSelectTrader?: (trader: LeaderboardTrader) => void;
  selectedAddress?: string;
}

// ─── Helpers ─────────────────────────────────────────────────

function fmt$(n: number, showSign = true): string {
  const abs  = Math.abs(n);
  const sign = showSign ? (n >= 0 ? "+" : "−") : "";
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${Math.round(abs / 1e3)}K`;
  return `${sign}$${abs}`;
}

// ─── Sub-components ───────────────────────────────────────────

function TierBadge({ tier }: { tier: LeaderboardTrader["tier"] }) {
  const styles: Record<LeaderboardTrader["tier"], string> = {
    apex:   "bg-brand/10 text-brand border-brand/25",
    elite:  "bg-bull/10  text-bull  border-bull/25",
    pro:    "bg-warn/10  text-warn  border-warn/25",
    retail: "bg-bg-overlay text-text-muted border-bg-border",
  };
  return (
    <span className={cn(
      "inline-flex items-center px-1.5 py-px rounded text-[8px] font-mono font-bold tracking-wider border uppercase",
      styles[tier],
    )}>
      {tier}
    </span>
  );
}

function RankCell({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-[15px] leading-none">◆</span>;
  if (rank === 2) return <span className="text-[14px] leading-none text-text-secondary">◈</span>;
  if (rank === 3) return <span className="text-[14px] leading-none" style={{ color: "#8B5E3C" }}>◎</span>;
  return <span className="font-mono text-[12px] text-text-muted tabular-nums">{rank}</span>;
}

function SkeletonRow() {
  return (
    <div className="grid grid-cols-[32px_1fr_56px_80px] items-center gap-3 px-4 py-3 border-b border-bg-border">
      <div className="skeleton w-5 h-4 rounded" />
      <div className="flex flex-col gap-1.5">
        <div className="skeleton h-3 w-28 rounded" />
        <div className="skeleton h-2.5 w-20 rounded" />
      </div>
      <div className="skeleton h-3 w-10 rounded ml-auto" />
      <div className="skeleton h-3 w-14 rounded ml-auto" />
    </div>
  );
}

function StatusBar({
  dataSource, isStale, fetchedAt, loading, error, onRefresh,
}: {
  dataSource: string | null;
  isStale: boolean;
  fetchedAt: string | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}) {
  const sourceLabel =
    dataSource === "live"  ? { text: "LIVE",  cls: "text-bull" } :
    dataSource === "cache" ? { text: "CACHED", cls: "text-brand" } :
    dataSource === "stale" ? { text: "STALE", cls: "text-warn" } :
    dataSource === "mock"  ? { text: "MOCK",  cls: "text-warn" } :
    { text: "—", cls: "text-text-muted" };

  const age = fetchedAt
    ? Math.round((Date.now() - new Date(fetchedAt).getTime()) / 1000) + "s ago"
    : null;

  return (
    <div className="flex items-center justify-between px-4 py-1.5 bg-bg-elevated border-b border-bg-border">
      <div className="flex items-center gap-2">
        {error ? (
          <AlertCircle className="w-3 h-3 text-warn" />
        ) : dataSource === "live" ? (
          <Wifi className="w-3 h-3 text-bull" />
        ) : dataSource === "mock" || isStale ? (
          <Database className="w-3 h-3 text-warn" />
        ) : (
          <Wifi className="w-3 h-3 text-brand" />
        )}
        <span className={cn("text-[9px] font-mono font-bold tracking-wider", sourceLabel.cls)}>
          {sourceLabel.text}
        </span>
        {age && (
          <span className="text-[9px] text-text-muted font-mono">{age}</span>
        )}
        {isStale && (
          <span className="text-[9px] text-warn font-mono">· data may be outdated</span>
        )}
      </div>
      <button
        onClick={onRefresh}
        disabled={loading}
        className="flex items-center gap-1 text-[9px] text-text-muted hover:text-brand transition-colors disabled:opacity-40 font-mono"
      >
        <RefreshCw className={cn("w-3 h-3", loading && "animate-spin")} />
        {loading ? "FETCHING..." : "REFRESH"}
      </button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────

export function LeaderboardPanel({
  onSelectTrader,
  selectedAddress,
}: LeaderboardPanelProps) {
  const [hoveredAddr, setHoveredAddr] = useState<string | null>(null);
  const [internalAddr, setInternalAddr] = useState<string | null>(null);

  const activeAddr = selectedAddress ?? internalAddr;

  const {
    traders, loading, initialLoad, error,
    isStale, fetchedAt, dataSource,
    timeframe, setTimeframe, refetch,
  } = useLeaderboard({ timeframe: "all", limit: 50, pollMs: 30_000 });

  const TIMEFRAMES: { key: LeaderboardTimeframe; label: string }[] = [
    { key: "all", label: "All time" },
    { key: "24h", label: "24h" },
    { key: "7d",  label: "7d"  },
    { key: "30d", label: "30d" },
  ];

  const handleSelect = (trader: LeaderboardTrader) => {
    setInternalAddr(trader.address);
    onSelectTrader?.(trader);
  };

  return (
    <div className="card flex flex-col h-full overflow-hidden">

      {/* Header */}
      <div className="px-4 pt-4 pb-0 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[11px] font-semibold text-text-primary tracking-wide">
            Whale Leaderboard
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-brand/10 text-brand border border-brand/20 font-mono">
              {traders.length > 0 ? traders.length : "—"} traders
            </span>
          </div>
        </div>

        {/* Timeframe filters */}
        <div className="flex gap-1.5 mb-3">
          {TIMEFRAMES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTimeframe(key)}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] border transition-all duration-100 font-mono",
                timeframe === key
                  ? "bg-bg-overlay text-text-primary border-bg-border"
                  : "text-text-secondary border-transparent hover:border-bg-border hover:text-text-primary",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Status bar */}
      <StatusBar
        dataSource={dataSource}
        isStale={isStale}
        fetchedAt={fetchedAt}
        loading={loading}
        error={error}
        onRefresh={() => refetch(true)}
      />

      {/* Column headers */}
      <div className="grid grid-cols-[32px_1fr_56px_80px] gap-3 px-4 py-2 bg-bg-elevated border-b border-bg-border flex-shrink-0">
        {["#", "Trader", "WR%", "PnL"].map((h) => (
          <span key={h} className={cn(
            "text-[10px] font-medium text-text-muted tracking-wider font-mono",
            (h === "WR%" || h === "PnL") && "text-right",
          )}>
            {h}
          </span>
        ))}
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto min-h-0 no-scrollbar">

        {/* Error banner */}
        {error && !initialLoad && (
          <div className="flex items-center gap-2 px-4 py-2 bg-warn/5 border-b border-warn/20">
            <AlertCircle className="w-3 h-3 text-warn flex-shrink-0" />
            <p className="text-[10px] text-warn leading-snug">{error}</p>
          </div>
        )}

        {/* Skeleton */}
        {initialLoad && loading && (
          Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
        )}

        {/* Rows */}
        {traders.map((trader, idx) => {
          const isSelected = trader.address === activeAddr;
          const isHovered  = trader.address === hoveredAddr;
          const pnlValue   = trader.pnlTotal;
          const wrPct      = trader.winRate != null
            ? `${(trader.winRate * 100).toFixed(1)}%`
            : "—";
          const wrColor    =
            trader.winRate == null ? "text-text-muted" :
            trader.winRate >= 0.70 ? "text-bull" :
            trader.winRate >= 0.55 ? "text-warn" : "text-bear";

          return (
            <div
              key={trader.address}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(trader)}
              onMouseEnter={() => setHoveredAddr(trader.address)}
              onMouseLeave={() => setHoveredAddr(null)}
              onKeyDown={(e) => e.key === "Enter" && handleSelect(trader)}
              className={cn(
                "grid grid-cols-[32px_1fr_56px_80px] items-center gap-3 px-4 py-2.5",
                "border-b border-bg-border cursor-pointer transition-all duration-100",
                "border-l-2 animate-fade-in",
                isSelected
                  ? "bg-bg-overlay border-l-brand"
                  : isHovered
                  ? "bg-bg-surface/60 border-l-transparent"
                  : "border-l-transparent",
              )}
              style={{ animationDelay: `${idx * 18}ms` }}
            >
              {/* Rank */}
              <RankCell rank={trader.rank} />

              {/* Trader */}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[12px] font-medium text-text-primary truncate">
                    {trader.label !== trader.shortAddress ? trader.label : trader.shortAddress}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <TierBadge tier={trader.tier} />
                  <span className="text-[10px] text-text-muted font-mono truncate">
                    {trader.shortAddress}
                  </span>
                </div>
              </div>

              {/* Win rate */}
              <span className={cn("font-mono text-[11px] font-medium text-right tabular-nums", wrColor)}>
                {wrPct}
              </span>

              {/* PnL */}
              <span className={cn(
                "font-mono text-[11px] font-semibold text-right tabular-nums",
                pnlValue >= 0 ? "text-bull" : "text-bear",
              )}>
                {fmt$(pnlValue)}
              </span>
            </div>
          );
        })}

        {/* Empty state */}
        {!initialLoad && !loading && traders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-text-muted">
            <WifiOff className="w-8 h-8 mb-3 opacity-30" />
            <p className="text-sm mb-1">No data available</p>
            <button
              onClick={() => refetch(true)}
              className="text-xs text-brand hover:underline mt-1"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 flex items-center justify-between border-t border-bg-border flex-shrink-0">
        <span className="text-[10px] text-text-muted font-mono">
          {traders.length} of {traders.length} · bulkstats.pro
        </span>
        <a
          href="https://www.bulkstats.pro/leaderboard"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-brand hover:underline font-mono"
        >
          View on Bulkstats ↗
        </a>
      </div>
    </div>
  );
}

export default LeaderboardPanel;
