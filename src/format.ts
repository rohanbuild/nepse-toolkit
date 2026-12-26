/**
 * Nepali Rupee (NPR) formatting and NEPSE market session utilities
 * (Asia/Kathmandu UTC+5:45, Monday–Friday trading schedule as of April 2026).
 */

export interface FormatNPROptions {
  /** Currency prefix (defaults to `"Rs. "`). Pass `""` for no prefix. */
  prefix?: string;
  /** Number of decimal places (defaults to `2`). */
  decimals?: number;
}

export interface FormatNepaliUnitsOptions {
  /** Currency prefix (defaults to `"Rs. "`). Pass `""` for no prefix. */
  prefix?: string;
  /** Number of decimal places (defaults to `2`). */
  decimals?: number;
}

export type NepseMarketSession = "pre-open" | "continuous" | "closed";

/**
 * Formats a number using Nepali/Indian comma grouping (e.g. `1234567.5` -> `"Rs. 12,34,567.50"`).
 */
export function formatNPR(
  amount: number,
  options: FormatNPROptions = {}
): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError("amount must be a finite number.");
  }

  const { prefix = "Rs. ", decimals = 2 } = options;
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const fixed = abs.toFixed(decimals);
  const [intPart = "0", decPart] = fixed.split(".");

  let formattedInt = intPart;
  if (intPart.length > 3) {
    const lastThree = intPart.slice(-3);
    const rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    formattedInt = `${rest},${lastThree}`;
  }

  const numberPart = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  return `${isNegative ? "-" : ""}${prefix}${numberPart}`;
}

/**
 * Formats large NPR values into Nepali units: Arba (10^9), Crore (10^7), Lakh (10^5), or Thousand.
 */
export function formatNepaliUnits(
  amount: number,
  options: FormatNepaliUnitsOptions = {}
): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError("amount must be a finite number.");
  }

  const { prefix = "Rs. ", decimals = 2 } = options;
  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const sign = isNegative ? "-" : "";

  if (abs >= 1_000_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(decimals)} Arba`;
  }
  if (abs >= 10_000_000) {
    return `${sign}${prefix}${(abs / 10_000_000).toFixed(decimals)} Crore`;
  }
  if (abs >= 100_000) {
    return `${sign}${prefix}${(abs / 100_000).toFixed(decimals)} Lakh`;
  }
  return formatNPR(amount, { prefix, decimals });
}

const NPT_OFFSET_MINUTES = 5 * 60 + 45; // UTC+5:45

function toNptParts(date: Date): { dayOfWeek: number; minutesOfDay: number } {
  const nptMs = date.getTime() + NPT_OFFSET_MINUTES * 60_000;
  const nptDate = new Date(nptMs);
  return {
    dayOfWeek: nptDate.getUTCDay(), // 0 = Sun ... 4 = Thu, 5 = Fri, 6 = Sat
    minutesOfDay: nptDate.getUTCHours() * 60 + nptDate.getUTCMinutes(),
  };
}

/**
 * Returns `true` if the given Date falls on a standard NEPSE trading weekday
 * (Monday through Friday in Nepal Time, UTC+5:45; closed Saturday & Sunday since April 2026).
 * Does not account for Nepal public holidays.
 */
export function isNepseTradingDay(date: Date = new Date()): boolean {
  const { dayOfWeek } = toNptParts(date);
  return dayOfWeek >= 1 && dayOfWeek <= 5;
}

/**
 * Returns the standard NEPSE market session for a given Date in Nepal Time (UTC+5:45):
 * - `"pre-open"`: Monday–Friday, 10:30 AM – 10:45 AM NPT
 * - `"continuous"`: Monday–Friday, 11:00 AM – 3:00 PM NPT
 * - `"closed"`: Outside trading hours or Saturday/Sunday
 */
export function getNepseMarketSession(
  date: Date = new Date()
): NepseMarketSession {
  if (!isNepseTradingDay(date)) return "closed";

  const { minutesOfDay } = toNptParts(date);
  const PRE_OPEN_START = 10 * 60 + 30; // 10:30
  const PRE_OPEN_END = 10 * 60 + 45; // 10:45
  const CONTINUOUS_START = 11 * 60; // 11:00
  const CONTINUOUS_END = 15 * 60; // 15:00

  if (minutesOfDay >= PRE_OPEN_START && minutesOfDay < PRE_OPEN_END) {
    return "pre-open";
  }
  if (minutesOfDay >= CONTINUOUS_START && minutesOfDay < CONTINUOUS_END) {
    return "continuous";
  }
  return "closed";
}
