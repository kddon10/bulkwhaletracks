import type {
  Whale,
  Position,
  WhaleAlert,
  MarketSignal,
  TickerItem,
  DashboardStats,
  PnlDataPoint,
  WhaleActivityPoint,
  FundingRate,
} from "@/types";

// ─── Seed helpers ────────────────────────────────────────────
const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const randInt = (min: number, max: number) => Math.floor(rand(min, max));
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const SYMBOLS = ["BTC", "ETH", "SOL", "AVAX", "ARB", "OP", "DOGE", "PEPE", "WIF", "JUP", "PYTH", "TIA", "INJ", "SUI", "APT"];
const WHALE_LABELS = [
  "Voltaire.eth", "SirenCapital", "NightOwl", "AlphaSeeker",
  "IronHands", "ChainWhisperer", "GhostTrader", "SatoshiGhost",
  "DeltaForce", "OmegaPrime", "ThetaGang", "GammaRay",
  "QuantumLeap", "DeepPocket", "BlockBaron", "MoonArchitect",
  "ZeroHedge", "AlphaWolf", "SilentSurge", "NebulaFund",
];
const ADDRESSES = Array.from({ length: 20 }, () =>
  `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`
);

// ─── Whales ──────────────────────────────────────────────────
export function generateWhales(count = 20): Whale[] {
  return Array.from({ length: count }, (_, i) => {
    const winRate = rand(0.35, 0.92);
    const tiers: Whale["tier"][] = ["apex", "apex", "elite", "elite", "elite", "pro", "pro", "pro", "retail"];
    const tier = i < 2 ? "apex" : i < 6 ? "elite" : i < 12 ? "pro" : "retail";
    const pnlTotal = tier === "apex" ? rand(5_000_000, 50_000_000)
      : tier === "elite" ? rand(500_000, 5_000_000)
      : tier === "pro" ? rand(50_000, 500_000)
      : rand(-50_000, 100_000);

    return {
      id: `whale_${i}`,
      address: ADDRESSES[i],
      label: WHALE_LABELS[i],
      rank: i + 1,
      tier,
      winRate,
      pnl24h: rand(-200_000, 800_000) * (winRate > 0.6 ? 1 : -1),
      pnl7d: rand(-500_000, 3_000_000) * (winRate > 0.55 ? 1 : -0.5),
      pnlTotal,
      roi: rand(0.1, 8.5),
      avgLeverage: rand(1.5, 25),
      totalVolume: rand(10_000_000, 2_000_000_000),
      openPositions: randInt(0, 8),
      longsCount: randInt(1, 10),
      shortsCount: randInt(0, 6),
      lastActive: new Date(Date.now() - rand(0, 3_600_000)).toISOString(),
      isActive: Math.random() > 0.3,
    } satisfies Whale;
  });
}

// ─── Positions ───────────────────────────────────────────────
export function generatePositions(whales: Whale[]): Position[] {
  const positions: Position[] = [];
  let id = 0;

  for (const whale of whales.filter((w) => w.openPositions > 0)) {
    for (let i = 0; i < Math.min(whale.openPositions, 4); i++) {
      const symbol = pick(SYMBOLS);
      const side = Math.random() > 0.45 ? "long" : "short";
      const entryPrice = rand(0.001, 95_000);
      const markPrice = entryPrice * (1 + rand(-0.08, 0.08));
      const size = rand(10_000, 5_000_000);
      const leverage = rand(1, 25);
      const priceDiff = side === "long" ? markPrice - entryPrice : entryPrice - markPrice;
      const unrealizedPnl = (priceDiff / entryPrice) * size;
      const liqDist = (1 / leverage) * entryPrice * (side === "long" ? -1 : 1);

      positions.push({
        id: `pos_${id++}`,
        whaleId: whale.id,
        whaleLabel: whale.label,
        symbol,
        side,
        size,
        entryPrice,
        markPrice,
        leverage,
        unrealizedPnl,
        unrealizedPnlPct: unrealizedPnl / size,
        liquidationPrice: entryPrice + liqDist,
        openedAt: new Date(Date.now() - rand(0, 86_400_000)).toISOString(),
        isNew: Math.random() > 0.85,
      } satisfies Position);
    }
  }

  return positions;
}

