import type { Locale, TranslationKey } from "./i18n";
import type { OutcomeSide } from "./trading-math";

export const MARKET_CATEGORIES = [
  "all",
  "bnb",
  "crypto",
  "defi",
  "macro",
  "ai",
] as const;

export type MarketCategory = (typeof MARKET_CATEGORIES)[number];
export type CreatableCategory = Exclude<MarketCategory, "all">;

export function getCategoryTranslationKey(category: MarketCategory): TranslationKey {
  return `cat.${category}` as TranslationKey;
}

export interface PricePoint {
  label: string;
  yes: number;
  no: number;
}

export type MarketStatus = "active" | "resolved";

export interface Market {
  id: string;
  title: string;
  titleZh?: string;
  category: CreatableCategory;
  status: MarketStatus;
  resolvedOutcome?: OutcomeSide;
  yesPrice: number;
  volume: number;
  liquidity: number;
  traders: number;
  change24h: number;
  endDate: string;
  createdAt: string;
  resolutionSource: string;
  resolutionSourceZh?: string;
  rules: string;
  rulesZh?: string;
  history: PricePoint[];
  featured?: boolean;
}

export function getMarketTitle(market: Market, locale: Locale): string {
  return locale === "zh" && market.titleZh ? market.titleZh : market.title;
}

export function getMarketRules(market: Market, locale: Locale): string {
  return locale === "zh" && market.rulesZh ? market.rulesZh : market.rules;
}

export function getMarketSource(market: Market, locale: Locale): string {
  return locale === "zh" && market.resolutionSourceZh
    ? market.resolutionSourceZh
    : market.resolutionSource;
}

export interface Position {
  id: string;
  marketId: string;
  side: OutcomeSide;
  shares: number;
  avgPrice: number;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  marketId: string;
  trader: string;
  action: "BUY" | "SELL" | "CLAIM";
  side: OutcomeSide;
  amountUsdt: number;
  shares: number;
  price: number;
  minutesAgo: number;
  txHash: string;
}

export const MOCK_WALLET_ADDRESS = "0x71C9...4B8E";
export const INITIAL_USDT_BALANCE = 2450;
export const INITIAL_REALIZED_PNL = 184.5;

