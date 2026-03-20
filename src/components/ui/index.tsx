"use client";

/**
 * ui/index.tsx
 * Shared atomic components used across the dashboard.
 * Import from "@/components/ui" for clean imports.
 */

import { cn } from "@/lib/utils";
import type { Whale } from "@/types";

// ─── Skeleton ─────────────────────────────────────────────────
interface SkeletonProps {
  className?: string;
  /** Number of repeated rows (for table skeletons) */
  rows?: number;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton", className)} />;
}

export function SkeletonRow({ cols = 5 }: { cols?: number }) {
  const widths = ["w-6", "w-28", "w-16", "w-14", "w-20"];
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-bg-border">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-3", widths[i] ?? "w-16", i === 1 && "flex-1")}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card p-4 flex flex-col gap-3 animate-fade-in">
      <Skeleton className="h-3 w-24" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-3", i === 0 ? "w-full" : i === 1 ? "w-3/4" : "w-1/2")} />
      ))}
    </div>
  );
}

// ─── Live pip ─────────────────────────────────────────────────
export function LivePip({ size = "sm" }: { size?: "xs" | "sm" | "md" }) {
  const dim = { xs: "w-1.5 h-1.5", sm: "w-2 h-2", md: "w-2.5 h-2.5" }[size];
  return (
    <span className={cn("live-pip", dim)} aria-label="live" />
  );
}

// ─── Tier badge ───────────────────────────────────────────────
const TIER_STYLES: Record<Whale["tier"], string> = {
  apex:   "bg-brand/10  text-brand border-brand/20",
  elite:  "bg-bull/10   text-bull  border-bull/20",
  pro:    "bg-warn/10   text-warn  border-warn/20",
  retail: "bg-bg-overlay text-text-muted border-bg-border",
};

const TIER_LABELS: Record<Whale["tier"], string> = {
  apex: "APEX", elite: "ELITE", pro: "PRO", retail: "RETAIL",
};

export function TierBadge({ tier }: { tier: Whale["tier"] }) {
  return (
    <span className={cn("badge", TIER_STYLES[tier])}>
      {TIER_LABELS[tier]}
    </span>
  );
}

// ─── PnL number ───────────────────────────────────────────────
interface PnlProps {
  value: number;
  compact?: boolean;
  showSign?: boolean;
  size?: "xs" | "sm" | "base" | "lg" | "xl";
  className?: string;
}

export function PnlNumber({
  value, compact = true, showSign = true, size = "sm", className,
}: PnlProps) {
  const abs  = Math.abs(value);
  const sign = value >= 0 ? (showSign ? "+" : "") : "−";
  let display: string;

  if (compact) {
    if (abs >= 1e9) display = `${sign}$${(abs / 1e9).toFixed(2)}B`;
    else if (abs >= 1e6) display = `${sign}$${(abs / 1e6).toFixed(2)}M`;
    else if (abs >= 1e3) display = `${sign}$${(abs / 1e3).toFixed(0)}K`;
    else display = `${sign}$${abs.toFixed(0)}`;
  } else {
    display = `${sign}${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(abs)}`;
  }

  const sizeClass = {
    xs: "text-[10px]", sm: "text-sm", base: "text-base", lg: "text-lg", xl: "text-2xl",
  }[size];

  return (
    <span className={cn(
      "font-mono font-semibold tabular-nums",
      sizeClass,
      value >= 0 ? "text-bull" : "text-bear",
      className,
    )}>
      {display}
    </span>
  );
}

// ─── Stat card ────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: "brand" | "bull" | "bear" | "warn";
  loading?: boolean;
  className?: string;
  trend?: number; // positive = up, negative = down
}

const ACCENT_ICON: Record<string, string> = {
  brand: "bg-brand/10 border-brand/20 text-brand",
  bull:  "bg-bull/10  border-bull/20  text-bull",
  bear:  "bg-bear/10  border-bear/20  text-bear",
  warn:  "bg-warn/10  border-warn/20  text-warn",
};

export function StatCard({
  label, value, sub, icon, accent = "brand", loading = false, className, trend,
}: StatCardProps) {
  return (
    <div className={cn(
      "card p-3.5 flex items-center gap-3 min-w-0 transition-all duration-200",
      "hover:border-bg-border-h",
      className,
    )}>
      {icon && (
        <div className={cn(
          "w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0",
          ACCENT_ICON[accent],
        )}>
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="section-title truncate mb-0.5">{label}</p>
        {loading ? (
          <Skeleton className="h-4 w-20 mt-1" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-semibold text-text-primary tabular-nums leading-tight">
              {value}
            </span>
            {trend !== undefined && (
              <span className={cn(
                "text-[10px] font-mono font-medium",
                trend > 0 ? "text-bull" : trend < 0 ? "text-bear" : "text-text-muted",
              )}>
                {trend > 0 ? "▲" : trend < 0 ? "▼" : "—"}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
          </div>
        )}
        {sub && !loading && (
          <p className="text-[10px] text-text-muted mt-0.5 font-mono">{sub}</p>
        )}
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────
export function EmptyState({
  icon, title, description, action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 gap-3 animate-fade-in">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-bg-elevated border border-bg-border flex items-center justify-center text-text-muted mb-1">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-text-secondary">{title}</p>
      {description && (
        <p className="text-xs text-text-muted text-center max-w-[240px] leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

// ─── Divider ──────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <div className={cn("border-b border-bg-border", className)} />;
}

// ─── Tooltip wrapper (simple title-based) ─────────────────────
export function Tip({
  children, label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <span title={label} className="cursor-help">
      {children}
    </span>
  );
}

// ─── Avatar ───────────────────────────────────────────────────
const AVATAR_COLORS = [
  "from-brand/20 to-brand/5 border-brand/20 text-brand",
  "from-bull/20  to-bull/5  border-bull/20  text-bull",
  "from-bear/20  to-bear/5  border-bear/20  text-bear",
  "from-warn/20  to-warn/5  border-warn/20  text-warn",
  "from-purple-500/20 to-purple-500/5 border-purple-500/20 text-purple-400",
];

export function Avatar({
  label, size = "sm", index = 0,
}: {
  label: string;
  size?: "xs" | "sm" | "md";
  index?: number;
}) {
  const dim   = { xs: "w-6 h-6 text-[10px]", sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm" }[size];
  const color = AVATAR_COLORS[index % AVATAR_COLORS.length];

  return (
    <div className={cn(
      "rounded-full bg-gradient-to-br border flex items-center justify-center flex-shrink-0 font-mono font-semibold",
      dim, color,
    )}>
      {label.charAt(0).toUpperCase()}
    </div>
  );
}
