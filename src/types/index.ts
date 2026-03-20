// ─── Whale / Trader Types ────────────────────────────────────
export interface Whale {
  id: string;
  address: string;
  label: string;
  avatar?: string;
  rank: number;
  tier: "apex" | "elite" | "pro" | "retail";

  // Performance
  winRate: number;       // 0–1
  pnl24h: number;        // USD
  pnl7d: number;
  pnlTotal: number;
  roi: number;           // 0–1

  // Position metrics
  avgLeverage: number;
  totalVolume: number;
  openPositions: number;
  longsCount: number;
  shortsCount: number;

  // Activity
  lastActive: string;    // ISO timestamp
  isActive: boolean;
}

// ─── Position Types ──────────────────────────────────────────
export type PositionSide = "long" | "short";

export interface Position {
  id: string;
  whaleId: string;
  whaleLabel: string;
  symbol: string;
  side: PositionSide;
  size: number;          // USD notional
  entryPrice: number;
  markPrice: number;
  leverage: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  liquidationPrice: number;
  openedAt: string;      // ISO timestamp
  isNew?: boolean;
}

// ─── Alert Types ─────────────────────────────────────────────
export type AlertType =
  | "position_open"
  | "position_close"
  | "liquidation"
  | "large_trade"
  | "leverage_spike"
  | "pnl_milestone";

export interface WhaleAlert {
  id: string;
  type: AlertType;
  whaleId: string;
  whaleLabel: string;
  symbol: string;
  side?: PositionSide;
  size: number;
  leverage?: number;
  pnl?: number;
  message: string;
  timestamp: string;     // ISO timestamp
  isRead: boolean;
  severity: "low" | "medium" | "high" | "critical";
}

// ─── Market Signal Types ─────────────────────────────────────
export type MarketBias = "long" | "short" | "neutral";

export interface MarketSignal {
  symbol: string;
  bias: MarketBias;
  confidence: number;    // 0–1
  longPct: number;       // % of whales long
  shortPct: number;
  topWhaleBias: MarketBias;
  volumeLong: number;
  volumeShort: number;
  price: number;
  priceChange24h: number;
  updatedAt: string;
}

// ─── Chart / Analytics Types ─────────────────────────────────
export interface PnlDataPoint {
  date: string;
  pnl: number;
  cumulative: number;
}

export interface WhaleActivityPoint {
  hour: string;
  opens: number;
  closes: number;
  volume: number;
}

export interface FundingRate {
  symbol: string;
  rate: number;
  nextFunding: string;
  longPremium: number;
}

// ─── Ticker Types ────────────────────────────────────────────
export interface TickerItem {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  bias: MarketBias;
}

// ─── Dashboard Stats ─────────────────────────────────────────
export interface DashboardStats {
  totalWhalesTracked: number;
  activeWhales: number;
  totalOpenPositions: number;
  totalNotionalLong: number;
  totalNotionalShort: number;
  alertsLast24h: number;
  topGainerPnl: number;
  topLoserPnl: number;
}

// ─── API Response Wrappers ───────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  timestamp: string;
  success: boolean;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  pageSize: number;
  total: number;
}

// ─── Filter / Sort Types ─────────────────────────────────────
export type SortDirection = "asc" | "desc";

export interface WhaleFilter {
  tier?: Whale["tier"][];
  minWinRate?: number;
  minPnl?: number;
  isActive?: boolean;
  search?: string;
}

export type WhaleSortKey = "rank" | "winRate" | "pnl24h" | "pnl7d" | "totalVolume" | "avgLeverage";

export interface WhaleSort {
  key: WhaleSortKey;
  direction: SortDirection;
}

// ─── UI State Types ──────────────────────────────────────────
export interface Tab {
  id: string;
  label: string;
  count?: number;
}

export type TimeRange = "1h" | "4h" | "24h" | "7d" | "30d";