export const INITIAL_MARKETS: Market[] = [
  {
    id: "bnb-1000-q1-2027",
    title: "Will BNB break above $1,000 before March 31, 2027?",
    titleZh: "BNB 会在 2027 年 3 月 31 日前突破 $1,000 吗？",
    category: "bnb",
    status: "active",
    yesPrice: 0.64,
    volume: 1482500,
    liquidity: 320000,
    traders: 2841,
    change24h: 4.2,
    endDate: "2027-03-31",
    createdAt: "2026-11-12",
    resolutionSource: "Binance Spot BNB/USDT 1-minute candle high",
    resolutionSourceZh: "Binance Spot BNB/USDT 1 分钟 K 线最高价",
    rules:
      "This market resolves to YES if the Binance Spot BNB/USDT 1-minute candle high reaches or exceeds 1,000.00 USDT at any time before March 31, 2027 23:59 UTC. Otherwise it resolves to NO.",
    rulesZh:
      "若在 2027 年 3 月 31 日 23:59 (UTC) 之前，Binance 现货 BNB/USDT 交易对任意 1 分钟 K 线最高成交价达到或超过 1,000.00 USDT，则该市场结算为 YES；否则结算为 NO。",
    featured: true,
    history: [
      { label: "11/01", yes: 51, no: 49 },
      { label: "11/06", yes: 54, no: 46 },
      { label: "11/11", yes: 52, no: 48 },
      { label: "11/16", yes: 58, no: 42 },
      { label: "11/21", yes: 61, no: 39 },
      { label: "11/26", yes: 60, no: 40 },
      { label: "12/02", yes: 64, no: 36 },
    ],
  },
  {
    id: "opbnb-daily-tx-20m",
    title: "Will opBNB daily transactions surpass 20M before the end of 2026?",
    titleZh: "opBNB 单日链上交易笔数会在 2026 年底前突破 2,000 万笔吗？",
    category: "bnb",
    status: "active",
    yesPrice: 0.72,
    volume: 694200,
    liquidity: 185000,
    traders: 1420,
    change24h: 6.8,
    endDate: "2026-12-31",
    createdAt: "2026-11-18",
    resolutionSource: "opBNBScan Official Daily Transactions Chart",
    resolutionSourceZh: "opBNBScan 官方每日交易统计页面",
    rules:
      "Resolved using opBNBScan official UTC daily transaction counts. If any UTC calendar day before December 31, 2026 records >= 20,000,000 transactions, the market resolves to YES; otherwise NO.",
    rulesZh:
      "以 opBNBScan 公布的 UTC 自然日总交易笔数为准。若 2026 年 12 月 31 日前任一自然日数据 ≥ 20,000,000 笔，则结算为 YES，否则为 NO。",
    featured: true,
    history: [
      { label: "11/01", yes: 55, no: 45 },
      { label: "11/06", yes: 59, no: 41 },
      { label: "11/11", yes: 63, no: 37 },
      { label: "11/16", yes: 66, no: 34 },
      { label: "11/21", yes: 68, no: 32 },
      { label: "11/26", yes: 65, no: 35 },
      { label: "12/02", yes: 72, no: 28 },
    ],
  },
  {
    id: "pancakeswap-v4-tvl-5b",
    title: "Will PancakeSwap multi-chain TVL exceed $5B in Q1 2027?",
    titleZh: "PancakeSwap 全链 TVL 会在 2027 Q1 超过 $5B 吗？",
    category: "defi",
    status: "active",
    yesPrice: 0.43,
    volume: 512800,
    liquidity: 142000,
    traders: 984,
    change24h: -2.4,
    endDate: "2027-03-31",
    createdAt: "2026-11-20",
    resolutionSource: "DefiLlama PancakeSwap Protocol TVL Snapshot",
    resolutionSourceZh: "DefiLlama PancakeSwap 协议 TVL 快照",
    rules:
      "Resolves to YES if DefiLlama reports PancakeSwap total TVL (excluding staking and pool2) above $5.00B on any daily close snapshot before March 31, 2027.",
    rulesZh:
      "若 DefiLlama 记录的 PancakeSwap 总锁仓量（不含 Staking 与 Pool2）在 2027 年 3 月 31 日前任意日收盘快照高于 50 亿美元，则结算为 YES。",
    history: [
      { label: "11/01", yes: 49, no: 51 },
      { label: "11/06", yes: 47, no: 53 },
      { label: "11/11", yes: 45, no: 55 },
      { label: "11/16", yes: 48, no: 52 },
      { label: "11/21", yes: 46, no: 54 },
      { label: "11/26", yes: 45, no: 55 },
      { label: "12/02", yes: 43, no: 57 },
    ],
  },
  {
    id: "btc-150k-2026",
    title: "Will Bitcoin (BTC) reach a new $150,000 high before Dec 31, 2026?",
    titleZh: "比特币 (BTC) 会在 2026 年 12 月 31 日前创下 $150,000 新高吗？",
    category: "crypto",
    status: "active",
    yesPrice: 0.31,
    volume: 2310400,
    liquidity: 540000,
    traders: 4612,
    change24h: -3.1,
    endDate: "2026-12-31",
    createdAt: "2026-10-25",
    resolutionSource: "Binance Spot BTC/USDT Trade History",
    resolutionSourceZh: "Binance Spot BTC/USDT 历史最高成交价",
    rules:
      "Resolves to YES if Binance Spot BTC/USDT executes a trade at or above 150,000.00 USDT before December 31, 2026 23:59 UTC.",
    rulesZh:
      "在 2026 年 12 月 31 日 23:59 (UTC) 前，只要 Binance 现货 BTC/USDT 出现 ≥ 150,000 USDT 的成交记录即结算为 YES。",
    featured: true,
    history: [
      { label: "11/01", yes: 42, no: 58 },
      { label: "11/06", yes: 39, no: 61 },
      { label: "11/11", yes: 44, no: 56 },
      { label: "11/16", yes: 37, no: 63 },
      { label: "11/21", yes: 35, no: 65 },
      { label: "11/26", yes: 34, no: 66 },
      { label: "12/02", yes: 31, no: 69 },
    ],
  },
  {
    id: "fed-rate-cut-dec-2026",
    title: "Will the Federal Reserve cut rates by 25bps+ at the Dec 2026 FOMC?",
    titleZh: "美联储会在 2026 年 12 月议息会议上降息 25bps 或以上吗？",
    category: "macro",
    status: "active",
    yesPrice: 0.58,
    volume: 1195000,
    liquidity: 290000,
    traders: 2105,
    change24h: 1.9,
    endDate: "2026-12-18",
    createdAt: "2026-11-05",
    resolutionSource: "Federal Reserve FOMC Official Statement",
    resolutionSourceZh: "Federal Reserve FOMC 官方利率声明",
    rules:
      "Based on the official December 2026 FOMC statement. Resolves to YES if the federal funds target range is lowered by 25 basis points or more; otherwise NO.",
    rulesZh:
      "依据美联储 2026 年 12 月 FOMC 正式公告，若联邦基金目标利率区间下调 25 个基点或更多，结算为 YES；维持不变或加息则结算为 NO。",
    history: [
      { label: "11/01", yes: 48, no: 52 },
      { label: "11/06", yes: 50, no: 50 },
      { label: "11/11", yes: 53, no: 47 },
      { label: "11/16", yes: 52, no: 48 },
      { label: "11/21", yes: 56, no: 44 },
      { label: "11/26", yes: 56, no: 44 },
      { label: "12/02", yes: 58, no: 42 },
    ],
  },
  {
    id: "bnb-ai-agent-tvl-500m",
    title: "Will BNB Chain AI Agent protocols surpass $500M combined TVL in Q1 2027?",
    titleZh: "BNB Chain 上 AI Agent 赛道总锁仓量会在 2027 Q1 突破 $500M 吗？",
    category: "ai",
    status: "active",
    yesPrice: 0.49,
    volume: 348900,
    liquidity: 96000,
    traders: 760,
    change24h: 5.5,
    endDate: "2027-03-31",
    createdAt: "2026-11-28",
    resolutionSource: "DefiLlama BNB Chain AI Category",
    resolutionSourceZh: "DefiLlama BNB Chain AI 分类汇总",
    rules:
      "Uses DefiLlama combined TVL for protocols categorized under AI on BNB Chain. Resolves to YES if total TVL hits $500M on any day before March 31, 2027.",
    rulesZh:
      "以 DefiLlama 统计的 BNB Chain AI 分类协议合并 TVL 为准，2027 年 3 月 31 日前任意日达到 5 亿美元即判定 YES。",
    history: [
      { label: "11/01", yes: 36, no: 64 },
      { label: "11/06", yes: 38, no: 62 },
      { label: "11/11", yes: 40, no: 60 },
      { label: "11/16", yes: 42, no: 58 },
      { label: "11/21", yes: 44, no: 56 },
      { label: "11/26", yes: 45, no: 55 },
      { label: "12/02", yes: 49, no: 51 },
    ],
  },
  {
    id: "bnb-sub-second-finality-nov-2026",
    title: "Did BNB Smart Chain activate sub-second block finality in Nov 2026?",
    titleZh: "BNB Smart Chain 是否已在 2026 年 11 月激活亚秒级出块确认？",
    category: "bnb",
    status: "resolved",
    resolvedOutcome: "YES",
    yesPrice: 0.99,
    volume: 892400,
    liquidity: 210000,
    traders: 1930,
    change24h: 12.4,
    endDate: "2026-11-30",
    createdAt: "2026-10-10",
    resolutionSource: "BNB Chain Core GitHub Release & Mainnet Explorer",
    resolutionSourceZh: "BNB Chain Core GitHub 官方发布与主网浏览器",
    rules:
      "Resolves to YES if the BNB Smart Chain mainnet hardfork enabling sub-second block finality is activated before November 30, 2026 23:59 UTC. Confirmed activated on Nov 24, 2026.",
    rulesZh:
      "若 BNB Smart Chain 主网在 2026 年 11 月 30 日 23:59 (UTC) 前成功激活亚秒级出块确认硬分叉，则结算为 YES。已于 2026 年 11 月 24 日确认激活。",
    history: [
      { label: "11/01", yes: 74, no: 26 },
      { label: "11/08", yes: 81, no: 19 },
      { label: "11/15", yes: 88, no: 12 },
      { label: "11/20", yes: 94, no: 6 },
      { label: "11/24", yes: 99, no: 1 },
      { label: "11/30", yes: 99, no: 1 },
    ],
  },
];