// ─── Alerts ──────────────────────────────────────────────────
export function generateAlerts(whales: Whale[], count = 30): WhaleAlert[] {
  const types: WhaleAlert["type"][] = [
    "position_open", "position_open", "position_open",
    "position_close", "position_close",
    "large_trade", "large_trade",
    "liquidation",
    "leverage_spike",
    "pnl_milestone",
  ];

  return Array.from({ length: count }, (_, i) => {
    const whale = pick(whales);
    const type = pick(types);
    const symbol = pick(SYMBOLS);
    const side = Math.random() > 0.45 ? "long" : ("short" as const);
    const size = rand(100_000, 10_000_000);
    const leverage = rand(5, 50);

    const messages: Record<WhaleAlert["type"], string> = {
      position_open: `Opened ${side} ${symbol} — $${(size / 1000).toFixed(0)}K @ ${leverage.toFixed(1)}x leverage`,
      position_close: `Closed ${symbol} position with ${Math.random() > 0.5 ? "+" : "-"}$${(rand(10_000, 500_000) / 1000).toFixed(0)}K PnL`,
      liquidation: `Liquidated on ${symbol} ${side} — lost $${(rand(10_000, 200_000) / 1000).toFixed(0)}K`,
      large_trade: `Massive ${symbol} ${side} — $${(size / 1_000_000).toFixed(1)}M notional`,
      leverage_spike: `Opened ${symbol} at ${leverage.toFixed(0)}x leverage — high risk`,
      pnl_milestone: `Hit $${(rand(500_000, 5_000_000) / 1_000_000).toFixed(1)}M total PnL milestone`,
    };

    const severities: Record<WhaleAlert["type"], WhaleAlert["severity"]> = {
      position_open: "low",
      position_close: "medium",
      liquidation: "critical",
      large_trade: "high",
      leverage_spike: "high",
      pnl_milestone: "medium",
    };

    return {
      id: `alert_${i}`,
      type,
      whaleId: whale.id,
      whaleLabel: whale.label,
      symbol,
      side,
      size,
      leverage: type === "leverage_spike" ? leverage : undefined,
      pnl: type === "pnl_milestone" ? rand(500_000, 5_000_000) : undefined,
      message: messages[type],
      timestamp: new Date(Date.now() - rand(0, 3_600_000)).toISOString(),
      isRead: i > 8,
      severity: severities[type],
    } satisfies WhaleAlert;
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// ─── Market Signals ──────────────────────────────────────────
export function generateMarketSignals(): MarketSignal[] {
  const prices: Record<string, number> = {
    BTC: 67_432, ETH: 3_521, SOL: 178, AVAX: 38, ARB: 1.12,
    OP: 2.44, DOGE: 0.172, PEPE: 0.00001432, WIF: 3.21, JUP: 1.18,
  };

  return Object.entries(prices).map(([symbol, price]) => {
    const longPct = rand(0.35, 0.75);
    const shortPct = 1 - longPct;
    const bias = longPct > 0.6 ? "long" : longPct < 0.4 ? "short" : "neutral";

    return {
      symbol,
      bias: bias as MarketSignal["bias"],
      confidence: Math.abs(longPct - 0.5) * 2,
      longPct,
      shortPct,
      topWhaleBias: bias as MarketSignal["bias"],
      volumeLong: rand(10_000_000, 500_000_000) * longPct,
      volumeShort: rand(10_000_000, 500_000_000) * shortPct,
      price,
      priceChange24h: rand(-0.08, 0.12),
      updatedAt: new Date().toISOString(),
    } satisfies MarketSignal;
  });
}

// ─── Ticker ──────────────────────────────────────────────────
export function generateTicker(): TickerItem[] {
  const biases: MarketSignal["bias"][] = ["long", "short", "neutral"];
  const allSymbols = SYMBOLS;
  const prices: Record<string, number> = {
    BTC: 67432, ETH: 3521, SOL: 178, AVAX: 38, ARB: 1.12,
    OP: 2.44, DOGE: 0.172, PEPE: 0.00001432, WIF: 3.21, JUP: 1.18,
    PYTH: 0.54, TIA: 8.72, INJ: 28.4, SUI: 1.84, APT: 9.1,
  };

  return allSymbols.map((symbol) => ({
    symbol,
    price: prices[symbol] ?? rand(0.01, 100),
    change24h: rand(-0.1, 0.15),
    volume24h: rand(10_000_000, 2_000_000_000),
    bias: pick(biases),
  }));
}

// ─── Dashboard Stats ─────────────────────────────────────────
export function generateDashboardStats(whales: Whale[]): DashboardStats {
  const pnls = whales.map((w) => w.pnl24h).sort((a, b) => b - a);
  return {
    totalWhalesTracked: whales.length,
    activeWhales: whales.filter((w) => w.isActive).length,
    totalOpenPositions: whales.reduce((s, w) => s + w.openPositions, 0),
    totalNotionalLong: rand(500_000_000, 5_000_000_000),
    totalNotionalShort: rand(300_000_000, 3_000_000_000),
    alertsLast24h: randInt(45, 200),
    topGainerPnl: pnls[0],
    topLoserPnl: pnls[pnls.length - 1],
  };
}

// ─── PnL Chart Data ──────────────────────────────────────────
export function generatePnlHistory(days = 30): PnlDataPoint[] {
  let cumulative = 0;
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - i) * 86_400_000);
    const pnl = rand(-200_000, 400_000);
    cumulative += pnl;
    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      pnl,
      cumulative,
    };
  });
}

// ─── Activity Data ───────────────────────────────────────────
export function generateWhaleActivity(): WhaleActivityPoint[] {
  return Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, "0")}:00`,
    opens: randInt(2, 20),
    closes: randInt(1, 15),
    volume: rand(1_000_000, 50_000_000),
  }));
}

// ─── Funding Rates ───────────────────────────────────────────
export function generateFundingRates(): FundingRate[] {
  return SYMBOLS.slice(0, 8).map((symbol) => ({
    symbol,
    rate: rand(-0.002, 0.003),
    nextFunding: new Date(Date.now() + rand(3_600_000, 28_800_000)).toISOString(),
    longPremium: rand(-0.001, 0.002),
  }));
}
