import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { MarketBias, PositionSide, Whale } from "@/types";

// ─── Class Merging ───────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Number Formatting ───────────────────────────────────────
export function formatCurrency(
  value: number,
  opts: { compact?: boolean; decimals?: number; showSign?: boolean } = {}
): string {
  const { compact = false, decimals = 2, showSign = false } = opts;
  const abs = Math.abs(value);
  const sign = showSign && value > 0 ? "+" : value < 0 ? "-" : "";

  if (compact) {
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
    return `${sign}$${abs.toFixed(decimals)}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: showSign ? "exceptZero" : "never",
  }).format(value);
}

export function formatPercent(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? "+" : "";
  return `${sign}${(value * 100).toFixed(2)}%`;
}

export function formatNumber(value: number, decimals = 2): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(decimals);
}

export function formatLeverage(value: number): string {
  return `${value.toFixed(1)}x`;
}

export function formatAddress(address: string, chars = 6): string {
  return `${address.slice(0, chars)}...${address.slice(-4)}`;
}

export function formatWinRate(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

// ─── Date Formatting ─────────────────────────────────────────
export function formatRelativeTime(isoString: string): string {
  // Return static string on server to prevent hydration mismatch
  if (typeof window === "undefined") return "recently";

  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diff = now - then;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}s ago`;
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

// ─── Color Helpers ───────────────────────────────────────────
export function getPnlColor(value: number): string {
  if (value > 0) return "text-bull";
  if (value < 0) return "text-bear";
  return "text-text-secondary";
}

export function getSideColor(side: PositionSide): string {
  return side === "long" ? "text-bull" : "text-bear";
}

export function getBiasColor(bias: MarketBias): string {
  if (bias === "long") return "text-bull";
  if (bias === "short") return "text-bear";
  return "text-text-secondary";
}

export function getWinRateColor(rate: number): string {
  if (rate >= 0.65) return "text-bull";
  if (rate >= 0.5) return "text-warn";
  return "text-bear";
}

export function getTierColor(tier: Whale["tier"]): string {
  switch (tier) {
    case "apex": return "text-brand border-brand/30 bg-brand/10";
    case "elite": return "text-bull border-bull/30 bg-bull/10";
    case "pro": return "text-warn border-warn/30 bg-warn/10";
    case "retail": return "text-text-muted border-bg-border bg-bg-elevated";
  }
}

export function getTierLabel(tier: Whale["tier"]): string {
  switch (tier) {
    case "apex": return "APEX";
    case "elite": return "ELITE";
    case "pro": return "PRO";
    case "retail": return "RETAIL";
  }
}

// ─── Math Helpers ────────────────────────────────────────────
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function pctOf(part: number, total: number): number {
  if (total === 0) return 0;
  return (part / total) * 100;
}
