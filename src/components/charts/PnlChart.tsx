"use client";

import { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { cn, formatCurrency } from "@/lib/utils";
import type { PnlDataPoint, TimeRange } from "@/types";

interface PnlChartProps {
  data: PnlDataPoint[];
}

const TIME_RANGES: TimeRange[] = ["24h", "7d", "30d"];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;

  return (
    <div className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 shadow-xl">
      <p className="font-mono text-2xs text-text-muted mb-1">{label}</p>
      <p className={cn("font-mono text-sm font-500 tabular-nums", value >= 0 ? "text-bull" : "text-bear")}>
        {formatCurrency(value, { compact: true, showSign: true })}
      </p>
    </div>
  );
}

export function PnlChart({ data }: PnlChartProps) {
  const [range, setRange] = useState<TimeRange>("30d");

  const isPositive = (data[data.length - 1]?.cumulative ?? 0) >= 0;
  const color = isPositive ? "#00E5A0" : "#FF3B5C";
  const gradientId = `pnl-gradient-${isPositive ? "bull" : "bear"}`;

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <p className="section-title">Whale Aggregate PnL</p>
          <p className={cn("font-mono text-lg font-500 tabular-nums mt-0.5", isPositive ? "text-bull" : "text-bear")}>
            {formatCurrency(data[data.length - 1]?.cumulative ?? 0, { compact: true, showSign: true })}
          </p>
        </div>
        <div className="flex gap-1">
          {TIME_RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={cn(
                "px-2.5 py-1 rounded text-2xs font-mono uppercase transition-all",
                range === r
                  ? "bg-brand/10 text-brand border border-brand/20"
                  : "text-text-muted hover:text-text-secondary hover:bg-bg-overlay"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={color} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,66,0.6)" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#4A5A72", fontSize: 10, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fill: "#4A5A72", fontSize: 10, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatCurrency(v, { compact: true })}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="rgba(74,90,114,0.5)" strokeDasharray="4 4" />
            <Area
              type="monotone"
              dataKey="cumulative"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: color, stroke: "#080B10", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
