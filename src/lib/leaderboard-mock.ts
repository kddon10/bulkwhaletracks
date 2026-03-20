/**
 * leaderboard-mock.ts
 * ─────────────────────────────────────────────────────────────
 * Realistic fallback data used when the live scrape fails.
 * Shaped identically to LeaderboardTrader so the frontend
 * never has to handle a different type.
 */

import type { LeaderboardTrader } from "@/types/leaderboard";

export const MOCK_LEADERBOARD: LeaderboardTrader[] = [
  {
    rank: 1, address: "0x4f3abc12d7e89c01f23a45b6789cde01f2a3b4c5",
    shortAddress: "0x4f3a…b4c5", label: "0xVoltaire",
    tier: "apex", isProfitable: true,
    pnlTotal: 2_847_500, pnl24h: 482_000,  pnl7d: 890_000,
    winRate: 0.874, tradesCount: 412, volume: 1_240_000_000,
  },
  {
    rank: 2, address: "0xa12b77ff9900aabb1122334455667788990011aa",
    shortAddress: "0xa12b…11aa", label: "SirenCap",
    tier: "apex", isProfitable: true,
    pnlTotal: 1_943_200, pnl24h: 291_000, pnl7d: 540_000,
    winRate: 0.811, tradesCount: 287, volume: 860_000_000,
  },
  {
    rank: 3, address: "0x9c00b3d2aa11ff228844cc77dd993311ee554477",
    shortAddress: "0x9c00…4477", label: "NightOwl",
    tier: "elite", isProfitable: true,
    pnlTotal: 881_000, pnl24h: 128_000, pnl7d: 210_000,
    winRate: 0.748, tradesCount: 198, volume: 340_000_000,
  },
  {
    rank: 4, address: "0xf71019ca33bb4422dd5566778899aabb11ccddee",
    shortAddress: "0xf710…ddee", label: "IronHands",
    tier: "elite", isProfitable: true,
    pnlTotal: 612_000, pnl24h: -89_000, pnl7d: -44_000,
    winRate: 0.635, tradesCount: 301, volume: 175_000_000,
  },
  {
    rank: 5, address: "0x3d8ea021ff119900778822cc44dd66ee88002244",
    shortAddress: "0x3d8e…2244", label: "AlphaSeeker",
    tier: "elite", isProfitable: true,
    pnlTotal: 348_000, pnl24h: -47_000, pnl7d: 88_000,
    winRate: 0.662, tradesCount: 155, volume: 210_000_000,
  },
  {
    rank: 6, address: "0x2b5ce83a009911cc44dd882233aa55bb77ccee11",
    shortAddress: "0x2b5c…ee11", label: "ChainGhost",
    tier: "pro", isProfitable: false,
    pnlTotal: -124_000, pnl24h: 34_000, pnl7d: -21_000,
    winRate: 0.471, tradesCount: 88, volume: 98_000_000,
  },
  {
    rank: 7, address: "0x1a44f203cc8811dd99aabb4455ff6677ee889900",
    shortAddress: "0x1a44…9900", label: "QuantumLeap",
    tier: "pro", isProfitable: false,
    pnlTotal: -391_000, pnl24h: 12_000, pnl7d: -88_000,
    winRate: 0.513, tradesCount: 64, volume: 44_000_000,
  },
  {
    rank: 8, address: "0x7e9dbb12441188cc22dd44ee66ff0011aa22bb33",
    shortAddress: "0x7e9d…bb33", label: "0xPhoenix",
    tier: "pro", isProfitable: true,
    pnlTotal: 219_000, pnl24h: 78_000, pnl7d: 145_000,
    winRate: 0.698, tradesCount: 223, volume: 312_000_000,
  },
  {
    rank: 9, address: "0xcc804401ff22ee8811aa33bb55cc77dd99001122",
    shortAddress: "0xcc80…1122", label: "Meridian",
    tier: "retail", isProfitable: true,
    pnlTotal: 88_400, pnl24h: -12_000, pnl7d: 42_000,
    winRate: 0.581, tradesCount: 119, volume: 67_000_000,
  },
  {
    rank: 10, address: "0x551490debb33aa1155cc77dd991122ee44ff6688",
    shortAddress: "0x5514…6688", label: "DeltaForce",
    tier: "retail", isProfitable: false,
    pnlTotal: -52_000, pnl24h: 8_200, pnl7d: -18_000,
    winRate: 0.448, tradesCount: 77, volume: 29_000_000,
  },
];
