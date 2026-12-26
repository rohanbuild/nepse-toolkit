# nepse-toolkit

[![npm version](https://img.shields.io/npm/v/nepse-toolkit.svg)](https://www.npmjs.com/package/nepse-toolkit)
[![npm downloads](https://img.shields.io/npm/dm/nepse-toolkit.svg)](https://www.npmjs.com/package/nepse-toolkit)
[![license](https://img.shields.io/npm/l/nepse-toolkit.svg)](./LICENSE)

Zero-dependency TypeScript and JavaScript utilities for the **Nepal Stock Exchange (NEPSE)**.

Built and maintained by [Nepali Sharemarket](https://www.nepalisharemarket.com) — use the live web version at [nepalisharemarket.com/share-calculator-nepal](https://www.nepalisharemarket.com/share-calculator-nepal) and the verified broker directory at [nepalisharemarket.com/tms-login](https://www.nepalisharemarket.com/tms-login).

## Features

- **SEBON 2026 Share Calculator** — exact equity brokerage slabs (0.36% to 0.24%, Rs. 10 minimum), 0.015% SEBON fee, Rs. 25 DP charge, and Capital Gains Tax (5% short-term ≤365d, 3.75% long-term >365d per Sep 22, 2026 Nepal Gazette, 10% institutional).
- **WACC Calculator** — weighted average cost across secondary purchases, IPO/FPO allotments, right shares, and bonus shares.
- **Bonus & Right Price Adjustments** — post-book-close adjusted share price helpers.
- **NEPSE Circuit Limits** — `±15%` daily stock circuit, `±2%` per-order price band, and `±5% / ±8%` NEPSE Index circuit breakers.
- **92 Verified NEPSE Brokers** — complete directory with official NEPSE TMS, ATrad OMS, Naasa X, and NSD login URLs.
- **NPR Formatting & Market Hours** — Nepali/Indian comma grouping, Arba/Crore/Lakh units, and Monday–Friday (UTC+5:45) NEPSE session helpers.
- **Zero runtime dependencies** — ships dual ESM + CommonJS builds with full TypeScript definitions.

## Installation

```bash
npm install nepse-toolkit
```

## Quick Start

### Buy & Sell Share Calculator (SEBON 2026)

```ts
import { calculateBuy, calculateSell } from "nepse-toolkit";

const buy = calculateBuy({ quantity: 100, price: 500 });
// {
//   grossAmount: 50000,
//   commissionRate: 0.0036,
//   brokerCommission: 180,
//   sebonFee: 7.5,
//   dpCharge: 25,
//   totalCharges: 212.5,
//   totalPayable: 50212.5,
//   costPerShare: 502.13
// }

const sell = calculateSell({
  quantity: 100,
  sellPrice: 600,
  wacc: buy.costPerShare,
  investorType: "individual", // "individual" | "institutional"
  holdingTerm: "short_term",  // "short_term" (5%, <=365d) | "long_term" (3.75%, >365d)
});
```

### WACC Calculator

```ts
import { calculateWacc } from "nepse-toolkit";

const wacc = calculateWacc([
  { quantity: 10, price: 100, type: "ipo" },
  { quantity: 50, price: 500, type: "secondary" },
  { quantity: 6, type: "bonus" }, // defaults to Rs. 100 CDSC par value
]);
// { totalQuantity: 66, totalCost: 26728.75, wacc: 404.98 }
```

### Bonus & Right Share Price Adjustment

```ts
import { adjustBonusPrice, adjustRightPrice, adjustCombinedPrice } from "nepse-toolkit";

adjustBonusPrice(1000, 25);           // 800
adjustRightPrice(500, 100);           // 300
adjustCombinedPrice(600, 20, 50);     // 382.35
```

### NEPSE Circuit Limits (`±15%` Stock & `±5% / ±8%` Index)

```ts
import { calculateCircuitLimits, calculateIndexCircuitBreakers } from "nepse-toolkit";

calculateCircuitLimits(1000);
// { previousClose: 1000, upperLimit: 1150, lowerLimit: 850, orderUpperLimit: 1020, orderLowerLimit: 980 }

calculateIndexCircuitBreakers(2600);
// { previousClose: 2600, halt15MinUpper: 2730, halt15MinLower: 2470, haltFullDayUpper: 2808, haltFullDayLower: 2392 }
```

### All 92 Verified NEPSE Brokers & TMS Login URLs

```ts
import { getBroker, getBrokerTmsUrl, listBrokers, searchBrokers } from "nepse-toolkit";

getBrokerTmsUrl(58);      // "https://x.naasasecurities.com.np/login"
getBrokerTmsUrl(49);      // "https://tms49.nepsetms.com.np/login"
getBrokerTmsUrl(75);      // "https://tms.nimbstock.com.np/atsweb/login"
getBrokerTmsUrl("tms01"); // "https://tms01.nepsetms.com.np/login"

getBroker(75);
// {
//   code: 75,
//   paddedCode: "75",
//   name: "NIMB Stock Markets Limited",
//   tmsHost: "tms.nimbstock.com.np",
//   tmsUrl: "https://tms.nimbstock.com.np/atsweb/login",
//   platform: "atrad",
//   platformLabel: "ATrad",
//   searchAliases: ["mega stock markets", "nimb"]
// }

listBrokers("atrad");       // All 18 ATrad OMS brokers
searchBrokers("naasa");     // Search by code, name, host, platform, or alias
```

### NPR Formatting & Market Session

```ts
import { formatNPR, formatNepaliUnits, isNepseTradingDay, getNepseMarketSession } from "nepse-toolkit";

formatNPR(1234567.5);              // "Rs. 12,34,567.50"
formatNepaliUnits(2_450_000_000);  // "Rs. 2.45 Arba"
formatNepaliUnits(15_000_000);     // "Rs. 1.50 Crore"
isNepseTradingDay();               // true on Monday–Friday (NPT)
getNepseMarketSession();           // "pre-open" | "continuous" | "closed"
```

## Free NEPSE API — Live Nepal Stock Exchange Data

Access NEPSE indices, stock prices, market turnover, top movers, listed companies, and individual stock fundamentals (EPS, P/E, Book Value, PBV, ROE, dividend history) through a **free cached REST API** for eligible public websites.

- **Official Developer Portal & API Docs:** [https://dev.nepalisharemarket.com](https://dev.nepalisharemarket.com)
- **Live Working Demo:** [https://nepse.poudelrohan.com.np](https://nepse.poudelrohan.com.np)

### Authentication, Caching & Free-Tier Rules
- **Header:** `x-api-key: YOUR_API_KEY` (instant activation via [dev.nepalisharemarket.com](https://dev.nepalisharemarket.com))
- **Rate Limit:** 30 requests / minute per API key
- **Data Freshness & Caching:** Live market endpoints are cached for **45 seconds**; company fundamentals & dividend history are cached for **30 minutes** (sourced from official Nepal Stock Exchange / CDSC feeds; informational use only).
- **Eligibility & Attribution:** Free for live, public websites displaying a visible, crawlable `dofollow` attribution link (`Data by Nepali Sharemarket` → `https://www.nepalisharemarket.com`). Localhost and GitHub repo URLs are not eligible for free production keys.

### JavaScript / Node.js Example

```js
const res = await fetch(
  "https://www.nepalisharemarket.com/api/v1/nepse/company?symbol=NABIL",
  { headers: { "x-api-key": process.env.NSM_API_KEY } }
);
const { company } = await res.json();
console.log(company.symbol, company.ltp, company.fundamentals.peRatio);
```

### Python Example

```python
import os, requests

res = requests.get(
    "https://www.nepalisharemarket.com/api/v1/nepse/live",
    params={"view": "summary"},
    headers={"x-api-key": os.environ["NSM_API_KEY"]},
    timeout=10,
)
data = res.json()
print(data["marketStatus"], data["nepseIndex"])
```

### Sample JSON Response (`GET /api/v1/nepse/company?symbol=NABIL`, as of Dec 23, 2026)

```json
{
  "ok": true,
  "cached": true,
  "company": {
    "symbol": "NABIL",
    "name": "Nabil Bank Limited",
    "sector": "Commercial Banks",
    "ltp": 555,
    "change": 3.5,
    "changePercent": 0.63,
    "turnover": 21432655.7,
    "marketCap": 157674658065,
    "fundamentals": {
      "eps": 33.89,
      "peRatio": 16.38,
      "bookValue": 233.9,
      "pbv": 2.37,
      "roe": 13.99,
      "reportPeriod": "083/084 · q1"
    },
    "latestDividend": {
      "fiscalYear": "2082/83",
      "bonus": 5,
      "cash": 10.8,
      "total": 15.8,
      "bookClosureDate": "2026-09-30"
    }
  }
}
```

## Related Tools & Open Data

- **Live NEPSE Market & Charts:** [nepalisharemarket.com/live-market](https://www.nepalisharemarket.com/live-market)
- **Web Share & WACC Calculator:** [nepalisharemarket.com/share-calculator-nepal](https://www.nepalisharemarket.com/share-calculator-nepal)
- **All 92 NEPSE Broker TMS Portals:** [nepalisharemarket.com/tms-login](https://www.nepalisharemarket.com/tms-login)
- **Live Floorsheet & Broker Analysis:** [nepalisharemarket.com/floorsheet](https://www.nepalisharemarket.com/floorsheet)
- **Android App:** [nepalisharemarket.com/download](https://www.nepalisharemarket.com/download)
- **Raw Floorsheet Dataset:** [github.com/rohanbuild/Raw_Floorsheet](https://github.com/rohanbuild/Raw_Floorsheet)

## License

MIT © [Rohan Poudel](https://poudelrohan.com.np)
