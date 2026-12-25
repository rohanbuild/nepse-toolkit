/**
 * All 92 verified NEPSE licensed stock brokers with official TMS, ATrad OMS,
 * Naasa X, and NSD login portal URLs.
 *
 * Verified live directory maintained by Nepali Sharemarket (https://www.nepalisharemarket.com/tms-login).
 */

export type TmsPlatformType = "nepse-tms" | "atrad" | "in-house";

export interface NepseBroker {
  /** Numeric NEPSE broker code (e.g. 58, 49, 1) */
  code: number;
  /** Zero-padded 2-digit code for standard TMS URLs (e.g. "01", "49", "100") */
  paddedCode: string;
  /** Official company name */
  name: string;
  /** Verified login hostname */
  tmsHost: string;
  /** Direct HTTPS login portal URL */
  tmsUrl: string;
  /** Trading platform engine */
  platform: TmsPlatformType;
  /** Human-readable platform label */
  platformLabel: string;
  /** Alternate search aliases (e.g. previous brand or product name) */
  searchAliases: readonly string[];
}

const RAW_BROKER_NAMES: Readonly<Record<number, string>> = {
  1: "Kumari Securities Private Limited",
  3: "Arun Securities (PVT) Ltd.",
  4: "Opal Securities Investment (PVT) Ltd.",
  5: "Market Securities & Exchange (PVT) Ltd.",
  6: "Agrawal Securities (PVT) Ltd.",
  7: "J.F. Securities (PVT) Ltd.",
  8: "Ashutosh Brokerage & Securities (PVT) Ltd.",
  10: "Pragyan Securities Pvt. Ltd.",
  11: "Malla & Malla Stock Broking Company Pvt. Ltd.",
  13: "Thrive Brokerage House Pvt. Ltd.",
  14: "Nepal Stock House Pvt. Ltd.",
  16: "Primo Securities Pvt. Ltd.",
  17: "ABC Securities Pvt. Ltd.",
  18: "Sagarmatha Securities Pvt. Ltd.",
  19: "Nepal Investment & Securities Trading Pvt. Ltd.",
  20: "Sipla Securities Pvt. Ltd.",
  21: "Midas Stock Broking Company Pvt. Ltd.",
  22: "Siprabi Securities Pvt. Ltd.",
  25: "Sweta Securities Private Limited",
  26: "Asian Securities Private Ltd.",
  28: "Shree Krishna Securities Ltd.",
  29: "Trisul Securities & Invt. Ltd.",
  32: "Premier Securities Company Ltd.",
  33: "Dakshinkali Investment & Securities Pvt. Ltd.",
  34: "Vision Securities Pvt. Ltd.",
  35: "Kohinoor Investment & Securities Pvt. Ltd.",
  36: "Secured Securities Ltd.",
  37: "Swarna Laxmi Securities Pvt. Ltd.",
  38: "Dipshikha Dhitopatra Karobar Co. Pvt Ltd.",
  39: "Sumeru Securities Pvt. Ltd.",
  40: "Creative Securities Pvt Ltd",
  41: "Linch Stock Market Ltd.",
  42: "Sani Securities Company Ltd.",
  43: "South Asian Bulls Pvt. Ltd.",
  44: "Dynamic Money Managers Securities Pvt. Ltd.",
  45: "Imperial Securities Company Pvt. Ltd.",
  46: "Kalika Securities Pvt. Ltd.",
  47: "Neev Securities Pvt. Ltd.",
  48: "Trishakti Securities Public Limited",
  49: "Online Securities Pvt. Ltd.",
  50: "Crystal Kanchanjanga Securities Pvt. Ltd.",
  51: "Oxford Securities Pvt. Ltd.",
  52: "Sundhara Securities Limited",
  53: "Investment Management Nepal Pvt. Ltd.",
  54: "Sewa Securities Pvt. Ltd.",
  55: "Bhrikuti Stock Broking Co. Pvt. Ltd.",
  56: "Sri Hari Securities Pvt. Ltd.",
  57: "Aryatara Investment & Securities",
  58: "Naasa Securities Co. Ltd.",
  59: "Deevyaa Securities & Stock House Pvt. Ltd.",
  60: "Nagarik Stock Dealer",
  61: "Bhole Ganesh Securities Ltd",
  62: "Capital Max Securities Ltd",
  63: "Himalayan Brokerage Company Limited",
  64: "Sun Securities Pvt Ltd",
  65: "Sharepro Securities Private Limited",
  66: "Miyo Securities Pvt Ltd",
  67: "Property Wizard Limited",
  68: "Elite Stock House Limited",
  69: "Index Securities Limited",
  70: "Infinity Securities Limited",
  71: "Shubhakamana Securities Pvt. Ltd.",
  72: "Hatemalo Financial Services Private Limited",
  73: "Money World Share Exchange PVT Ltd",
  74: "Kalash Stock Market Pvt. Ltd.",
  75: "Mega Stock Markets Limited",
  76: "Machhapuchchhre Securities Limited",
  77: "Nabil Securities Ltd",
  78: "Garima Securities Limited",
  79: "Pahi Investment Pvt. Ltd.",
  80: "Indira Securities Pvt. Ltd.",
  81: "Aakashbhairab Securities Ltd.",
  82: "N.M.B. Securities Limited",
  83: "Sanima Securities Limited",
  84: "Milky Way Share Broker Company Ltd",
  85: "Capital Hub P. Ltd",
  86: "Stoxkarts Securities Limited",
  87: "S.P.S.A. Securities Limited",
  88: "Blue Chip Securities Ltd",
  89: "JBNL Securities Ltd",
  90: "Sajilo Broker Limited",
  91: "C.B.I.L. Securities Limited",
  92: "Roadshow Securities Limited",
  93: "Beni Securities Pvt. Ltd.",
  94: "KBL Securities Limited",
  95: "Magnet Securities and Investment Company Pvt. Ltd.",
  96: "Himalayan Securities Limited",
  97: "R.B.B. Securities Company Ltd",
  98: "Trademow Securities Private Limited",
  99: "Prabhu Stock Market Limited",
  100: "Sunrise Securities Limited",
  101: "Apple Securities Private Limited",
};

