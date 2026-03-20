# 🐋 Bulk Whale Copilot

> Institutional-grade crypto whale tracking & market intelligence dashboard

A professional trading analytics dashboard built with Next.js 14, Tailwind CSS, and TypeScript. Track top traders (whales), monitor their positions in real-time, get behavior analysis, and receive market signals.

---

## ✨ Features

- **🐋 Whale Tracker** — Ranked leaderboard with win rate, PnL, leverage, and long/short bias
- **📊 Live Positions** — All open positions across tracked wallets with unrealized PnL
- **🔔 Whale Alerts** — Real-time alerts for large trades, liquidations, and position opens/closes
- **📈 Market Signals** — Whale consensus long/short bias per asset with confidence meter
- **📉 PnL Charts** — Aggregate cumulative PnL over time with area chart
- **⚡ Activity Heatmap** — Hourly position opens vs closes bar chart
- **💸 Funding Rates** — Real-time funding rates across major perp markets
- **🏆 Top Performers** — 24h leaderboard with tier badges

---

## 🎨 Design System

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `bg-base` | `#080B10` | Page background |
| `bg-surface` | `#0D1117` | Card backgrounds |
| `bg-elevated` | `#111827` | Raised panels |
| `brand` | `#00D4FF` | Primary accent / electric cyan |
| `bull` | `#00E5A0` | Positive PnL / Long bias |
| `bear` | `#FF3B5C` | Negative PnL / Short bias |
| `warn` | `#F59E0B` | Warnings / medium leverage |
| `text-primary` | `#E8EDF5` | Main text |
| `text-secondary` | `#8A9BB5` | Subtext |
| `text-muted` | `#4A5A72` | Labels / metadata |

### Typography

- **Display**: `Share Tech Mono` — Logo, section labels, monospace UI
- **Body**: `DM Sans` — Prose, buttons, navigation
- **Monospace**: `JetBrains Mono` — Numbers, addresses, values

### Component Classes

```css
/* Cards */
.card           /* Base card */
.card-hover     /* Hoverable card */
.card-elevated  /* Raised card */

/* Buttons */
.btn-primary    /* CTA button */
.btn-secondary  /* Secondary action */
.btn-ghost      /* Ghost/icon button */
.btn-bull       /* Long/green action */
.btn-bear       /* Short/red action */

/* Badges */
.badge-bull     /* Long badge */
.badge-bear     /* Short badge */
.badge-brand    /* Brand accent badge */
.badge-warn     /* Warning badge */

/* Numbers */
.num-bull       /* Positive number */
.num-bear       /* Negative number */
.num-neutral    /* Neutral number */
```

---

## 🗂️ Project Structure

```
bulk-whale-copilot/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── whales/route.ts
│   │   │   ├── positions/route.ts
│   │   │   ├── alerts/route.ts
│   │   │   └── signals/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── alerts/
│   │   │   └── AlertsFeed.tsx
│   │   ├── charts/
│   │   │   ├── PnlChart.tsx
│   │   │   └── ActivityChart.tsx
│   │   ├── dashboard/
│   │   │   ├── Topbar.tsx
│   │   │   ├── TickerTape.tsx
│   │   │   ├── StatsBar.tsx
│   │   │   ├── WhaleTable.tsx
│   │   │   ├── PositionsTable.tsx
│   │   │   ├── MarketSignals.tsx
│   │   │   ├── FundingRates.tsx
│   │   │   └── TopPerformers.tsx
│   │   └── ui/             ← (extend with shadcn/radix components)
│   ├── hooks/              ← (add custom hooks: useWhales, useAlerts, etc.)
│   ├── lib/
│   │   ├── mock-data.ts    ← Mock data generators (replace with real API)
│   │   └── utils.ts        ← Formatting + utility helpers
│   └── types/
│       └── index.ts        ← All TypeScript types
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm / yarn / pnpm

### Installation

```bash
# Clone or copy the project
cd bulk-whale-copilot

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Build for Production

```bash
npm run build
npm start
```

---

## 🔌 Connecting Real Data

The app currently uses mock data generators in `src/lib/mock-data.ts`. To connect real data:

1. **Replace API routes** in `src/app/api/` with actual HTTP calls to your data source
2. **Add custom hooks** in `src/hooks/` (e.g. `useWhales`, `useAlerts`) with SWR or React Query for polling
3. **WebSocket support** — add a WebSocket provider for live price feeds and alerts

### Suggested data sources:
- [Hyperliquid API](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api) — perp positions & trades
- [Nansen](https://nansen.ai/) — whale wallet tracking
- [Coinglass](https://coinglass.com/) — open interest & funding rates
- [CoinGecko](https://coingecko.com/api) — token prices

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `next` 14 | React framework (App Router) |
| `tailwindcss` | Utility-first CSS |
| `recharts` | PnL & activity charts |
| `lucide-react` | Icon library |
| `framer-motion` | Animations (ready to use) |
| `clsx` + `tailwind-merge` | Class merging utility |
| `date-fns` | Date formatting |

---

## 🎯 Roadmap

- [ ] WebSocket real-time data feed
- [ ] Whale wallet deep-dive modal
- [ ] Copy trading alerts & notifications
- [ ] Portfolio tracker integration
- [ ] Dark/light theme toggle
- [ ] Mobile responsive sidebar nav
- [ ] Export to CSV / PDF

---

*Built for educational and analytical purposes. Not financial advice.*
