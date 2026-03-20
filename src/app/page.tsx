"use client";

import { useState, useEffect } from "react";
import {
  generateWhales, generatePositions, generateAlerts,
  generateMarketSignals, generateTicker, generateDashboardStats,
  generatePnlHistory, generateWhaleActivity, generateFundingRates,
} from "@/lib/mock-data";
import { Topbar }         from "@/components/dashboard/Topbar";
import { TickerTape }     from "@/components/dashboard/TickerTape";
import { StatsBar }       from "@/components/dashboard/StatsBar";
import { WhaleTable }     from "@/components/dashboard/WhaleTable";
import { AlertsFeed }     from "@/components/alerts/AlertsFeed";
import { MarketSignals }  from "@/components/dashboard/MarketSignals";
import { PositionsTable } from "@/components/dashboard/PositionsTable";
import { PnlChart }       from "@/components/charts/PnlChart";
import { ActivityChart }  from "@/components/charts/ActivityChart";
import { FundingRates }   from "@/components/dashboard/FundingRates";
import { TopPerformers }  from "@/components/dashboard/TopPerformers";
import { cn } from "@/lib/utils";

// Generate data once outside component so it's stable
const whales     = generateWhales(20);
const positions  = generatePositions(whales);
const alerts     = generateAlerts(whales, 30);
const signals    = generateMarketSignals();
const ticker     = generateTicker();
const stats      = generateDashboardStats(whales);
const pnlHistory = generatePnlHistory(30);
const activity   = generateWhaleActivity();
const funding    = generateFundingRates();
const topByPnl   = [...whales].sort((a, b) => b.pnl24h - a.pnl24h);
const unread     = alerts.filter(a => !a.isRead).length;

type Page = "Dashboard" | "Whales" | "Positions" | "Signals" | "Alerts";
const NAV: Page[] = ["Dashboard", "Whales", "Positions", "Signals", "Alerts"];

