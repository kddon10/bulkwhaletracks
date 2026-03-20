"use client";

import { cn, formatCurrency, formatLeverage, formatRelativeTime, getPnlColor } from "@/lib/utils";
import type { Position } from "@/types";
import { Zap } from "lucide-react";

interface PositionsTableProps {
  positions: Position[];
}

export function PositionsTable({ positions }: PositionsTableProps) {
  const sorted = [...positions].sort((a, b) => Math.abs(b.size) - Math.abs(a.size));

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border">
        <div className="flex items-center gap-2">
          <span className="section-title">Open Positions</span>
          <span className="badge badge-brand">{positions.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="live-dot" />
          <span className="text-2xs font-mono text-text-muted">REAL-TIME</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="whale-table">
          <thead>
            <tr>
              <th className="text-left">TRADER</th>
              <th className="text-left">MARKET</th>
              <th className="text-left">SIDE</th>
              <th className="text-right">SIZE</th>
              <th className="text-right">ENTRY</th>
              <th className="text-right">MARK</th>
              <th className="text-right">LEV</th>
              <th className="text-right">UNREALIZED PNL</th>
              <th className="text-right">LIQ PRICE</th>
              <th className="text-right">OPENED</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((pos, i) => (
              <tr key={pos.id} className="animate-fade-in" style={{ animationDelay: `${i * 15}ms` }}>
                {/* Trader */}
                <td>
                  <div className="flex items-center gap-1.5">
                    {pos.isNew && (
                      <span className="badge badge-brand text-2xs animate-pulse">NEW</span>
                    )}
                    <span className="text-sm text-text-primary font-500">{pos.whaleLabel}</span>
                  </div>
                </td>

                {/* Symbol */}
                <td>
                  <span className="font-mono text-sm font-500 text-text-primary">{pos.symbol}</span>
                  <span className="font-mono text-2xs text-text-muted ml-1">PERP</span>
                </td>

                {/* Side */}
                <td>
                  <span className={cn(
                    "badge font-mono",
                    pos.side === "long" ? "badge-bull" : "badge-bear"
                  )}>
                    {pos.side === "long" ? "▲ LONG" : "▼ SHORT"}
                  </span>
                </td>

                {/* Size */}
                <td className="text-right">
                  <span className="font-mono text-sm text-text-primary tabular-nums">
                    {formatCurrency(pos.size, { compact: true })}
                  </span>
                </td>

                {/* Entry */}
                <td className="text-right">
                  <span className="font-mono text-sm text-text-secondary tabular-nums">
                    {formatCurrency(pos.entryPrice, { decimals: pos.entryPrice < 1 ? 5 : 2 })}
                  </span>
                </td>

                {/* Mark */}
                <td className="text-right">
                  <span className={cn(
                    "font-mono text-sm tabular-nums",
                    pos.markPrice > pos.entryPrice ? "text-bull" : "text-bear"
                  )}>
                    {formatCurrency(pos.markPrice, { decimals: pos.markPrice < 1 ? 5 : 2 })}
                  </span>
                </td>

                {/* Leverage */}
                <td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {pos.leverage > 15 && <Zap className="w-3 h-3 text-bear" />}
                    <span className={cn(
                      "font-mono text-sm tabular-nums",
                      pos.leverage > 15 ? "text-bear" : pos.leverage > 8 ? "text-warn" : "text-text-secondary"
                    )}>
                      {formatLeverage(pos.leverage)}
                    </span>
                  </div>
                </td>

                {/* Unrealized PnL */}
                <td className="text-right">
                  <div>
                    <span className={cn("font-mono text-sm tabular-nums font-500", getPnlColor(pos.unrealizedPnl))}>
                      {formatCurrency(pos.unrealizedPnl, { compact: true, showSign: true })}
                    </span>
                    <br />
                    <span className={cn("font-mono text-2xs tabular-nums", getPnlColor(pos.unrealizedPnlPct))}>
                      {pos.unrealizedPnlPct > 0 ? "+" : ""}{(pos.unrealizedPnlPct * 100).toFixed(2)}%
                    </span>
                  </div>
                </td>

                {/* Liquidation Price */}
                <td className="text-right">
                  <span className="font-mono text-sm text-bear tabular-nums">
                    {formatCurrency(pos.liquidationPrice, { decimals: pos.liquidationPrice < 1 ? 5 : 2 })}
                  </span>
                </td>

                {/* Opened */}
                <td className="text-right">
                  <span className="font-mono text-2xs text-text-muted" suppressHydrationWarning>
                    {formatRelativeTime(pos.openedAt)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
