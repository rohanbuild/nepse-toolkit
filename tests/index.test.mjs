import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import {
  BROKER_COUNT,
  NEPSE_BROKERS,
  getBrokerCommissionRate,
  calculateBrokerCommission,
  calculateBuy,
  calculateSell,
  calculateWacc,
  adjustBonusPrice,
  adjustRightPrice,
  adjustCombinedPrice,
  calculateCircuitLimits,
  calculateIndexCircuitBreakers,
  getBroker,
  getBrokerTmsUrl,
  listBrokers,
  searchBrokers,
  formatNPR,
  formatNepaliUnits,
  isNepseTradingDay,
  getNepseMarketSession,
} from "../dist/index.mjs";

const require = createRequire(import.meta.url);

test("CJS build loads and exports core functions", () => {
  const cjs = require("../dist/index.cjs");
  assert.equal(cjs.BROKER_COUNT, 92);
  assert.equal(typeof cjs.calculateBuy, "function");
  assert.equal(typeof cjs.getBrokerTmsUrl, "function");
});

test("SEBON 2026 broker commission slabs and Rs. 10 minimum", () => {
  assert.equal(getBrokerCommissionRate(10_000), 0.0036);
  assert.equal(getBrokerCommissionRate(50_000), 0.0036);
  assert.equal(getBrokerCommissionRate(100_000), 0.0033);
  assert.equal(getBrokerCommissionRate(1_000_000), 0.0031);
  assert.equal(getBrokerCommissionRate(5_000_000), 0.0027);
  assert.equal(getBrokerCommissionRate(15_000_000), 0.0024);

  assert.equal(calculateBrokerCommission(1_000), 10); // Rs. 10 minimum
  assert.equal(calculateBrokerCommission(100_000), 330);
});

test("calculateBuy computes exact NEPSE buy breakdown", () => {
  const res = calculateBuy({ quantity: 100, price: 500 });
  assert.equal(res.grossAmount, 50_000);
  assert.equal(res.commissionRate, 0.0036);
  assert.equal(res.brokerCommission, 180);
  assert.equal(res.sebonFee, 7.5);
  assert.equal(res.dpCharge, 25);
  assert.equal(res.totalCharges, 212.5);
  assert.equal(res.totalPayable, 50_212.5);
  assert.equal(res.costPerShare, 502.13);
});

test("calculateSell applies 5% short-term, 3.75% long-term, and 10% institutional CGT (Sep 2026)", () => {
  const shortTerm = calculateSell({
    quantity: 100,
    sellPrice: 600,
    wacc: 502.13,
    holdingTerm: "short_term",
  });
  assert.equal(shortTerm.grossAmount, 60_000);
  assert.equal(shortTerm.cgtRate, 0.05);
  assert.ok(shortTerm.capitalGainsTax > 0);
  assert.ok(shortTerm.netProfit > 0);

  const longTerm = calculateSell({
    quantity: 100,
    sellPrice: 600,
    wacc: 502.13,
    holdingTerm: "long_term",
  });
  assert.equal(longTerm.cgtRate, 0.0375);
  assert.ok(longTerm.netProfit > shortTerm.netProfit);

  const institutional = calculateSell({
    quantity: 100,
    sellPrice: 600,
    wacc: 502.13,
    investorType: "institutional",
  });
  assert.equal(institutional.cgtRate, 0.1);
  assert.ok(institutional.netProfit < shortTerm.netProfit);

  // Zero CGT on capital loss
  const loss = calculateSell({
    quantity: 100,
    sellPrice: 400,
    buyPrice: 500,
  });
  assert.equal(loss.capitalGainsTax, 0);
  assert.ok(loss.netProfit < 0);
});

test("calculateWacc handles mixed secondary, IPO, and bonus lots", () => {
  const res = calculateWacc([
    { quantity: 10, price: 100, type: "ipo" },
    { quantity: 50, price: 500, type: "secondary" },
    { quantity: 6, type: "bonus" }, // defaults to Rs. 100 par value
  ]);
  assert.equal(res.totalQuantity, 66);
  assert.ok(res.wacc > 390 && res.wacc < 420);
});

test("bonus, right, and combined price adjustments", () => {
  assert.equal(adjustBonusPrice(1000, 25), 800);
  assert.equal(adjustRightPrice(500, 100), 300);
  assert.equal(adjustCombinedPrice(600, 20, 50), 382.35);
});

test("NEPSE ±15% daily circuit limits and ±5%/±8% index breakers", () => {
  const stock = calculateCircuitLimits(1000);
  assert.equal(stock.upperLimit, 1150);
  assert.equal(stock.lowerLimit, 850);
  assert.equal(stock.orderUpperLimit, 1020);
  assert.equal(stock.orderLowerLimit, 980);

  const index = calculateIndexCircuitBreakers(2600);
  assert.equal(index.halt15MinUpper, 2730);
  assert.equal(index.halt15MinLower, 2470);
  assert.equal(index.haltFullDayUpper, 2808);
  assert.equal(index.haltFullDayLower, 2392);
});

test("broker directory has all 92 verified NEPSE brokers and portal overrides", () => {
  assert.equal(BROKER_COUNT, 92);
  assert.equal(NEPSE_BROKERS.length, 92);

  assert.equal(getBrokerTmsUrl(58), "https://x.naasasecurities.com.np/login");
  assert.equal(getBrokerTmsUrl("49"), "https://tms49.nepsetms.com.np/login");
  assert.equal(getBrokerTmsUrl("tms01"), "https://tms01.nepsetms.com.np/login");
  assert.equal(getBrokerTmsUrl(60), "https://nsd.nepsetms.com.np/login");
  assert.equal(getBrokerTmsUrl(75), "https://tms.nimbstock.com.np/atsweb/login");
  assert.equal(getBroker(75)?.name, "NIMB Stock Markets Limited");

  const atradBrokers = listBrokers("atrad");
  assert.equal(atradBrokers.length, 18);

  const inHouseBrokers = listBrokers("in-house");
  assert.equal(inHouseBrokers.length, 1);

  const nimbMatches = searchBrokers("mega stock");
  assert.equal(nimbMatches[0]?.code, 75);
});

test("NPR formatting and Nepali units", () => {
  assert.equal(formatNPR(1234567.5), "Rs. 12,34,567.50");
  assert.equal(formatNPR(-50000, { prefix: "NPR ", decimals: 0 }), "-NPR 50,000");
  assert.equal(formatNepaliUnits(2_450_000_000), "Rs. 2.45 Arba");
  assert.equal(formatNepaliUnits(15_000_000), "Rs. 1.50 Crore");
  assert.equal(formatNepaliUnits(350_000), "Rs. 3.50 Lakh");
});

test("NEPSE trading days and market sessions (UTC+5:45, Mon–Fri)", () => {
  // Monday 2026-12-21 11:30 NPT = 05:45 UTC
  const mondayOpen = new Date("2026-12-21T05:45:00Z");
  assert.equal(isNepseTradingDay(mondayOpen), true);
  assert.equal(getNepseMarketSession(mondayOpen), "continuous");

  // Monday 10:35 NPT = 04:50 UTC
  const mondayPreOpen = new Date("2026-12-21T04:50:00Z");
  assert.equal(getNepseMarketSession(mondayPreOpen), "pre-open");

  // Sunday 2026-12-20 12:00 NPT = 06:15 UTC (market closed Sat & Sun)
  const sunday = new Date("2026-12-20T06:15:00Z");
  assert.equal(isNepseTradingDay(sunday), false);
  assert.equal(getNepseMarketSession(sunday), "closed");
});
