/**
 * analyzeTrader.test.ts
 * ─────────────────────────────────────────────────────────────
 * Run with:  npx tsx src/lib/analyzeTrader.test.ts
 * (no test runner needed — plain assertions logged to console)
 */

import { analyzeTrader, analyzeTraders, type TraderInput } from "./analyzeTrader";

// ─── Mini test harness ────────────────────────────────────────

let passed = 0;
let failed = 0;

function expect(label: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label}`);
    console.error(`     expected: ${JSON.stringify(expected)}`);
    console.error(`     received: ${JSON.stringify(actual)}`);
    failed++;
  }
}

function expectContains(label: string, actual: string, substring: string) {
  const ok = actual.toLowerCase().includes(substring.toLowerCase());
  if (ok) {
    console.log(`  ✓  ${label}`);
    passed++;
  } else {
    console.error(`  ✗  ${label}`);
    console.error(`     expected "${actual}" to contain "${substring}"`);
    failed++;
  }
}

function describe(name: string, fn: () => void) {
  console.log(`\n${name}`);
  console.log("─".repeat(52));
  fn();
}

// ─── Test data fixtures ───────────────────────────────────────

const SNIPER: TraderInput = {
  tradesCount: 90,
  totalPnl: 420_000,
  wins: 72,
  losses: 18,
  avgLeverage: 6.0,
};

const SAFE: TraderInput = {
  tradesCount: 240,
  totalPnl: 88_000,
  wins: 145,
  losses: 95,
  avgLeverage: 3.2,
};

const DEGEN_LOSER: TraderInput = {
  tradesCount: 310,
  totalPnl: -180_000,
  wins: 120,
  losses: 190,
  avgLeverage: 24.5,
};

const DEGEN_LUCKY: TraderInput = {
  tradesCount: 180,
  totalPnl: 95_000,
  wins: 88,
  losses: 92,
  avgLeverage: 18.0,
};

const MOMENTUM: TraderInput = {
  tradesCount: 480,
  totalPnl: 310_000,
  wins: 295,
  losses: 185,
  avgLeverage: 8.5,
};

const ZERO_TRADES: TraderInput = {
  tradesCount: 0,
  totalPnl: 0,
  wins: 0,
  losses: 0,
  avgLeverage: 0,
};

// ─── Classification tests ─────────────────────────────────────

describe("Classification — Sniper", () => {
  const r = analyzeTrader(SNIPER);
  expect("classification is Sniper",              r.classification, "Sniper");
  expect("win rate ≥ 0.70",                       r.winRate >= 0.70, true);
  expect("riskLevel is low or medium",            ["low","medium"].includes(r.riskLevel), true);
  expect("edgeScore > 50",                        r.edgeScore > 50, true);
  expect("winRateLabel formatted",               r.winRateLabel, "80.0%");
  expect("avgLeverageLabel formatted",           r.avgLeverageLabel, "6.0x");
});

describe("Classification — Safe Trader", () => {
  const r = analyzeTrader(SAFE);
  expect("classification is Safe Trader",         r.classification, "Safe Trader");
  expect("riskLevel is low",                      r.riskLevel, "low");
  expect("winRate between 0.45–0.70",             r.winRate >= 0.45 && r.winRate < 0.70, true);
  expect("insight is non-empty string",           typeof r.insight === "string" && r.insight.length > 0, true);
});

describe("Classification — Degenerate (losing)", () => {
  const r = analyzeTrader(DEGEN_LOSER);
  expect("classification is Degenerate",          r.classification, "Degenerate");
  expect("riskLevel is extreme",                  r.riskLevel, "extreme");
  expect("edgeScore < 40",                        r.edgeScore < 40, true);
  expectContains("insight mentions leverage or losses", r.insight, "lever");
});

describe("Classification — Degenerate (lucky / profitable)", () => {
  const r = analyzeTrader(DEGEN_LUCKY);
  expect("classification is still Degenerate",    r.classification, "Degenerate");
  expect("riskLevel is high",                     r.riskLevel, "high");
  expectContains("insight acknowledges profitability", r.insight, "positive");
});

describe("Classification — Momentum Chaser", () => {
  const r = analyzeTrader(MOMENTUM);
  expect("classification is Momentum Chaser",     r.classification, "Momentum Chaser");
  expect("winRate ≥ 0.55",                        r.winRate >= 0.55, true);
  expect("riskLevel is medium",                   r.riskLevel, "medium");
  expectContains("insight mentions trends or aggression", r.insight, "trend");
});

// ─── Edge-case tests ──────────────────────────────────────────

describe("Edge cases", () => {

  // Zero trades — should not throw
  const zero = analyzeTrader(ZERO_TRADES);
  expect("zero trades returns insight object",    typeof zero.insight, "string");
  expect("zero trades winRate is 0",              zero.winRate, 0);
  expect("zero trades edgeScore is 0",            zero.edgeScore, 0);
  expectContains("zero trades insight mentions data", zero.insight, "data");

  // Perfect trader — 100% win rate, low leverage
  const perfect = analyzeTrader({ tradesCount:50, totalPnl:500_000, wins:50, losses:0, avgLeverage:3 });
  expect("perfect trader is Sniper",              perfect.classification, "Sniper");
  expect("perfect win rate is 1.0",               perfect.winRate, 1);
  expect("perfect edgeScore is high",             perfect.edgeScore > 70, true);

  // Always losing — 0% win rate
  const alwaysLose = analyzeTrader({ tradesCount:60, totalPnl:-50_000, wins:0, losses:60, avgLeverage:10 });
  expect("always losing is Degenerate",           alwaysLose.classification, "Degenerate");
  expect("winRate is 0",                          alwaysLose.winRate, 0);

  // Exactly 50% win rate with low leverage — ambiguous, should be Safe Trader
  const coinFlip = analyzeTrader({ tradesCount:200, totalPnl:12_000, wins:100, losses:100, avgLeverage:2 });
  expect("coin-flip low-lev is Safe Trader",      coinFlip.classification, "Safe Trader");

  // High leverage but very high win rate — Sniper wins
  const highLevSniper = analyzeTrader({ tradesCount:80, totalPnl:300_000, wins:60, losses:20, avgLeverage:11.5 });
  expect("high-lev 75% WR is Sniper",             highLevSniper.classification, "Sniper");

  // Fractional input — rounding should produce clean labels
  const frac = analyzeTrader({ tradesCount:33, totalPnl:7_777, wins:22, losses:11, avgLeverage:7.123456 });
  expect("leverage label rounds to 1dp",          frac.avgLeverageLabel, "7.1x");
  expect("win rate label is formatted",           frac.winRateLabel, "66.7%");
});

// ─── Metric sanity tests ──────────────────────────────────────

describe("Metric ranges", () => {
  const cases = [SNIPER, SAFE, DEGEN_LOSER, MOMENTUM];
  for (const input of cases) {
    const r = analyzeTrader(input);
    expect(`consistency 0–1 (${r.classification})`,  r.metrics.consistency >= 0 && r.metrics.consistency <= 1, true);
    expect(`aggression 0–1 (${r.classification})`,   r.metrics.aggression  >= 0 && r.metrics.aggression  <= 1, true);
    expect(`proficiency 0–1 (${r.classification})`,  r.metrics.proficiency >= 0 && r.metrics.proficiency <= 1, true);
    expect(`activity 0–1 (${r.classification})`,     r.metrics.activity    >= 0 && r.metrics.activity    <= 1, true);
    expect(`edgeScore 0–100 (${r.classification})`,  r.edgeScore >= 0 && r.edgeScore <= 100, true);
  }
});

// ─── Batch helper test ────────────────────────────────────────

describe("analyzeTraders (batch)", () => {
  const batch = [SNIPER, SAFE, DEGEN_LOSER, MOMENTUM];
  const results = analyzeTraders(batch);
  expect("returns same length",                   results.length, 4);
  expect("each item has insight property",        results.every(r => "insight" in r), true);
  expect("original props preserved",             results[0].totalPnl, SNIPER.totalPnl);
});

// ─── Summary ─────────────────────────────────────────────────

console.log("\n" + "═".repeat(52));
console.log(`  ${passed} passed  |  ${failed} failed  |  ${passed + failed} total`);
console.log("═".repeat(52));
if (failed > 0) process.exit(1);