interface BrokerPortalOverride {
  tmsUrl: string;
  tmsHost: string;
  platform: TmsPlatformType;
  platformLabel: string;
  displayName?: string;
  searchAliases?: readonly string[];
}

const PORTAL_OVERRIDES: Readonly<Record<number, BrokerPortalOverride>> = {
  3: {
    tmsUrl: "https://tms.arunsecurities.com/atsweb/login",
    tmsHost: "tms.arunsecurities.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  4: {
    tmsUrl: "https://tms.opalsecurities.com.np/atsweb/login",
    tmsHost: "tms.opalsecurities.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  10: {
    tmsUrl: "https://tms.pragyansecurities10.com.np/atsweb/login",
    tmsHost: "tms.pragyansecurities10.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  14: {
    tmsUrl: "https://tms.stockhouse.com.np/atsweb/login",
    tmsHost: "tms.stockhouse.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  25: {
    tmsUrl: "https://tms.swetasecurities.com/atsweb/login",
    tmsHost: "tms.swetasecurities.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  34: {
    tmsUrl: "https://tms.visionsecurities.com.np/atsweb/login",
    tmsHost: "tms.visionsecurities.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  36: {
    tmsUrl: "https://tms.ssl.com.np/atsweb/login",
    tmsHost: "tms.ssl.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  37: {
    tmsUrl: "https://tms.swarnalaxmisecurities.com.np/atsweb/login",
    tmsHost: "tms.swarnalaxmisecurities.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  44: {
    tmsUrl: "https://tms.dynamic44.com/atsweb/login",
    tmsHost: "tms.dynamic44.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  46: {
    tmsUrl: "https://tms.kalikasecurities.com/atsweb/login",
    tmsHost: "tms.kalikasecurities.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  58: {
    tmsUrl: "https://x.naasasecurities.com.np/login",
    tmsHost: "x.naasasecurities.com.np",
    platform: "in-house",
    platformLabel: "Naasa X",
    searchAliases: ["naasa x", "naasasecurities"],
  },
  60: {
    tmsUrl: "https://nsd.nepsetms.com.np/login",
    tmsHost: "nsd.nepsetms.com.np",
    platform: "nepse-tms",
    platformLabel: "NEPSE TMS",
    searchAliases: ["nsd"],
  },
  63: {
    tmsUrl: "https://tms.himalayanbrokerage.com/atsweb/login",
    tmsHost: "tms.himalayanbrokerage.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  64: {
    tmsUrl: "https://tms.sunsecurities.com/atsweb/login",
    tmsHost: "tms.sunsecurities.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  65: {
    tmsUrl: "https://tms.shareprosecurities.com/atsweb/login",
    tmsHost: "tms.shareprosecurities.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  75: {
    tmsUrl: "https://tms.nimbstock.com.np/atsweb/login",
    tmsHost: "tms.nimbstock.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
    displayName: "NIMB Stock Markets Limited",
    searchAliases: ["mega stock markets", "nimb"],
  },
  78: {
    tmsUrl: "https://tms.garimasecurities.com.np/atsweb/login",
    tmsHost: "tms.garimasecurities.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  88: {
    tmsUrl: "https://tms.bluechip88.com/atsweb/login",
    tmsHost: "tms.bluechip88.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  92: {
    tmsUrl: "https://tms.roadshowsecurities.com.np/atsweb/login",
    tmsHost: "tms.roadshowsecurities.com.np",
    platform: "atrad",
    platformLabel: "ATrad",
  },
  98: {
    tmsUrl: "https://tms.trademow.com/atsweb/login",
    tmsHost: "tms.trademow.com",
    platform: "atrad",
    platformLabel: "ATrad",
  },
};

