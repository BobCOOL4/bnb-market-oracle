import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Locale = "en" | "zh";

const LOCALE_STORAGE_KEY = "polybnb_locale_v1";

const EN = {
  // Brand & Nav
  "brand.chain": "BNB Chain",
  "nav.searchPlaceholder": "Search BNB, BTC, DeFi markets...",
  "nav.searchPlaceholderMobile": "Search prediction markets...",
  "nav.searchAria": "Search prediction markets",
  "nav.clearSearch": "Clear search",
  "nav.portfolio": "Portfolio",
  "nav.createMarket": "Create Market",
  "nav.connectWallet": "Connect Wallet",
  "nav.toggleDark": "Switch to dark mode",
  "nav.toggleLight": "Switch to light mode",
  "nav.categoriesAria": "Market categories",
  "nav.langSwitchAria": "Switch language",

  // Categories
  "cat.all": "All",
  "cat.bnb": "BNB Ecosystem",
  "cat.crypto": "Crypto",
  "cat.defi": "DeFi",
  "cat.macro": "Macro & Policy",
  "cat.ai": "AI & Tech",

  // Toasts - Wallet
  "toast.walletDisconnected": "Disconnected simulated wallet",
  "toast.walletConnected": "Connected BNB Chain wallet {address}",

  // Home Page
  "home.eyebrow": "BNB Chain Prediction Markets",
  "home.titleAll": "Trending Prediction Markets",
  "home.titleCategory": "{category} Markets",
  "home.statsSummary": "{count} markets · Simulated Volume {volume}",
  "home.sortLabel": "Sort",
  "home.sortAria": "Sort markets",
  "home.sortVolume": "Highest Volume",
  "home.sortTrending": "Top Movers (24h)",
  "home.sortEnding": "Ending Soon",
  "home.sortNewest": "Newest",
  "home.emptyTitle": "No matching prediction markets",
  "home.emptyDesc": "Try switching categories or clearing your search query.",
  "home.resetFilters": "Reset Filters",
  "home.listAria": "Prediction markets list",

  // Market Card & Status
  "card.yesProb": "Yes Chance",
  "card.volume": "{volume} Vol",
  "status.active": "Active",
  "status.resolved": "Resolved",
  "status.ended": "Ended",
  "status.resolvedOutcome": "Resolved: {outcome}",

  // Market Detail
  "detail.backAll": "Back to all markets",
  "detail.notFoundTitle": "Market not found",
  "detail.notFoundDesc": "This prediction market may have been removed or the link is invalid.",
  "detail.backHome": "Back to Markets",
  "detail.endDate": "Ends {date}",
  "detail.liquidity": "Liquidity {amount}",
  "detail.traders": "{count} traders",
  "detail.countdownLabel": "Time left",
  "detail.countdownEnded": "Ended",
  "detail.countdownFormat": "{days}d {hours}h {minutes}m",
  "detail.currentYesProb": "Current Yes Probability",
  "detail.totalVolume": "Total Volume",
  "detail.resolutionCriteria": "Resolution Criteria",
  "detail.resolutionSource": "Official Source:",
  "detail.oracleBadge": "BNB Chain Optimistic Oracle",
  "detail.activityTitle": "Activity",
  "detail.activityCount": "{count} trades",
  "detail.activityEmpty": "No trades yet. Place a simulated order on the right to see live activity.",
  "detail.activityEmptyTitle": "No trades yet",
  "detail.actionBuy": "Buy",
  "detail.actionSell": "Sell",
  "detail.actionClaim": "Claim",
  "detail.sharesUnit": "shares",
  "detail.justNow": "Just now",
  "detail.minutesAgo": "{n}m ago",

  // Chart & Order Book
  "chart.tabChart": "Price Chart",
  "chart.tabBook": "Order Book ({side})",
  "chart.rangeRecent": "Recent",
  "chart.range14d": "14D",
  "chart.rangeAll": "All",
  "chart.priceTooltip": "{side} Price",
  "book.priceCol": "Price ({side})",
  "book.sharesCol": "Shares",
  "book.totalCol": "Total (USDT)",
  "book.midPrice": "Mid",
  "book.spread": "Spread {cents}¢",

  // Trade Panel
  "trade.buy": "Buy",
  "trade.sell": "Sell",
  "trade.marketOrder": "Market · BNB Chain",
  "trade.selectOutcome": "Select Outcome",
  "trade.holding": "Holding {side}:",
  "trade.currentPrice": "Current {side} Price",
  "trade.impliedProb": "{pct}% probability",
  "trade.inputModeAmount": "Amount (USDT)",
  "trade.inputModeShares": "Shares",
  "trade.available": "Available: {amount}",
  "trade.sellable": "Sellable: {shares}",
  "trade.placeholderUsdt": "Enter USDT amount",
  "trade.placeholderShares": "Enter shares",
  "trade.max": "Max",
  "trade.estAvgPrice": "Est. Avg Price",
  "trade.estShares": "Est. Shares",
  "trade.estCost": "Est. Cost (USDT)",
  "trade.estFee": "Est. Fee (0.5%)",
  "trade.priceImpact": "Price Impact",
  "trade.potentialPayout": "Potential Payout ({side} wins)",
  "trade.potentialProfit": "Potential Profit",
  "trade.sellUnitPrice": "Current Sell Price",
  "trade.estProceeds": "Est. Net Proceeds",
  "trade.connectToTrade": "Connect Simulated Wallet to Trade",
  "trade.walletHint": "Connect your simulated BNB Chain wallet to place orders, track P&L, and claim payouts.",
  "trade.useMaxBtn": "Use Max ({amount})",
  "trade.insufficientGuide": "Reduce the order amount or fill your available balance.",
  "trade.updatingQuote": "Updating quote...",
  "trade.buySideBtn": "Buy {side}",
  "trade.sellSideBtn": "Sell {side}",
  "trade.confirming": "Confirming on BNB Chain...",
  "trade.errInvalidAmount": "Enter a valid amount greater than 0",
  "trade.errInsufficientBalance": "Insufficient USDT balance (Available: {balance})",
  "trade.errNoPosition": "No {side} shares available to sell",
  "trade.errExceedsShares": "Exceeds sellable shares (Holding: {shares})",
  "trade.errWallet": "Please connect your simulated wallet first",
  "trade.errMarketNotFound": "Market not found",
  "trade.errMarketResolved": "This market is already resolved",
  "trade.errGeneric": "Transaction failed. Please try again.",
  "trade.lastTxBuy": "Bought {shares} {side} shares @ {price}",
  "trade.lastTxSell": "Sold {shares} {side} shares for {proceeds}",
  "trade.toastBuySuccess": "Order filled! Received {shares} {side} shares",
  "trade.toastSellSuccess": "Sold successfully! Received {proceeds}",
  "trade.toastTxDesc": "Simulated Tx {txHash}",
  "trade.viewPortfolio": "View Portfolio",

  // Confirm Modal
  "confirm.titleBuy": "Confirm Buy Order",
  "confirm.titleSell": "Confirm Sell Order",
  "confirm.side": "Direction",
  "confirm.payAmount": "You Pay",
  "confirm.estSharesPrice": "Est. Shares / Avg Price",
  "confirm.estFee": "Protocol Fee (0.5%)",
  "confirm.potentialReturn": "Potential Payout",
  "confirm.potentialProfit": "Est. Net Profit",
  "confirm.sellShares": "Shares to Sell",
  "confirm.estReceive": "Est. Proceeds",
  "confirm.estGas": "Est. BNB Chain Gas",
  "confirm.cancel": "Cancel",
  "confirm.signing": "Signing Transaction...",
  "confirm.submit": "Confirm & Sign",

  // Resolved & Claim Panel
  "resolved.bannerTitle": "Market Resolved",
  "resolved.tradingClosed": "Trading Closed",
  "resolved.finalOutcome": "Final Outcome",
  "resolved.desc": "Trading has closed for this market. Winning {outcome} shares redeem for $1.00 USDT each.",
  "resolved.yourWinningShares": "Your Winning {outcome} Shares",
  "resolved.claimableAmount": "Claimable Payout",
  "resolved.claimBtn": "Claim {amount}",
  "resolved.claiming": "Claiming Payout...",
  "resolved.claimedBadge": "Payout Claimed",
  "resolved.noWinningShares": "You do not hold winning {outcome} shares in this market.",
  "resolved.connectToClaim": "Connect Wallet to Check Winnings",
  "resolved.toastClaimSuccess": "Claimed {amount} USDT!",

  // Portfolio Page
  "portfolio.connectTitle": "Connect Wallet to View Portfolio",
  "portfolio.connectDesc": "Connect your simulated BNB Chain wallet to track positions, unrealized & realized P&L, and sell shares anytime.",
  "portfolio.connectBtn": "Connect Simulated Wallet",
  "portfolio.title": "Portfolio",
  "portfolio.subtitle": "Track your BNB Chain prediction positions, unrealized P&L, and realized performance.",
  "portfolio.totalValue": "Total Value",
  "portfolio.availableUsdt": "Available USDT",
  "portfolio.unrealizedPnl": "Unrealized P&L",
  "portfolio.realizedPnl": "Realized P&L",
  "portfolio.positionsHeader": "Positions ({count})",
  "portfolio.exploreMore": "Explore Markets",
  "portfolio.emptyTitle": "No open positions yet",
  "portfolio.emptyDesc": "Browse active BNB Chain markets and place your first Yes/No trade.",
  "portfolio.browseMarkets": "Browse Markets",
  "portfolio.colShares": "Shares",
  "portfolio.colAvgCost": "Avg Cost",
  "portfolio.colCurrentPrice": "Current",
  "portfolio.colValue": "Value",
  "portfolio.sellBtn": "Sell",
  "portfolio.claimBtn": "Claim",
  "portfolio.sellDialogTitle": "Sell {side} Position",
  "portfolio.sellSharesLabel": "Shares to Sell",
  "portfolio.sellMaxLabel": "Available: {shares}",
  "portfolio.sellConfirmBtn": "Confirm Sell",
  "portfolio.sellSubmitting": "Confirming Sale...",

  // Create Market Page
  "create.back": "Back to Markets",
  "create.title": "Create Prediction Market",
  "create.subtitle": "Define a binary Yes/No question, resolution criteria, and end time. Published markets appear immediately in PolyBNB (local simulation).",
  "create.questionLabel": "Market Question",
  "create.questionPlaceholder": "e.g., Will BNB Chain daily active addresses exceed 3M in Q2 2027?",
  "create.categoryLabel": "Category",
  "create.endTimeLabel": "End Time",
  "create.liquidityLabel": "Initial Liquidity (USDT, Optional)",
  "create.liquidityPlaceholder": "e.g., 25000",
  "create.initialProbLabel": "Initial Yes Probability",
  "create.sourceLabel": "Official Resolution Source",
  "create.sourcePlaceholder": "e.g., BscScan Daily Stats / Binance Spot K-line",
  "create.criteriaLabel": "Description / Resolution Criteria",
  "create.criteriaPlaceholder": "Specify objective YES/NO triggers, UTC cutoff time, and edge-case rules...",
  "create.previewTitle": "Live Preview",
  "create.previewSubtitle": "How your market card will appear on the home page",
  "create.previewDefaultTitle": "Your prediction market question will appear here...",
  "create.connectFirst": "Connect Simulated Wallet First",
  "create.walletHint": "Connect your simulated BNB Chain wallet to deploy and publish a new market.",
  "create.submitting": "Deploying Market...",
  "create.submitBtn": "Create Market",
  "create.toastSuccess": "New prediction market created and live!",
  "create.errWallet": "Please connect your simulated wallet before creating a market.",
  "create.errTitle": "Market question must be at least 6 characters.",
  "create.errEndTime": "Please select a valid end time.",
  "create.errLiquidity": "Initial liquidity must be a positive number (min $1,000).",
  "create.errProb": "Initial Yes probability must be between 5% and 95%.",
  "create.errCriteria": "Please provide clear resolution criteria (at least 10 characters).",
  "create.errGeneric": "Failed to create market. Please try again.",
} as const;

