"use client";

import { useState, useRef, useEffect } from "react";
import { AlertTriangle, TrendingUp, X, Zap, DollarSign, Filter } from "lucide-react";
import { cn, formatCurrency, formatRelativeTime, formatLeverage } from "@/lib/utils";
import { LivePip, EmptyState } from "@/components/ui";
import type { WhaleAlert } from "@/types";

const ALERT_ICONS: Record<WhaleAlert["type"], React.ReactNode> = {
  position_open:  <TrendingUp className="w-3.5 h-3.5" />,
  position_close: <X className="w-3.5 h-3.5" />,
  liquidation:    <AlertTriangle className="w-3.5 h-3.5" />,
  large_trade:    <Zap className="w-3.5 h-3.5" />,
  leverage_spike: <AlertTriangle className="w-3.5 h-3.5" />,
  pnl_milestone:  <DollarSign className="w-3.5 h-3.5" />,
};

const SEVERITY_CFG: Record<WhaleAlert["severity"], {
  row: string; icon: string; dot: string;
}> = {
  low:      { row: "", icon: "bg-bg-overlay text-text-muted border-bg-border", dot: "bg-text-muted" },
  medium:   { row: "hover:bg-brand/5",  icon: "bg-brand/10 text-brand border-brand/20",  dot: "bg-brand" },
  high:     { row: "hover:bg-warn/5",   icon: "bg-warn/10  text-warn  border-warn/20",   dot: "bg-warn" },
  critical: { row: "border-l-2 border-l-bear hover:bg-bear/5", icon: "bg-bear/10 text-bear border-bear/20", dot: "bg-bear" },
};

function AlertRow({ alert, isNew }: { alert: WhaleAlert; isNew: boolean }) {
  const cfg  = SEVERITY_CFG[alert.severity];
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isNew && rowRef.current) {
      rowRef.current.style.animation = "slide-in-right 300ms cubic-bezier(.22,1,.36,1) both";
    }
  }, [isNew]);

  return (
    <div
      ref={rowRef}
      className={cn(
        "flex items-start gap-3 px-4 py-3 transition-colors duration-150",
        "border-b border-bg-border/60 last:border-0",
        cfg.row,
      )}
    >
      {/* Icon */}
      <div className={cn(
        "w-7 h-7 rounded-xl border flex items-center justify-center flex-shrink-0 mt-0.5",
        cfg.icon,
      )}>
        {ALERT_ICONS[alert.type]}
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-[12px] font-semibold text-text-primary truncate">{alert.whaleLabel}</span>
          {!alert.isRead && (
            <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", cfg.dot)} />
          )}
          {isNew && (
            <span className="badge badge-brand animate-fade-in">NEW</span>
          )}
        </div>
        <p className="text-[11px] text-text-secondary leading-relaxed mb-1.5 line-clamp-1">
          {alert.message}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-[10px] text-text-muted" suppressHydrationWarning>{formatRelativeTime(alert.timestamp)}</span>
          <span className="text-text-muted text-[8px]">•</span>
          <span className="font-mono text-[10px] text-brand font-semibold">{alert.symbol}</span>
          {alert.side && (
            <>
              <span className="text-text-muted text-[8px]">•</span>
              <span className={cn(
                "font-mono text-[10px] font-semibold uppercase",
                alert.side === "long" ? "text-bull" : "text-bear",
              )}>
                {alert.side}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Size & leverage */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="font-mono text-[12px] font-semibold tabular-nums text-text-primary">
          {formatCurrency(alert.size, { compact: true })}
        </span>
        {alert.leverage && (
          <span className={cn(
            "font-mono text-[9px] px-1.5 py-0.5 rounded-md border tabular-nums",
            alert.leverage > 15
              ? "text-bear bg-bear/10 border-bear/20"
              : "text-text-muted bg-bg-elevated border-bg-border",
          )}>
            {formatLeverage(alert.leverage)}
          </span>
        )}
      </div>
    </div>
  );
}

type Severity = WhaleAlert["severity"] | "all";

export function AlertsFeed({ alerts }: { alerts: WhaleAlert[] }) {
  const [filter, setFilter]   = useState<Severity>("all");
  const [newIds, setNewIds]   = useState<Set<string>>(new Set());
  const prevLen               = useRef(alerts.length);

  useEffect(() => {
    if (alerts.length > prevLen.current) {
      const fresh = alerts.slice(0, alerts.length - prevLen.current);
      setNewIds(new Set(fresh.map(a => a.id)));
      const t = setTimeout(() => setNewIds(new Set()), 4000);
      prevLen.current = alerts.length;
      return () => clearTimeout(t);
    }
    prevLen.current = alerts.length;
  }, [alerts]);

  const FILTERS: { key: Severity; label: string }[] = [
    { key: "all",      label: "All"      },
    { key: "critical", label: "Critical" },
    { key: "high",     label: "High"     },
    { key: "medium",   label: "Medium"   },
    { key: "low",      label: "Low"      },
  ];

  const filtered = filter === "all"
    ? alerts
    : alerts.filter(a => a.severity === filter);

  const unread = alerts.filter(a => !a.isRead).length;

  return (
    <div className="card flex flex-col h-full overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-bg-border flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="section-title">Whale Alerts</span>
          {unread > 0 && <span className="badge badge-bear">{unread} new</span>}
        </div>
        <div className="flex items-center gap-2">
          <LivePip size="xs" />
          <Filter className="w-3.5 h-3.5 text-text-muted" />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 px-4 py-2.5 border-b border-bg-border flex-shrink-0 overflow-x-auto no-scrollbar">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "filter-pill flex-shrink-0 font-mono text-[9px] uppercase tracking-wider",
              filter === key && "active",
              key === "critical" && filter === key && "text-bear border-bear/30 bg-bear/10",
              key === "high"     && filter === key && "text-warn border-warn/30 bg-warn/10",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle className="w-5 h-5" />}
            title="No alerts"
            description="Alerts matching this filter will appear here."
          />
        ) : (
          filtered.map((alert, i) => (
            <AlertRow
              key={alert.id}
              alert={alert}
              isNew={newIds.has(alert.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
