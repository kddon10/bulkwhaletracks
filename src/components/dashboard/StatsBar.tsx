"use client";

import { Users, TrendingUp, TrendingDown, Zap, Bell } from "lucide-react";
import { StatCard, LivePip } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/types";

interface StatsBarProps {
  stats: DashboardStats;
  loading?: boolean;
}

export function StatsBar({ stats, loading = false }: StatsBarProps) {
  const lsTotal = stats.totalNotionalLong + stats.totalNotionalShort;
  const longPct = lsTotal > 0 ? ((stats.totalNotionalLong / lsTotal) * 100).toFixed(1) : "0.0";
  const shortPct = lsTotal > 0 ? ((stats.totalNotionalShort / lsTotal) * 100).toFixed(1) : "0.0";

  return (
    <div className="flex flex-col gap-3">
      {/* Live header strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LivePip size="xs" />
          <span className="font-display text-[10px] tracking-[2px] text-text-muted uppercase">
            Market Overview
          </span>
        </div>
        <span className="text-[10px] font-mono text-text-muted">
          Updated {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })} UTC
        </span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard
          label="Active Whales"
          value={`${stats.activeWhales} / ${stats.totalWhalesTracked}`}
          sub="online now"
          icon={<Users className="w-4 h-4" />}
          accent="brand"
          loading={loading}
        />
        <StatCard
          label="Long OI"
          value={formatCurrency(stats.totalNotionalLong, { compact: true })}
          sub={`${longPct}% of total OI`}
          icon={<TrendingUp className="w-4 h-4" />}
          accent="bull"
          trend={+parseFloat(longPct) - 50}
          loading={loading}
        />
        <StatCard
          label="Short OI"
          value={formatCurrency(stats.totalNotionalShort, { compact: true })}
          sub={`${shortPct}% of total OI`}
          icon={<TrendingDown className="w-4 h-4" />}
          accent="bear"
          loading={loading}
        />
        <StatCard
          label="Open Positions"
          value={stats.totalOpenPositions.toLocaleString()}
          sub="across all wallets"
          icon={<Zap className="w-4 h-4" />}
          accent="warn"
          loading={loading}
        />
        <StatCard
          label="Alerts (24h)"
          value={stats.alertsLast24h.toLocaleString()}
          sub="last 24 hours"
          icon={<Bell className="w-4 h-4" />}
          accent="bear"
          loading={loading}
        />
      </div>

      {/* Long vs short bar */}
      <div className="card p-3 flex items-center gap-4">
        <span className="text-[10px] font-mono text-text-muted uppercase tracking-wider flex-shrink-0">
          Whale Bias
        </span>
        <div className="flex-1 flex items-center gap-3">
          <span className="text-[11px] font-mono text-bull w-10 text-right tabular-nums">{longPct}%</span>
          <div className="flex-1 h-2 rounded-full bg-bg-elevated overflow-hidden flex">
            <div
              className="h-full bg-gradient-to-r from-bull-dim to-bull rounded-full transition-all duration-700"
              style={{ width: `${longPct}%` }}
            />
            <div className="h-full bg-gradient-to-r from-bear to-bear-dim flex-1" />
          </div>
          <span className="text-[11px] font-mono text-bear w-10 tabular-nums">{shortPct}%</span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-bull inline-block" />LONG
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-bear inline-block" />SHORT
          </span>
        </div>
      </div>
    </div>
  );
}