export default function DashboardPage() {
  const [page, setPage]       = useState<Page>("Dashboard");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          <span className="font-mono text-[11px] text-text-muted tracking-wider">LOADING...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col" style={{
      backgroundImage: "linear-gradient(rgba(28,40,64,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(28,40,64,.35) 1px,transparent 1px)",
      backgroundSize: "28px 28px",
    }}>

      {/* ── Topbar with working nav ── */}
      <header className="sticky top-0 z-50 border-b border-bg-border bg-bg-base/90 backdrop-blur-xl flex-shrink-0">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent" />
        <div className="flex items-center justify-between px-5 h-[52px] gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-brand/10 border border-brand/25 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--brand)">
                  <path d="M12 2L13.5 9L20 7L15 12L20 17L13.5 15L12 22L10.5 15L4 17L9 12L4 7L10.5 9Z"/>
                </svg>
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-bull border border-bg-base" />
            </div>
            <div className="font-mono text-[13px] tracking-[3px] text-text-primary">
              BULK<span className="text-brand">WHALE</span>
              <span className="text-text-muted text-[11px] ml-1.5">COPILOT</span>
            </div>
          </div>

          {/* Nav buttons — actually switch pages */}
          <nav className="hidden lg:flex items-center gap-0.5 bg-bg-surface border border-bg-border rounded-xl p-1">
            {NAV.map((item) => (
              <button
                key={item}
                onClick={() => setPage(item)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-150 cursor-pointer",
                  page === item
                    ? "bg-bg-overlay text-text-primary"
                    : "text-text-muted hover:text-text-secondary hover:bg-bg-elevated"
                )}
              >
                {item}
              </button>
            ))}
          </nav>

          {/* Mobile nav */}
          <div className="flex lg:hidden items-center gap-1">
            {NAV.map((item) => (
              <button
                key={item}
                onClick={() => setPage(item)}
                className={cn(
                  "px-2 py-1 rounded-lg text-[10px] font-medium transition-all",
                  page === item ? "bg-brand/10 text-brand" : "text-text-muted"
                )}
              >
                {item.slice(0, 3)}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-bg-surface border border-bg-border">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-bull opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-bull" />
              </span>
              <span className="font-mono text-[10px] text-bull">LIVE</span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-bg-surface border border-bg-border flex items-center justify-center cursor-pointer hover:border-bg-border-h transition-colors">
              <span className="text-[14px]">🔔</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Ticker ── */}
      <TickerTape items={ticker} />

      {/* ── Page content ── */}
      <main className="flex-1 px-4 py-5 md:px-6 max-w-[1800px] mx-auto w-full">

        {/* DASHBOARD */}
        {page === "Dashboard" && (
          <div className="space-y-5">
            <StatsBar stats={stats} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-72">
              <div className="lg:col-span-2"><PnlChart data={pnlHistory} /></div>
              <div><ActivityChart data={activity} /></div>
            </div>
            <WhaleTable whales={whales} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 h-[520px]"><AlertsFeed alerts={alerts} /></div>
              <div className="lg:col-span-5 h-[520px]"><MarketSignals signals={signals} /></div>
              <div className="lg:col-span-3 flex flex-col gap-4">
                <TopPerformers whales={topByPnl} />
                <FundingRates rates={funding} />
              </div>
            </div>
          </div>
        )}

        {/* WHALES */}
        {page === "Whales" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted uppercase">All Whale Traders</span>
              <span className="badge badge-brand">{whales.length}</span>
            </div>
            <WhaleTable whales={whales} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <TopPerformers whales={topByPnl} />
              <FundingRates rates={funding} />
            </div>
          </div>
        )}

        {/* POSITIONS */}
        {page === "Positions" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted uppercase">Open Positions</span>
              <span className="badge badge-brand">{positions.length}</span>
            </div>
            <PositionsTable positions={positions} />
          </div>
        )}

        {/* SIGNALS */}
        {page === "Signals" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-4">
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted uppercase block">Market Signals</span>
              <MarketSignals signals={signals} />
            </div>
            <div className="space-y-4">
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted uppercase block">Funding Rates</span>
              <FundingRates rates={funding} />
            </div>
          </div>
        )}

        {/* ALERTS */}
        {page === "Alerts" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted uppercase">Live Alerts</span>
              <span className="badge badge-bear">{unread} new</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 h-[600px]"><AlertsFeed alerts={alerts} /></div>
              <div className="flex flex-col gap-4">
                <TopPerformers whales={topByPnl} />
                <FundingRates rates={funding} />
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-bg-border mt-5">
        <div className="flex items-center justify-between gap-4 flex-wrap px-6 py-3 border-b border-bg-border/50">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-text-muted uppercase">Made by</span>
            <span className="font-mono text-[11px] font-semibold text-brand">Wyzen</span>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <a href="https://x.com/wyzenfi" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors">
              <span className="w-5 h-5 rounded-md bg-black border border-white/10 flex items-center justify-center text-[10px] font-bold text-white">𝕏</span>
              <span className="font-mono text-[11px]">@wyzenfi</span>
            </a>
            <span className="w-px h-3.5 bg-bg-border" />
            <div className="flex items-center gap-1.5 text-text-secondary">
              <span className="w-5 h-5 rounded-md bg-[#5865F2] flex items-center justify-center">
                <svg width="11" height="9" viewBox="0 0 11 9" fill="white"><path d="M9.32.79A8.94 8.94 0 0 0 7.08 0c-.1.19-.22.45-.3.65a8.28 8.28 0 0 0-2.56 0A6.7 6.7 0 0 0 3.92 0 8.97 8.97 0 0 0 1.67.79C.24 2.98-.14 5.1.04 7.2a9.05 9.05 0 0 0 2.77 1.44c.22-.31.42-.64.59-.99a5.88 5.88 0 0 1-.94-.46c.08-.06.16-.12.23-.18a6.38 6.38 0 0 0 5.62 0c.08.06.16.12.23.18-.3.18-.61.34-.94.46.17.35.37.68.59.99A9.01 9.01 0 0 0 10.96 7.2C11.17 4.79 10.55 2.69 9.32.79ZM3.68 5.9c-.55 0-1-.52-1-1.16s.44-1.16 1-1.16c.56 0 1.01.52 1 1.16 0 .64-.44 1.16-1 1.16Zm3.64 0c-.55 0-1-.52-1-1.16s.44-1.16 1-1.16c.56 0 1.01.52 1 1.16 0 .64-.44 1.16-1 1.16Z"/></svg>
              </span>
              <span className="font-mono text-[11px]">@kunalgautamfifa</span>
            </div>
            <span className="w-px h-3.5 bg-bg-border" />
            <a href="https://t.me/kddon10" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-colors">
              <span className="w-5 h-5 rounded-md bg-[#229ED9] flex items-center justify-center">
                <svg width="11" height="10" viewBox="0 0 11 10" fill="white"><path d="M10.44.44 0 4.28l3.24 1.11 1.26 4 .9-1.44 2.33 1.85 3-9.36Zm-6.6 6.1-.37-3.1 5.5-2.7-5.13 3.8Z"/></svg>
              </span>
              <span className="font-mono text-[11px]">@kddon10</span>
            </a>
          </div>
        </div>
        <div className="flex items-center justify-between px-6 py-2">
          <span className="font-mono text-[10px] text-text-muted">BULK WHALE COPILOT · v0.2.0 · EDUCATIONAL PURPOSES ONLY</span>
          <span className="font-mono text-[10px] text-text-muted" suppressHydrationWarning>{new Date().toUTCString()}</span>
        </div>
      </footer>
    </div>
  );
}
