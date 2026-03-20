"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import type { TickerItem } from "@/types";

interface TickerTapeProps {
  items: TickerItem[];
}

function TickerItemCard({ item }: { item: TickerItem }) {
  const isUp = item.change24h > 0;
  const isDown = item.change24h < 0;

  return (
    <div className="flex items-center gap-2.5 px-5 border-r border-bg-border whitespace-nowrap">
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-xs font-500 text-text-primary">{item.symbol}</span>
        <span className={cn(
          "text-2xs font-mono px-1 rounded",
          item.bias === "long" ? "text-bull bg-bull/10" : item.bias === "short" ? "text-bear bg-bear/10" : "text-text-muted bg-bg-elevated"
        )}>
          {item.bias === "long" ? "L" : item.bias === "short" ? "S" : "N"}
        </span>
      </div>

      <span className="font-mono text-xs text-text-primary tabular-nums">
        {formatCurrency(item.price, { compact: item.price > 1000 })}
      </span>

      <div className={cn(
        "flex items-center gap-0.5 font-mono text-2xs",
        isUp ? "text-bull" : isDown ? "text-bear" : "text-text-muted"
      )}>
        {isUp ? <TrendingUp className="w-2.5 h-2.5" /> : isDown ? <TrendingDown className="w-2.5 h-2.5" /> : <Minus className="w-2.5 h-2.5" />}
        <span>{formatPercent(item.change24h)}</span>
      </div>
    </div>
  );
}

export function TickerTape({ items }: TickerTapeProps) {
  const doubled = [...items, ...items]; // duplicate for seamless loop

  return (
    <div className="relative overflow-hidden border-b border-bg-border bg-bg-surface h-8 flex items-center">
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-r from-bg-surface to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-l from-bg-surface to-transparent pointer-events-none" />

      <div className="flex animate-ticker" style={{ width: "max-content" }}>
        {doubled.map((item, i) => (
          <TickerItemCard key={`${item.symbol}-${i}`} item={item} />
        ))}
      </div>
    </div>
  );
}