function buildBroker(code: number, defaultName: string): NepseBroker {
  const paddedCode = code < 10 ? `0${code}` : String(code);
  const override = PORTAL_OVERRIDES[code];
  if (override) {
    return Object.freeze({
      code,
      paddedCode,
      name: override.displayName ?? defaultName,
      tmsHost: override.tmsHost,
      tmsUrl: override.tmsUrl,
      platform: override.platform,
      platformLabel: override.platformLabel,
      searchAliases: Object.freeze([...(override.searchAliases ?? [])]),
    });
  }
  const tmsHost = `tms${paddedCode}.nepsetms.com.np`;
  return Object.freeze({
    code,
    paddedCode,
    name: defaultName,
    tmsHost,
    tmsUrl: `https://${tmsHost}/login`,
    platform: "nepse-tms",
    platformLabel: "NEPSE TMS",
    searchAliases: Object.freeze([]),
  });
}

const BROKER_MAP = new Map<number, NepseBroker>();
for (const [codeStr, name] of Object.entries(RAW_BROKER_NAMES)) {
  const code = Number(codeStr);
  BROKER_MAP.set(code, buildBroker(code, name));
}

/** Complete frozen list of all 92 verified NEPSE brokers, sorted by broker code. */
export const NEPSE_BROKERS: readonly NepseBroker[] = Object.freeze(
  Array.from(BROKER_MAP.values()).sort((a, b) => a.code - b.code)
);

/** Total count of verified NEPSE brokers included (92). */
export const BROKER_COUNT = NEPSE_BROKERS.length;

function normalizeBrokerCode(code: number | string): number | null {
  if (typeof code === "number") {
    return Number.isInteger(code) ? code : null;
  }
  const cleaned = code.trim().replace(/^tms/i, "");
  if (!/^\d+$/.test(cleaned)) return null;
  return Number.parseInt(cleaned, 10);
}

/**
 * Looks up a NEPSE broker by numeric code or string (e.g. `58`, `"58"`, `"01"`, `"tms49"`).
 */
export function getBroker(code: number | string): NepseBroker | undefined {
  const numeric = normalizeBrokerCode(code);
  if (numeric === null) return undefined;
  return BROKER_MAP.get(numeric);
}

/**
 * Returns the verified official HTTPS login URL for a NEPSE broker code.
 */
export function getBrokerTmsUrl(code: number | string): string | undefined {
  return getBroker(code)?.tmsUrl;
}

/**
 * Lists all verified NEPSE brokers, optionally filtered by trading platform
 * (`"nepse-tms"`, `"atrad"`, or `"in-house"`).
 */
export function listBrokers(platform?: TmsPlatformType): NepseBroker[] {
  if (!platform) return [...NEPSE_BROKERS];
  return NEPSE_BROKERS.filter((b) => b.platform === platform);
}

/**
 * Searches brokers by code, name, TMS hostname, platform label, or alias.
 */
export function searchBrokers(query: string): NepseBroker[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...NEPSE_BROKERS];

  return NEPSE_BROKERS.filter((b) => {
    if (String(b.code) === q || b.paddedCode === q || `tms${b.paddedCode}` === q) {
      return true;
    }
    if (b.name.toLowerCase().includes(q)) return true;
    if (b.tmsHost.toLowerCase().includes(q)) return true;
    if (b.platformLabel.toLowerCase().includes(q)) return true;
    return b.searchAliases.some((alias) => alias.toLowerCase().includes(q));
  });
}