export type TranslationKey = keyof typeof EN;

const ZH: Record<TranslationKey, string> = {
  // Brand & Nav
  "brand.chain": "BNB Chain",
  "nav.searchPlaceholder": "搜索 BNB、BTC、DeFi 预测市场...",
  "nav.searchPlaceholderMobile": "搜索预测市场...",
  "nav.searchAria": "搜索预测市场",
  "nav.clearSearch": "清空搜索",
  "nav.portfolio": "持仓",
  "nav.createMarket": "创建市场",
  "nav.connectWallet": "连接钱包",
  "nav.toggleDark": "切换暗色模式",
  "nav.toggleLight": "切换浅色模式",
  "nav.categoriesAria": "市场分类",
  "nav.langSwitchAria": "切换语言",

  // Categories
  "cat.all": "全部",
  "cat.bnb": "BNB生态",
  "cat.crypto": "加密行情",
  "cat.defi": "DeFi",
  "cat.macro": "宏观与政策",
  "cat.ai": "AI与科技",

  // Toasts - Wallet
  "toast.walletDisconnected": "已断开模拟钱包连接",
  "toast.walletConnected": "已连接 BNB Chain 钱包 {address}",

  // Home Page
  "home.eyebrow": "BNB Chain 预测市场",
  "home.titleAll": "热门预测市场",
  "home.titleCategory": "{category} 预测市场",
  "home.statsSummary": "共 {count} 个市场 · 模拟总成交量 {volume}",
  "home.sortLabel": "排序",
  "home.sortAria": "市场排序方式",
  "home.sortVolume": "成交量最高",
  "home.sortTrending": "24h 波动最大",
  "home.sortEnding": "即将截止",
  "home.sortNewest": "最新发布",
  "home.emptyTitle": "没有找到匹配的预测市场",
  "home.emptyDesc": "尝试切换其他分类或清空搜索关键词。",
  "home.resetFilters": "重置筛选条件",
  "home.listAria": "预测市场列表",

  // Market Card & Status
  "card.yesProb": "Yes 概率",
  "card.volume": "{volume} 成交",
  "status.active": "进行中",
  "status.resolved": "已结算",
  "status.ended": "已截止",
  "status.resolvedOutcome": "最终结果：{outcome}",

  // Market Detail
  "detail.backAll": "返回全部市场",
  "detail.notFoundTitle": "未找到该预测市场",
  "detail.notFoundDesc": "该市场可能已被移除或链接地址有误。",
  "detail.backHome": "返回市场首页",
  "detail.endDate": "截止 {date}",
  "detail.liquidity": "流动性 {amount}",
  "detail.traders": "{count} 位交易者",
  "detail.countdownLabel": "剩余时间",
  "detail.countdownEnded": "已截止",
  "detail.countdownFormat": "{days}天 {hours}时 {minutes}分",
  "detail.currentYesProb": "当前 Yes 概率",
  "detail.totalVolume": "累计成交量",
  "detail.resolutionCriteria": "结算规则与裁定标准",
  "detail.resolutionSource": "官方裁定来源：",
  "detail.oracleBadge": "BNB Chain 乐观预言机",
  "detail.activityTitle": "Activity 交易记录",
  "detail.activityCount": "共 {count} 笔",
  "detail.activityEmpty": "暂无交易记录，完成右侧首笔模拟下单后将实时显示在这里。",
  "detail.activityEmptyTitle": "暂无交易记录",
  "detail.actionBuy": "买入",
  "detail.actionSell": "卖出",
  "detail.actionClaim": "领奖",
  "detail.sharesUnit": "份",
  "detail.justNow": "刚刚",
  "detail.minutesAgo": "{n} 分钟前",

  // Chart & Order Book
  "chart.tabChart": "价格走势图",
  "chart.tabBook": "模拟订单簿 ({side})",
  "chart.rangeRecent": "近期",
  "chart.range14d": "14天",
  "chart.rangeAll": "全部",
  "chart.priceTooltip": "{side} 价格",
  "book.priceCol": "价格 ({side})",
  "book.sharesCol": "挂单份额",
  "book.totalCol": "总额 (USDT)",
  "book.midPrice": "中间价",
  "book.spread": "价差 {cents}¢",

  // Trade Panel
  "trade.buy": "买入",
  "trade.sell": "卖出",
  "trade.marketOrder": "市价单 · BNB Chain",
  "trade.selectOutcome": "选择预测结果",
  "trade.holding": "持有 {side}:",
  "trade.currentPrice": "当前 {side} 价格",
  "trade.impliedProb": "隐含概率 {pct}%",
  "trade.inputModeAmount": "金额 (USDT)",
  "trade.inputModeShares": "份额 (Shares)",
  "trade.available": "可用: {amount}",
  "trade.sellable": "可卖: {shares}",
  "trade.placeholderUsdt": "输入 USDT 金额",
  "trade.placeholderShares": "输入份额数量",
  "trade.max": "最大",
  "trade.estAvgPrice": "预估成交均价",
  "trade.estShares": "预估获得份额",
  "trade.estCost": "预计支付 (USDT)",
  "trade.estFee": "预估手续费 (0.5%)",
  "trade.priceImpact": "价格影响",
  "trade.potentialPayout": "若 {side} 胜出可获得",
  "trade.potentialProfit": "潜在净收益",
  "trade.sellUnitPrice": "当前卖出单价",
  "trade.estProceeds": "预计实际到账",
  "trade.connectToTrade": "连接模拟钱包以开始交易",
  "trade.walletHint": "连接模拟 BNB Chain 钱包即可下单交易、追踪盈亏并领取结算奖励。",
  "trade.useMaxBtn": "填入最大可用 ({amount})",
  "trade.insufficientGuide": "请调低金额，或一键填入当前最大可用余额。",
  "trade.updatingQuote": "正在更新测算...",
  "trade.buySideBtn": "买入 {side}",
  "trade.sellSideBtn": "卖出 {side}",
  "trade.confirming": "正在链上确认...",
  "trade.errInvalidAmount": "请输入大于 0 的有效数量",
  "trade.errInsufficientBalance": "USDT 余额不足（当前可用 {balance}）",
  "trade.errNoPosition": "当前没有 {side} 方向持仓可卖出",
  "trade.errExceedsShares": "超出可卖份额（当前持有 {shares}）",
  "trade.errWallet": "请先连接模拟钱包",
  "trade.errMarketNotFound": "市场不存在",
  "trade.errMarketResolved": "该市场已结算，无法继续交易",
  "trade.errGeneric": "交易提交失败，请重试",
  "trade.lastTxBuy": "已买入 {shares} 份 {side}（均价 {price}）",
  "trade.lastTxSell": "已卖出 {shares} 份 {side}，到账 {proceeds}",
  "trade.toastBuySuccess": "下单成功！获得 {shares} 份 {side}",
  "trade.toastSellSuccess": "卖出成功！到账 {proceeds}",
  "trade.toastTxDesc": "模拟交易哈希 {txHash}",
  "trade.viewPortfolio": "查看持仓",

  // Confirm Modal
  "confirm.titleBuy": "确认买入订单",
  "confirm.titleSell": "确认卖出订单",
  "confirm.side": "交易方向",
  "confirm.payAmount": "支付金额",
  "confirm.estSharesPrice": "预估份额 / 均价",
  "confirm.estFee": "协议手续费 (0.5%)",
  "confirm.potentialReturn": "胜出潜在回报",
  "confirm.potentialProfit": "预估净收益",
  "confirm.sellShares": "卖出份额",
  "confirm.estReceive": "预计到账",
  "confirm.estGas": "预估 BNB Chain Gas",
  "confirm.cancel": "取消",
  "confirm.signing": "链上签名中...",
  "confirm.submit": "确认并签名",

  // Resolved & Claim Panel
  "resolved.bannerTitle": "市场已结算",
  "resolved.tradingClosed": "交易已关闭",
  "resolved.finalOutcome": "最终结果",
  "resolved.desc": "该市场交易已关闭。持有胜出方 {outcome} 份额可按每份 $1.00 USDT 赎回。",
  "resolved.yourWinningShares": "您持有的胜出 {outcome} 份额",
  "resolved.claimableAmount": "可领取金额",
  "resolved.claimBtn": "领取 {amount}",
  "resolved.claiming": "正在领取结算奖励...",
  "resolved.claimedBadge": "已完成领取",
  "resolved.noWinningShares": "您在该市场中未持有胜出方 {outcome} 份额。",
  "resolved.connectToClaim": "连接钱包查看可领取奖励",
  "resolved.toastClaimSuccess": "成功领取 {amount} USDT！",

  // Portfolio Page
  "portfolio.connectTitle": "连接钱包查看持仓",
  "portfolio.connectDesc": "连接模拟 BNB Chain 钱包后，即可查看您的预测市场持仓、未实现与已实现盈亏并随时卖出。",
  "portfolio.connectBtn": "连接模拟钱包",
  "portfolio.title": "持仓总览",
  "portfolio.subtitle": "实时追踪您的 BNB Chain 预测头寸、未实现与已实现盈亏表现。",
  "portfolio.totalValue": "总资产价值",
  "portfolio.availableUsdt": "可用 USDT 余额",
  "portfolio.unrealizedPnl": "未实现盈亏",
  "portfolio.realizedPnl": "已实现盈亏",
  "portfolio.positionsHeader": "当前持仓 ({count})",
  "portfolio.exploreMore": "探索更多市场",
  "portfolio.emptyTitle": "暂无持仓",
  "portfolio.emptyDesc": "前往首页选择一个活跃预测市场完成首笔 Yes/No 买入吧。",
  "portfolio.browseMarkets": "浏览市场",
  "portfolio.colShares": "持有份额",
  "portfolio.colAvgCost": "成本均价",
  "portfolio.colCurrentPrice": "现价",
  "portfolio.colValue": "当前价值",
  "portfolio.sellBtn": "卖出",
  "portfolio.claimBtn": "领取",
  "portfolio.sellDialogTitle": "卖出 {side} 持仓",
  "portfolio.sellSharesLabel": "卖出份额",
  "portfolio.sellMaxLabel": "可卖: {shares}",
  "portfolio.sellConfirmBtn": "确认卖出",
  "portfolio.sellSubmitting": "卖出确认中...",

  // Create Market Page
  "create.back": "返回市场列表",
  "create.title": "创建预测市场",
  "create.subtitle": "设置二元预测问题、结算规则与截止时间，发布后将立即展示在 PolyBNB 首页（本地模拟）。",
  "create.questionLabel": "预测问题 (Market Question)",
  "create.questionPlaceholder": "例如：BNB Chain 日活地址会在 2027 Q2 突破 300 万吗？",
  "create.categoryLabel": "所属分类",
  "create.endTimeLabel": "截止时间",
  "create.liquidityLabel": "初始流动性 (USDT，可选)",
  "create.liquidityPlaceholder": "例如：25000",
  "create.initialProbLabel": "初始 Yes 概率",
  "create.sourceLabel": "官方裁定数据源（可选）",
  "create.sourcePlaceholder": "例如：BscScan 官方链上统计 / Binance Spot K 线",
  "create.criteriaLabel": "描述与结算规则 (Resolution Criteria)",
  "create.criteriaPlaceholder": "明确说明触发 YES 与 NO 的客观判定条件、时间基准（UTC）与边界情况...",
  "create.previewTitle": "实时预览",
  "create.previewSubtitle": "新市场卡片在首页的展示效果",
  "create.previewDefaultTitle": "你的预测问题将在这里实时展示...",
  "create.connectFirst": "先连接模拟钱包",
  "create.walletHint": "连接模拟 BNB Chain 钱包后即可创建并发布新的预测市场。",
  "create.submitting": "正在部署模拟市场...",
  "create.submitBtn": "发布预测市场",
  "create.toastSuccess": "新预测市场已创建并上线！",
  "create.errWallet": "请先连接模拟钱包后再创建市场。",
  "create.errTitle": "预测问题至少需要 6 个字符。",
  "create.errEndTime": "请选择有效的截止时间。",
  "create.errLiquidity": "初始流动性须为大于等于 $1,000 的正数。",
  "create.errProb": "初始 Yes 概率需在 5% - 95% 之间。",
  "create.errCriteria": "请填写清晰的结算规则（至少 10 个字符）。",
  "create.errGeneric": "创建失败，请重试。",
};

const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = {
  en: EN,
  zh: ZH,
};

export function translate(
  locale: Locale,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let text = DICTIONARIES[locale][key] ?? EN[key];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "en" || saved === "zh") {
        setLocaleState(saved);
        document.documentElement.lang = saved === "zh" ? "zh-CN" : "en";
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "zh" : "en");
  }, [locale, setLocale]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}