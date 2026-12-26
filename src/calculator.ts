/**
 * Official SEBON 2026 NEPSE share calculator, WACC, bonus/right adjustments,
 * and ±15% stock / ±5% & ±8% index circuit limit helpers.
 */

export const SEBON_FEE_RATE = 0.00015; // 0.015%
export const DEFAULT_DP_CHARGE = 25; // Rs. 25 per scrip
export const MIN_BROKER_COMMISSION = 10; // Rs. 10 minimum brokerage

export const BROKER_COMMISSION_SLABS = [
  { maxAmount: 50_000, rate: 0.0036 },
  { maxAmount: 500_000, rate: 0.0033 },
  { maxAmount: 2_000_000, rate: 0.0031 },
  { maxAmount: 10_000_000, rate: 0.0027 },
  { maxAmount: Infinity, rate: 0.0024 },
] as const;

export const CGT_RATES = {
  short_term: 0.05, // 5.0% — resident individual holding <= 365 days (Nepal Gazette Sep 22, 2026)
  long_term: 0.0375, // 3.75% — resident individual holding > 365 days (Nepal Gazette Sep 22, 2026)
  institutional: 0.1, // 10.0% — institutional investor
} as const;

export type InvestorType = "individual" | "institutional";
export type HoldingTerm = "short_term" | "long_term";

export interface BuyInput {
  quantity: number;
  price: number;
  /** Depository Participant charge in NPR (defaults to Rs. 25). */
  dpCharge?: number;
}

export interface BuyResult {
  quantity: number;
  price: number;
  grossAmount: number;
  commissionRate: number;
  brokerCommission: number;
  sebonFee: number;
  dpCharge: number;
  totalCharges: number;
  totalPayable: number;
  costPerShare: number;
}

export interface SellInput {
  quantity: number;
  sellPrice: number;
  /** Exact WACC (cost per share including buy fees). Takes precedence over buyPrice. */
  wacc?: number;
  /** Purchase price per share (used to estimate buy-side WACC if `wacc` is not provided). */
  buyPrice?: number;
  investorType?: InvestorType;
  holdingTerm?: HoldingTerm;
  /** Depository Participant charge in NPR (defaults to Rs. 25). */
  dpCharge?: number;
}

export interface SellResult {
  quantity: number;
  sellPrice: number;
  grossAmount: number;
  commissionRate: number;
  brokerCommission: number;
  sebonFee: number;
  dpCharge: number;
  totalCharges: number;
  netBeforeTax: number;
  costBasisPerShare: number;
  totalCostBasis: number;
  profitBeforeTax: number;
  cgtRate: number;
  capitalGainsTax: number;
  netReceivable: number;
  netProfit: number;
  returnPercent: number;
}

export type WaccLotType = "secondary" | "ipo" | "fpo" | "right" | "bonus";

export interface WaccLot {
  quantity: number;
  /** Price per share. Defaults to Rs. 100 (par value) for `"bonus"` lots if omitted. */
  price?: number;
  /** Acquisition type (defaults to `"secondary"`). */
  type?: WaccLotType;
  /** Optional DP charge override for secondary lots (defaults to Rs. 25). */
  dpCharge?: number;
}

export interface WaccResult {
  totalQuantity: number;
  totalCost: number;
  wacc: number;
}

export interface CircuitLimits {
  previousClose: number;
  /** +15% NEPSE daily upper circuit limit */
  upperLimit: number;
  /** -15% NEPSE daily lower circuit limit */
  lowerLimit: number;
  /** +2% per-order upper price band */
  orderUpperLimit: number;
  /** -2% per-order lower price band */
  orderLowerLimit: number;
}

export interface IndexCircuitBreakers {
  previousClose: number;
  /** ±5% market halt for 15 minutes (during first 2 trading hours) */
  halt15MinUpper: number;
  halt15MinLower: number;
  /** ±8% full-day market trading halt */
  haltFullDayUpper: number;
  haltFullDayLower: number;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function assertPositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive finite number.`);
  }
}

function assertNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative finite number.`);
  }
}

/**
 * Returns the official SEBON 2026 equity brokerage rate (as a decimal, e.g. 0.0036 for 0.36%)
 * for a given transaction amount in NPR.
 */
