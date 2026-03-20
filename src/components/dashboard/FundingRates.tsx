"use client";

import { cn, formatRelativeTime } from "@/lib/utils";
import type { FundingRate } from "@/types";

interface FundingRatesProps {
  rates: FundingRate[];
}

export function FundingRates({ rates }: FundingRatesProps) {
  return (
    <div className="card p-4">
      <p className="section-title mb-3">Funding Rates</p>
      <div className="space-y-2">
        {rates.map((rate) => {
          const isPositive = rate.rate > 0;
          const pct = (rate.rate * 100).toFixed(4);
          return (
            <div key={rate.symbol} className="flex items-center justify-between py-1.5 border-b border-bg-border last:border-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-500 text-text-primary w-12">{rate.symbol}</span>
                <span className="font-mono text-2xs text-text-muted" suppressHydrationWarning>
                  next {formatRelativeTime(rate.nextFunding)}
                </span>
              </div>
              <span className={cn(
                "font-mono text-xs font-500 tabular-nums",
                isPositive ? "text-bear" : "text-bull"   // positive = longs pay (bad for longs)
              )}>
                {isPositive ? "+" : ""}{pct}%
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-2xs text-text-muted mt-2 font-mono">+ rate = longs pay shorts</p>
    </div>
  );
}