export const INITIAL_POSITIONS: Position[] = [
  {
    id: "pos-1",
    marketId: "bnb-1000-q1-2027",
    side: "YES",
    shares: 420,
    avgPrice: 0.57,
    updatedAt: "2026-12-01 18:24",
  },
  {
    id: "pos-2",
    marketId: "btc-150k-2026",
    side: "NO",
    shares: 310,
    avgPrice: 0.62,
    updatedAt: "2026-12-02 09:15",
  },
  {
    id: "pos-3",
    marketId: "opbnb-daily-tx-20m",
    side: "YES",
    shares: 180,
    avgPrice: 0.68,
    updatedAt: "2026-12-02 11:42",
  },
  {
    id: "pos-4",
    marketId: "bnb-sub-second-finality-nov-2026",
    side: "YES",
    shares: 250,
    avgPrice: 0.78,
    updatedAt: "2026-11-22 14:10",
  },
];

export const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: "act-1",
    marketId: "bnb-1000-q1-2027",
    trader: "0x8A2F...91D0",
    action: "BUY",
    side: "YES",
    amountUsdt: 480,
    shares: 746.2,
    price: 0.64,
    minutesAgo: 2,
    txHash: "0x9f21...a4e1",
  },
  {
    id: "act-2",
    marketId: "bnb-1000-q1-2027",
    trader: "0x3C41...E72B",
    action: "BUY",
    side: "NO",
    amountUsdt: 210,
    shares: 580.4,
    price: 0.36,
    minutesAgo: 9,
    txHash: "0x4c18...b90d",
  },
  {
    id: "act-3",
    marketId: "bnb-1000-q1-2027",
    trader: "0xD510...6FA3",
    action: "SELL",
    side: "YES",
    amountUsdt: 315,
    shares: 500,
    price: 0.63,
    minutesAgo: 24,
    txHash: "0x7e83...12cc",
  },
  {
    id: "act-4",
    marketId: "opbnb-daily-tx-20m",
    trader: "0x19B4...0C88",
    action: "BUY",
    side: "YES",
    amountUsdt: 620,
    shares: 856.8,
    price: 0.72,
    minutesAgo: 6,
    txHash: "0x2a77...d319",
  },
  {
    id: "act-5",
    marketId: "btc-150k-2026",
    trader: "0xF022...5A1E",
    action: "BUY",
    side: "NO",
    amountUsdt: 850,
    shares: 1225.7,
    price: 0.69,
    minutesAgo: 11,
    txHash: "0x8b44...77f0",
  },
  {
    id: "act-6",
    marketId: "fed-rate-cut-dec-2026",
    trader: "0x6E91...2D4F",
    action: "BUY",
    side: "YES",
    amountUsdt: 300,
    shares: 514.6,
    price: 0.58,
    minutesAgo: 17,
    txHash: "0x5d90...e211",
  },
  {
    id: "act-7",
    marketId: "bnb-sub-second-finality-nov-2026",
    trader: "0x4E12...8C01",
    action: "CLAIM",
    side: "YES",
    amountUsdt: 520,
    shares: 520,
    price: 1.0,
    minutesAgo: 35,
    txHash: "0x1a9f...c420",
  },
];