export function getBrokerCommissionRate(amount: number): number {
  assertNonNegative(amount, "amount");
  for (const slab of BROKER_COMMISSION_SLABS) {
    if (amount <= slab.maxAmount) {
      return slab.rate;
    }
  }
  return 0.0024;
}

/**
 * Calculates the SEBON 2026 broker commission in NPR, applying the Rs. 10 minimum.
 */
export function calculateBrokerCommission(amount: number): number {
  assertNonNegative(amount, "amount");
  if (amount === 0) return 0;
  const rate = getBrokerCommissionRate(amount);
  return round2(Math.max(MIN_BROKER_COMMISSION, amount * rate));
}

/**
 * Calculates total payable amount, brokerage, SEBON fee, DP charge, and effective cost per share
 * for a NEPSE secondary market share purchase.
 */
export function calculateBuy(input: BuyInput): BuyResult {
  const { quantity, price, dpCharge = DEFAULT_DP_CHARGE } = input;
  assertPositive(quantity, "quantity");
  assertPositive(price, "price");
  assertNonNegative(dpCharge, "dpCharge");

  const grossAmount = round2(quantity * price);
  const commissionRate = getBrokerCommissionRate(grossAmount);
  const brokerCommission = calculateBrokerCommission(grossAmount);
  const sebonFee = round2(grossAmount * SEBON_FEE_RATE);
  const totalCharges = round2(brokerCommission + sebonFee + dpCharge);
  const totalPayable = round2(grossAmount + totalCharges);
  const costPerShare = round2(totalPayable / quantity);

  return {
    quantity,
    price,
    grossAmount,
    commissionRate,
    brokerCommission,
    sebonFee,
    dpCharge,
    totalCharges,
    totalPayable,
    costPerShare,
  };
}

/**
 * Calculates net receivable, Capital Gains Tax (5%, 7.5%, or 10%), and net profit/loss
 * for a NEPSE secondary market share sale.
 */
export function calculateSell(input: SellInput): SellResult {
  const {
    quantity,
    sellPrice,
    wacc,
    buyPrice,
    investorType = "individual",
    holdingTerm = "short_term",
    dpCharge = DEFAULT_DP_CHARGE,
  } = input;

  assertPositive(quantity, "quantity");
  assertPositive(sellPrice, "sellPrice");
  assertNonNegative(dpCharge, "dpCharge");

  if (wacc === undefined && buyPrice === undefined) {
    throw new Error("Either `wacc` or `buyPrice` must be provided to calculateSell.");
  }

  let costBasisPerShare: number;
  if (wacc !== undefined) {
    assertNonNegative(wacc, "wacc");
    costBasisPerShare = wacc;
  } else {
    assertPositive(buyPrice as number, "buyPrice");
    costBasisPerShare = calculateBuy({
      quantity,
      price: buyPrice as number,
      dpCharge,
    }).costPerShare;
  }

  const grossAmount = round2(quantity * sellPrice);
  const commissionRate = getBrokerCommissionRate(grossAmount);
  const brokerCommission = calculateBrokerCommission(grossAmount);
  const sebonFee = round2(grossAmount * SEBON_FEE_RATE);
  const totalCharges = round2(brokerCommission + sebonFee + dpCharge);
  const netBeforeTax = round2(grossAmount - totalCharges);
  const totalCostBasis = round2(costBasisPerShare * quantity);
  const profitBeforeTax = round2(netBeforeTax - totalCostBasis);

  const cgtRate =
    investorType === "institutional"
      ? CGT_RATES.institutional
      : holdingTerm === "long_term"
        ? CGT_RATES.long_term
        : CGT_RATES.short_term;

  const capitalGainsTax =
    profitBeforeTax > 0 ? round2(profitBeforeTax * cgtRate) : 0;
  const netReceivable = round2(netBeforeTax - capitalGainsTax);
  const netProfit = round2(netReceivable - totalCostBasis);
  const returnPercent =
    totalCostBasis > 0 ? round2((netProfit / totalCostBasis) * 100) : 0;

  return {
    quantity,
    sellPrice,
    grossAmount,
    commissionRate,
    brokerCommission,
    sebonFee,
    dpCharge,
    totalCharges,
    netBeforeTax,
    costBasisPerShare: round2(costBasisPerShare),
    totalCostBasis,
    profitBeforeTax,
    cgtRate,
    capitalGainsTax,
    netReceivable,
    netProfit,
    returnPercent,
  };
}

