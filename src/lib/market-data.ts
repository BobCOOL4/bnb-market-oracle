import type { OutcomeSide } from "./trading-math";

export const MARKET_CATEGORIES = [
  "全部",
  "BNB生态",
  "加密行情",
  "DeFi",
  "宏观与政策",
  "AI与科技",
] as const;

export type MarketCategory = (typeof MARKET_CATEGORIES)[number];
export type CreatableCategory = Exclude<MarketCategory, "全部">;

export interface PricePoint {
  label: string;
  yes: number;
  no: number;
}

export interface Market {
  id: string;
  title: string;
  category: CreatableCategory;
  yesPrice: number;
  volume: number;
  liquidity: number;
  traders: number;
  change24h: number;
  endDate: string;
  createdAt: string;
  resolutionSource: string;
  rules: string;
  history: PricePoint[];
  featured?: boolean;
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
  action: "BUY" | "SELL";
  side: OutcomeSide;
  amountUsdt: number;
  shares: number;
  price: number;
  timestamp: string;
  txHash: string;
}

export const MOCK_WALLET_ADDRESS = "0x71C9...4B8E";
export const INITIAL_USDT_BALANCE = 2450;

export const INITIAL_MARKETS: Market[] = [
  {
    id: "bnb-1000-q1-2027",
    title: "BNB 会在 2027 年 3 月 31 日前突破 $1,000 吗？",
    category: "BNB生态",
    yesPrice: 0.64,
    volume: 1482500,
    liquidity: 320000,
    traders: 2841,
    change24h: 4.2,
    endDate: "2027-03-31",
    createdAt: "2026-11-12",
    resolutionSource: "Binance Spot BNB/USDT 1 分钟 K 线最高价",
    rules:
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
    title: "opBNB 单日链上交易笔数会在 2026 年底前突破 2,000 万笔吗？",
    category: "BNB生态",
    yesPrice: 0.72,
    volume: 694200,
    liquidity: 185000,
    traders: 1420,
    change24h: 6.8,
    endDate: "2026-12-31",
    createdAt: "2026-11-18",
    resolutionSource: "opBNBScan 官方每日交易统计页面",
    rules:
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
    title: "PancakeSwap 全链 TVL 会在 2027 Q1 超过 $5B 吗？",
    category: "DeFi",
    yesPrice: 0.43,
    volume: 512800,
    liquidity: 142000,
    traders: 984,
    change24h: -2.4,
    endDate: "2027-03-31",
    createdAt: "2026-11-20",
    resolutionSource: "DefiLlama PancakeSwap 协议 TVL 快照",
    rules:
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
    title: "比特币 (BTC) 会在 2026 年 12 月 31 日前创下 $150,000 新高吗？",
    category: "加密行情",
    yesPrice: 0.31,
    volume: 2310400,
    liquidity: 540000,
    traders: 4612,
    change24h: -3.1,
    endDate: "2026-12-31",
    createdAt: "2026-10-25",
    resolutionSource: "Binance Spot BTC/USDT 历史最高成交价",
    rules:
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
    title: "美联储会在 2026 年 12 月议息会议上降息 25bps 或以上吗？",
    category: "宏观与政策",
    yesPrice: 0.58,
    volume: 1195000,
    liquidity: 290000,
    traders: 2105,
    change24h: 1.9,
    endDate: "2026-12-18",
    createdAt: "2026-11-05",
    resolutionSource: "Federal Reserve FOMC 官方利率声明",
    rules:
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
    title: "BNB Chain 上 AI Agent 赛道总锁仓量会在 2027 Q1 突破 $500M 吗？",
    category: "AI与科技",
    yesPrice: 0.49,
    volume: 348900,
    liquidity: 96000,
    traders: 760,
    change24h: 5.5,
    endDate: "2027-03-31",
    createdAt: "2026-11-28",
    resolutionSource: "DefiLlama BNB Chain AI 分类汇总",
    rules:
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
    timestamp: "2 分钟前",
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
    timestamp: "9 分钟前",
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
    timestamp: "24 分钟前",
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
    timestamp: "6 分钟前",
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
    timestamp: "11 分钟前",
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
    timestamp: "17 分钟前",
    txHash: "0x5d90...e211",
  },
];