"use client";

import { cn, formatCurrency, formatWinRate, getPnlColor, getTierColor, getTierLabel } from "@/lib/utils";
import type { Whale } from "@/types";
import { Medal } from "lucide-react";

interface TopPerformersProps {
  whales: Whale[];
}

export function TopPerformers({ whales }: TopPerformersProps) {
  const top = whales.slice(0, 5);

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-4">
        <Medal className="w-3.5 h-3.5 text-warn" />
        <p className="section-title">Top Performers (24h)</p>
      </div>

      <div className="space-y-3">
        {top.map((whale, i) => (
          <div key={whale.id} className="flex items-center gap-3">
            {/* Rank */}
            <span className={cn(
              "font-mono text-xs w-5 h-5 rounded flex items-center justify-center flex-shrink-0",
              i === 0 ? "text-warn bg-warn/10 border border-warn/20" :
              i === 1 ? "text-text-secondary bg-bg-overlay border border-bg-border" :
              i === 2 ? "text-amber-700 bg-amber-900/20 border border-amber-900/30" :
              "text-text-muted"
            )}>
              {i + 1}
            </span>

            {/* Avatar */}
            <div className="w-7 h-7 rounded-full bg-bg-overlay border border-bg-border flex items-center justify-center flex-shrink-0">
              <span className="font-mono text-2xs text-text-secondary">{whale.label.charAt(0)}</span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-500 text-text-primary truncate">{whale.label}</span>
                <span className={cn("badge text-2xs", getTierColor(whale.tier))}>{getTierLabel(whale.tier)}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-2xs text-text-muted">WR {formatWinRate(whale.winRate)}</span>
              </div>
            </div>

            {/* PnL */}
            <div className="text-right flex-shrink-0">
              <p className={cn("font-mono text-sm font-500 tabular-nums", getPnlColor(whale.pnl24h))}>
                {formatCurrency(whale.pnl24h, { compact: true, showSign: true })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