/**
 * Calculates Weighted Average Cost of Capital (WACC) across multiple NEPSE share lots
 * (secondary purchases, IPO/FPO allotments, right shares, and bonus shares).
 */
export function calculateWacc(lots: WaccLot[]): WaccResult {
  if (!Array.isArray(lots) || lots.length === 0) {
    throw new Error("At least one lot is required to calculate WACC.");
  }

  let totalQuantity = 0;
  let totalCost = 0;

  for (const lot of lots) {
    const type = lot.type ?? "secondary";
    assertPositive(lot.quantity, "lot.quantity");

    if (type === "secondary") {
      if (lot.price === undefined) {
        throw new Error("`price` is required for secondary purchase lots.");
      }
      const buy = calculateBuy({
        quantity: lot.quantity,
        price: lot.price,
        dpCharge: lot.dpCharge,
      });
      totalQuantity += lot.quantity;
      totalCost += buy.totalPayable;
    } else if (type === "bonus") {
      const bonusBasePrice = lot.price ?? 100; // CDSC MeroShare par value default
      assertNonNegative(bonusBasePrice, "lot.price");
      totalQuantity += lot.quantity;
      totalCost += lot.quantity * bonusBasePrice;
    } else {
      const primaryPrice = lot.price ?? 100;
      assertNonNegative(primaryPrice, "lot.price");
      totalQuantity += lot.quantity;
      totalCost += lot.quantity * primaryPrice;
    }
  }

  const roundedCost = round2(totalCost);
  return {
    totalQuantity,
    totalCost: roundedCost,
    wacc: round2(roundedCost / totalQuantity),
  };
}

/**
 * Calculates the post-book-close adjusted share price after a bonus share issue.
 * Formula: closingPrice / (1 + bonusPercent / 100)
 */
export function adjustBonusPrice(
  closingPrice: number,
  bonusPercent: number
): number {
  assertPositive(closingPrice, "closingPrice");
  assertNonNegative(bonusPercent, "bonusPercent");
  return round2(closingPrice / (1 + bonusPercent / 100));
}

/**
 * Calculates the post-book-close adjusted share price after a right share issue.
 * Formula: (closingPrice + parValue * rightPercent / 100) / (1 + rightPercent / 100)
 */
export function adjustRightPrice(
  closingPrice: number,
  rightPercent: number,
  parValue = 100
): number {
  assertPositive(closingPrice, "closingPrice");
  assertNonNegative(rightPercent, "rightPercent");
  assertNonNegative(parValue, "parValue");
  const r = rightPercent / 100;
  return round2((closingPrice + parValue * r) / (1 + r));
}

/**
 * Calculates the adjusted share price when both bonus and right shares have the same book-close date.
 */
export function adjustCombinedPrice(
  closingPrice: number,
  bonusPercent: number,
  rightPercent: number,
  parValue = 100
): number {
  assertPositive(closingPrice, "closingPrice");
  assertNonNegative(bonusPercent, "bonusPercent");
  assertNonNegative(rightPercent, "rightPercent");
  assertNonNegative(parValue, "parValue");
  const b = bonusPercent / 100;
  const r = rightPercent / 100;
  return round2((closingPrice + parValue * r) / (1 + b + r));
}

/**
 * Calculates NEPSE individual stock daily circuit limits (±15%) and per-order price band (±2%).
 */
export function calculateCircuitLimits(previousClose: number): CircuitLimits {
  assertPositive(previousClose, "previousClose");
  return {
    previousClose,
    upperLimit: round2(previousClose * 1.15),
    lowerLimit: round2(previousClose * 0.85),
    orderUpperLimit: round2(previousClose * 1.02),
    orderLowerLimit: round2(previousClose * 0.98),
  };
}

/**
 * Calculates NEPSE Index circuit breaker levels (±5% for 15-min halt in first 2h, ±8% for full-day halt).
 */
export function calculateIndexCircuitBreakers(
  previousClose: number
): IndexCircuitBreakers {
  assertPositive(previousClose, "previousClose");
  return {
    previousClose,
    halt15MinUpper: round2(previousClose * 1.05),
    halt15MinLower: round2(previousClose * 0.95),
    haltFullDayUpper: round2(previousClose * 1.08),
    haltFullDayLower: round2(previousClose * 0.92),
  };
}
