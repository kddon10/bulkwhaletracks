"use client";

import { Bell, ChevronDown, Activity, Wifi, Search, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { LivePip } from "@/components/ui";

const NAV_ITEMS = ["Dashboard", "Whales", "Positions", "Signals", "Alerts"] as const;
type NavItem = typeof NAV_ITEMS[number];

interface TopbarProps {
  alertCount?: number;
}

export function Topbar({ alertCount = 0 }: TopbarProps) {
  const [time, setTime] = useState("--:--:--");
  const [active, setActive] = useState<NavItem>("Dashboard");

  useEffect(() => {
    const tick = () => setTime(
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      })
    );
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-bg-border bg-bg-base/80 backdrop-blur-xl">
      {/* Subtle top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent" />

      <div className="flex items-center justify-between px-5 h-[52px] gap-4">

        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand/20 to-brand/5 border border-brand/25 flex items-center justify-center">
              <Activity className="w-4 h-4 text-brand" strokeWidth={1.5} />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-bull border border-bg-base animate-glow-pulse" />
          </div>
          <div className="leading-none">
            <div className="font-display text-[13px] tracking-[3px] text-text-primary">
              BULK<span className="text-brand">WHALE</span>
              <span className="text-text-muted tracking-[2px] text-[11px] ml-1.5">COPILOT</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 bg-bg-surface border border-bg-border rounded-xl p-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-150",
                active === item
                  ? "bg-bg-overlay text-text-primary shadow-sm"
                  : "text-text-muted hover:text-text-secondary hover:bg-bg-elevated/60",
              )}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">

          {/* Search */}
          <button className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg-surface border border-bg-border text-text-muted hover:border-bg-border-h hover:text-text-secondary transition-all duration-150 group">
            <Search className="w-3.5 h-3.5" />
            <span className="text-[11px] font-mono pr-4">Search wallets…</span>
            <kbd className="text-[9px] px-1.5 py-0.5 rounded-md bg-bg-elevated border border-bg-border font-mono text-text-muted">⌘K</kbd>
          </button>

          {/* Live status */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-bg-surface border border-bg-border">
            <LivePip size="xs" />
            <span className="font-mono text-[10px] text-bull tracking-wider">LIVE</span>
            <span className="text-text-muted font-mono text-[9px]">·</span>
            <span className="font-mono text-[10px] text-text-muted tracking-wider" suppressHydrationWarning>{time} UTC</span>
          </div>

          {/* Settings */}
          <button className="btn-icon">
            <Settings className="w-4 h-4" />
          </button>

          {/* Bell */}
          <button className="relative btn-icon">
            <Bell className="w-4 h-4" />
            {alertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-bear text-[8px] font-mono font-bold text-white flex items-center justify-center leading-none">
                {alertCount > 99 ? "99+" : alertCount}
              </span>
            )}
          </button>

          {/* Profile */}
          <button className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-bg-surface border border-bg-border hover:border-bg-border-h transition-all duration-150 group">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-brand/25 to-brand/10 border border-brand/25 flex items-center justify-center">
              <span className="text-[10px] text-brand font-mono font-bold">A</span>
            </div>
            <span className="hidden sm:block text-[12px] text-text-secondary font-medium group-hover:text-text-primary transition-colors">Analyst</span>
            <ChevronDown className="w-3 h-3 text-text-muted group-hover:text-text-secondary transition-colors" />
          </button>
        </div>
      </div>
    </header>
  );
}
