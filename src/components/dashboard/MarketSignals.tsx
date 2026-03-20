"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, formatCurrency, formatPercent, getBiasColor } from "@/lib/utils";
import type { MarketSignal } from "@/types";

interface MarketSignalsProps {
  signals: MarketSignal[];
}

function BiasBar({ longPct, shortPct }: { longPct: number; shortPct: number }) {
  return (
    <div className="flex items-center gap-1.5 w-full">
      <span className="font-mono text-2xs text-bull w-8 text-right">{(longPct * 100).toFixed(0)}%</span>
      <div className="flex-1 h-1.5 rounded-full bg-bg-border overflow-hidden flex">
        <div className="h-full bg-bull transition-all duration-500" style={{ width: `${longPct * 100}%` }} />
        <div className="h-full bg-bear flex-1" />
      </div>
      <span className="font-mono text-2xs text-bear w-8">{(shortPct * 100).toFixed(0)}%</span>
    </div>
  );
}

function ConfidenceMeter({ value }: { value: number }) {
  const pct = value * 100;
  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1 w-3 rounded-full transition-all",
            i < Math.round(pct / 20)
              ? pct >= 60 ? "bg-bull" : pct >= 40 ? "bg-warn" : "bg-bear"
              : "bg-bg-border"
          )}
        />
      ))}
    </div>
  );
}

function SignalRow({ signal }: { signal: MarketSignal }) {
  const isUp = signal.priceChange24h > 0;
  const isDown = signal.priceChange24h < 0;

  return (
    <div className={cn(
      "p-3 rounded-lg border transition-all duration-200 hover:border-bg-overlay",
      signal.bias === "long" ? "border-bull/15 bg-bull/3" :
      signal.bias === "short" ? "border-bear/15 bg-bear/3" :
      "border-bg-border bg-bg-elevated"
    )}>
      <div className="flex items-center justify-between mb-2">
        {/* Symbol + price */}
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-7 h-7 rounded-lg border flex items-center justify-center text-2xs font-mono font-500 flex-shrink-0",
            signal.bias === "long" ? "border-bull/30 bg-bull/10 text-bull" :
            signal.bias === "short" ? "border-bear/30 bg-bear/10 text-bear" :
            "border-bg-border bg-bg-overlay text-text-muted"
          )}>
            {signal.symbol.slice(0, 2)}
          </div>
          <div>
            <p className="font-mono text-xs font-500 text-text-primary">{signal.symbol}</p>
            <div className="flex items-center gap-1">
              <span className="font-mono text-2xs text-text-muted tabular-nums">
                {formatCurrency(signal.price, { compact: signal.price > 1000, decimals: signal.price < 1 ? 6 : 2 })}
              </span>
              <span className={cn("font-mono text-2xs", isUp ? "text-bull" : isDown ? "text-bear" : "text-text-muted")}>
                {isUp ? "▲" : isDown ? "▼" : "—"}{Math.abs(signal.priceChange24h * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Bias badge */}
        <div className="flex flex-col items-end gap-1">
          <div className={cn(
            "flex items-center gap-1 px-2 py-0.5 rounded-md border text-2xs font-mono uppercase font-500",
            signal.bias === "long" ? "text-bull border-bull/30 bg-bull/10" :
            signal.bias === "short" ? "text-bear border-bear/30 bg-bear/10" :
            "text-text-muted border-bg-border bg-bg-overlay"
          )}>
            {signal.bias === "long" ? <TrendingUp className="w-2.5 h-2.5" /> :
             signal.bias === "short" ? <TrendingDown className="w-2.5 h-2.5" /> :
             <Minus className="w-2.5 h-2.5" />}
            {signal.bias}
          </div>
          <ConfidenceMeter value={signal.confidence} />
        </div>
      </div>

      {/* Long/Short bar */}
      <BiasBar longPct={signal.longPct} shortPct={signal.shortPct} />
    </div>
  );
}

export function MarketSignals({ signals }: MarketSignalsProps) {
  const longBias = signals.filter((s) => s.bias === "long").length;
  const shortBias = signals.filter((s) => s.bias === "short").length;
  const overallBias = longBias > shortBias ? "LONG" : shortBias > longBias ? "SHORT" : "NEUTRAL";

  return (
    <div className="card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-bg-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="section-title">Market Signals</span>
        </div>
        <div className={cn(
          "badge font-mono",
          overallBias === "LONG" ? "badge-bull" :
          overallBias === "SHORT" ? "badge-bear" :
          "text-text-muted border-bg-border bg-bg-elevated"
        )}>
          {overallBias} BIAS
        </div>
      </div>

      {/* Overall bar */}
      <div className="px-4 py-3 border-b border-bg-border flex-shrink-0">
        <div className="flex justify-between text-2xs font-mono mb-1.5">
          <span className="text-bull">{longBias} LONG</span>
          <span className="text-text-muted">WHALE CONSENSUS</span>
          <span className="text-bear">{shortBias} SHORT</span>
        </div>
        <div className="h-2 rounded-full bg-bg-border overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-bull-dim to-bull transition-all duration-500"
            style={{ width: `${(longBias / signals.length) * 100}%` }}
          />
          <div className="h-full bg-gradient-to-r from-bear to-bear-dim flex-1" />
        </div>
      </div>

      {/* Signal grid */}
      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 gap-2 content-start min-h-0">
        {signals.map((signal, i) => (
          <div key={signal.symbol} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
            <SignalRow signal={signal} />
          </div>
        ))}
      </div>
    </div>
  );
}
