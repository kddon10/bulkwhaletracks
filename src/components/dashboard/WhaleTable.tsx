"use client";

import { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, ChevronsUpDown, ExternalLink, ArrowUpRight } from "lucide-react";
import {
  cn, formatCurrency, formatWinRate, formatAddress, formatLeverage, formatRelativeTime,
  getPnlColor, getWinRateColor,
} from "@/lib/utils";
import { Avatar, TierBadge, PnlNumber, SkeletonRow, LivePip, EmptyState } from "@/components/ui";
import type { Whale, WhaleSortKey, SortDirection } from "@/types";

// ─── Sortable column header ───────────────────────────────────
function SortTh({
  label, sortKey, current, dir, onSort, align = "right",
}: {
  label: string; sortKey: WhaleSortKey;
  current: WhaleSortKey; dir: SortDirection;
  onSort: (k: WhaleSortKey) => void;
  align?: "left" | "right";
}) {
  const active = current === sortKey;
  return (
    <th
      className={cn(
        "cursor-pointer select-none transition-colors duration-100 group",
        active ? "text-brand" : "text-text-muted hover:text-text-secondary",
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className={cn("flex items-center gap-1", align === "right" && "justify-end")}>
        <span className="text-[10px] tracking-[1.5px] uppercase font-mono font-medium">{label}</span>
        <span className="opacity-60">
          {active
            ? dir === "desc"
              ? <ChevronDown className="w-3 h-3 text-brand" />
              : <ChevronUp className="w-3 h-3 text-brand" />
            : <ChevronsUpDown className="w-3 h-3 opacity-30 group-hover:opacity-60 transition-opacity" />
          }
        </span>
      </div>
    </th>
  );
}

// ─── Long / short bar ─────────────────────────────────────────
function LongShortBar({ longs, shorts }: { longs: number; shorts: number }) {
  const total = longs + shorts;
  if (!total) return <span className="text-text-muted text-xs">—</span>;
  const pct = (longs / total) * 100;
  return (
    <div className="flex items-center gap-2 justify-end">
      <span className="text-[9px] font-mono text-text-muted">{longs}L/{shorts}S</span>
      <div className="w-16 h-1.5 rounded-full bg-bg-elevated overflow-hidden flex">
        <div className="h-full bg-bull transition-all duration-500" style={{ width: `${pct}%` }} />
        <div className="h-full bg-bear flex-1" />
      </div>
    </div>
  );
}

// ─── Leverage pill ────────────────────────────────────────────
function LevPill({ lev }: { lev: number }) {
  const cls =
    lev > 15 ? "text-bear bg-bear/10 border-bear/20" :
    lev > 8  ? "text-warn bg-warn/10 border-warn/20" :
    "text-text-muted bg-bg-elevated border-bg-border";
  return (
    <span className={cn("font-mono text-[10px] px-1.5 py-0.5 rounded-md border tabular-nums", cls)}>
      {formatLeverage(lev)}
    </span>
  );
}

// ─── Main table ───────────────────────────────────────────────
export function WhaleTable({
  whales,
  loading = false,
  onSelect,
  selectedId,
}: {
  whales: Whale[];
  loading?: boolean;
  onSelect?: (w: Whale) => void;
  selectedId?: string;
}) {
  const [sortKey, setSortKey] = useState<WhaleSortKey>("rank");
  const [dir, setDir]         = useState<SortDirection>("asc");
  const [hovered, setHovered] = useState<string | null>(null);

  const handleSort = (k: WhaleSortKey) => {
    if (k === sortKey) setDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(k); setDir("desc"); }
  };

  const sorted = useMemo(() => {
    const m = dir === "asc" ? 1 : -1;
    return [...whales].sort((a, b) => {
      switch (sortKey) {
        case "rank":        return (a.rank - b.rank) * m;
        case "winRate":     return (a.winRate - b.winRate) * m;
        case "pnl24h":      return (a.pnl24h - b.pnl24h) * m;
        case "pnl7d":       return (a.pnl7d - b.pnl7d) * m;
        case "totalVolume": return (a.totalVolume - b.totalVolume) * m;
        case "avgLeverage": return (a.avgLeverage - b.avgLeverage) * m;
        default:            return 0;
      }
    });
  }, [whales, sortKey, dir]);

  const SORTABLE = [
    { label: "RANK",    key: "rank"        as WhaleSortKey, align: "left"  as const },
    { label: "WIN%",    key: "winRate"     as WhaleSortKey, align: "right" as const },
    { label: "PNL 24H", key: "pnl24h"     as WhaleSortKey, align: "right" as const },
    { label: "PNL 7D",  key: "pnl7d"      as WhaleSortKey, align: "right" as const },
    { label: "VOLUME",  key: "totalVolume" as WhaleSortKey, align: "right" as const },
    { label: "LEV",     key: "avgLeverage" as WhaleSortKey, align: "right" as const },
  ];

  return (
    <div className="card overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-bg-border">
        <div className="flex items-center gap-3">
          <span className="section-title">Top Whales</span>
          <span className="badge badge-brand">{whales.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <LivePip size="xs" />
          <span className="font-mono text-[10px] text-text-muted tracking-wider">LIVE</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <SortTh label="RANK" sortKey="rank" current={sortKey} dir={dir} onSort={handleSort} align="left" />
              <th className="text-left text-[10px] tracking-[1.5px] uppercase font-mono font-medium text-text-muted">TRADER</th>
              <th className="text-left text-[10px] tracking-[1.5px] uppercase font-mono font-medium text-text-muted">TIER</th>
              <SortTh label="WIN%" sortKey="winRate" current={sortKey} dir={dir} onSort={handleSort} />
              <SortTh label="PNL 24H" sortKey="pnl24h" current={sortKey} dir={dir} onSort={handleSort} />
              <SortTh label="PNL 7D" sortKey="pnl7d" current={sortKey} dir={dir} onSort={handleSort} />
              <SortTh label="VOLUME" sortKey="totalVolume" current={sortKey} dir={dir} onSort={handleSort} />
              <SortTh label="LEV" sortKey="avgLeverage" current={sortKey} dir={dir} onSort={handleSort} />
              <th className="text-right text-[10px] tracking-[1.5px] uppercase font-mono font-medium text-text-muted">L/S</th>
              <th className="text-right text-[10px] tracking-[1.5px] uppercase font-mono font-medium text-text-muted">ACTIVE</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={11} className="p-0">
                      <SkeletonRow cols={7} />
                    </td>
                  </tr>
                ))
              : sorted.map((w, idx) => {
                  const isSelected = w.id === selectedId;
                  const isHovered  = w.id === hovered;
                  return (
                    <tr
                      key={w.id}
                      onClick={() => onSelect?.(w)}
                      onMouseEnter={() => setHovered(w.id)}
                      onMouseLeave={() => setHovered(null)}
                      className={cn(
                        "group border-l-2 transition-all duration-100",
                        onSelect && "cursor-pointer",
                        isSelected
                          ? "border-l-brand bg-gradient-to-r from-brand/6 to-transparent"
                          : "border-l-transparent",
                        isHovered && !isSelected && "bg-bg-elevated/40",
                      )}
                      style={{ animation: `fade-up 200ms ease ${idx * 25}ms both` }}
                    >
                      {/* Rank */}
                      <td>
                        <span className={cn(
                          "font-mono text-sm font-semibold w-6 h-6 inline-flex items-center justify-center rounded-lg",
                          w.rank <= 3 ? "text-brand bg-brand/10" : "text-text-muted",
                        )}>
                          {w.rank}
                        </span>
                      </td>

                      {/* Trader */}
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="relative">
                            <Avatar label={w.label} size="sm" index={idx} />
                            {w.isActive && (
                              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-bull border-2 border-bg-surface" />
                            )}
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-text-primary leading-tight">{w.label}</p>
                            <p className="text-[10px] font-mono text-text-muted mt-0.5">{formatAddress(w.address)}</p>
                          </div>
                        </div>
                      </td>

                      {/* Tier */}
                      <td><TierBadge tier={w.tier} /></td>

                      {/* Win rate */}
                      <td className="text-right">
                        <span className={cn("font-mono text-[13px] font-semibold tabular-nums", getWinRateColor(w.winRate))}>
                          {formatWinRate(w.winRate)}
                        </span>
                      </td>

                      {/* PnL 24h */}
                      <td className="text-right"><PnlNumber value={w.pnl24h} /></td>

                      {/* PnL 7d */}
                      <td className="text-right"><PnlNumber value={w.pnl7d} /></td>

                      {/* Volume */}
                      <td className="text-right">
                        <span className="font-mono text-[13px] text-text-secondary tabular-nums">
                          {formatCurrency(w.totalVolume, { compact: true })}
                        </span>
                      </td>

                      {/* Leverage */}
                      <td className="text-right"><LevPill lev={w.avgLeverage} /></td>

                      {/* L/S */}
                      <td><LongShortBar longs={w.longsCount} shorts={w.shortsCount} /></td>

                      {/* Last active */}
                      <td className="text-right">
                        <span className="font-mono text-[10px] text-text-muted" suppressHydrationWarning>
                          {formatRelativeTime(w.lastActive)}
                        </span>
                      </td>

                      {/* Action */}
                      <td>
                        <button className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-bg-overlay text-text-muted hover:text-brand transition-all duration-150">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
            }
          </tbody>
        </table>

        {!loading && whales.length === 0 && (
          <EmptyState
            title="No whale data"
            description="Whale data will appear here once loaded."
          />
        )}
      </div>
    </div>
  );
}
