"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { WhaleActivityPoint } from "@/types";

interface ActivityChartProps {
  data: WhaleActivityPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 shadow-xl">
      <p className="font-mono text-2xs text-text-muted mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="font-mono text-2xs text-text-secondary capitalize">{p.name}:</span>
          <span className="font-mono text-2xs font-500" style={{ color: p.color }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export function ActivityChart({ data }: ActivityChartProps) {
  // Show only every 3rd hour label to avoid crowding
  const tickFormatter = (val: string, index: number) => index % 3 === 0 ? val : "";

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <p className="section-title">Whale Activity (24h)</p>
          <p className="font-mono text-xs text-text-muted mt-0.5">Position opens vs closes by hour</p>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,66,0.6)" vertical={false} />
            <XAxis
              dataKey="hour"
              tick={{ fill: "#4A5A72", fontSize: 9, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={tickFormatter}
            />
            <YAxis
              tick={{ fill: "#4A5A72", fontSize: 9, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              width={24}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(30,45,66,0.4)" }} />
            <Bar dataKey="opens" fill="#00E5A0" radius={[2, 2, 0, 0]} maxBarSize={12} />
            <Bar dataKey="closes" fill="#FF3B5C" radius={[2, 2, 0, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
