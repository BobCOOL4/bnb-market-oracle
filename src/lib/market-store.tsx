import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_ACTIVITY,
  INITIAL_MARKETS,
  INITIAL_POSITIONS,
  INITIAL_REALIZED_PNL,
  INITIAL_USDT_BALANCE,
  MOCK_WALLET_ADDRESS,
  type ActivityItem,
  type CreatableCategory,
  type Market,
  type MarketCategory,
  type Position,
} from "./market-data";
import {
  calculateBuyQuote,
  calculateSellQuote,
  clampPrice,
  type OutcomeSide,
} from "./trading-math";

const STORAGE_KEY = "polybnb_state_v2";
const THEME_KEY = "polybnb_theme_v1";

interface PersistedState {
  markets: Market[];
  positions: Position[];
  activities: ActivityItem[];
  walletConnected: boolean;
  usdtBalance: number;
  realizedPnl: number;
  claimedMarketIds: string[];
}

export interface CreateMarketInput {
  title: string;
  category: CreatableCategory;
  endDate: string;
  initialYesPct: number;
  resolutionSource: string;
  rules: string;
  initialLiquidity?: number;
}

interface MarketStoreValue {
  markets: Market[];
  positions: Position[];
  activities: ActivityItem[];
  walletConnected: boolean;
  walletAddress: string;
  usdtBalance: number;
  realizedPnl: number;
  claimedMarketIds: string[];
  hydrated: boolean;
  lastBalancePulse: number;
  theme: "light" | "dark";
  searchQuery: string;
  selectedCategory: MarketCategory;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (cat: MarketCategory) => void;
  toggleWallet: () => void;
  toggleTheme: () => void;
  executeBuy: (
    marketId: string,
    side: OutcomeSide,
    amountUsdt: number,
  ) => Promise<{ txHash: string; shares: number; avgPrice: number }>;
  executeSell: (
    marketId: string,
    side: OutcomeSide,
    sharesToSell: number,
  ) => Promise<{ txHash: string; netProceeds: number }>;
  claimWinnings: (
    marketId: string,
  ) => Promise<{ txHash: string; payoutUsdt: number; shares: number }>;
  createMarket: (input: CreateMarketInput) => Promise<Market>;
}

const MarketStoreContext = createContext<MarketStoreValue | null>(null);

function randomTxHash(): string {
  const hex = "0123456789abcdef";
  let start = "0x";
  let end = "";
  for (let i = 0; i < 4; i++) {
    start += hex[Math.floor(Math.random() * 16)];
    end += hex[Math.floor(Math.random() * 16)];
  }
  return `${start}...${end}`;
}

export function MarketStoreProvider({ children }: { children: ReactNode }) {
  const [markets, setMarkets] = useState<Market[]>(INITIAL_MARKETS);
  const [positions, setPositions] = useState<Position[]>(INITIAL_POSITIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITY);
  const [walletConnected, setWalletConnected] = useState(true);
  const [usdtBalance, setUsdtBalance] = useState(INITIAL_USDT_BALANCE);
  const [realizedPnl, setRealizedPnl] = useState(INITIAL_REALIZED_PNL);
  const [claimedMarketIds, setClaimedMarketIds] = useState<string[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hydrated, setHydrated] = useState(false);
  const [lastBalancePulse, setLastBalancePulse] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>("all");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.markets)) setMarkets(parsed.markets);
        if (Array.isArray(parsed.positions)) setPositions(parsed.positions);
        if (Array.isArray(parsed.activities)) setActivities(parsed.activities);
        if (typeof parsed.walletConnected === "boolean") {
          setWalletConnected(parsed.walletConnected);
        }
        if (typeof parsed.usdtBalance === "number") {
          setUsdtBalance(parsed.usdtBalance);
        }
        if (typeof parsed.realizedPnl === "number") {
          setRealizedPnl(parsed.realizedPnl);
        }
        if (Array.isArray(parsed.claimedMarketIds)) {
          setClaimedMarketIds(parsed.claimedMarketIds);
        }
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        markets,
        positions,
        activities,
        walletConnected,
        usdtBalance,
        realizedPnl,
        claimedMarketIds,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    markets,
    positions,
    activities,
    walletConnected,
    usdtBalance,
    realizedPnl,
    claimedMarketIds,
  ]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const toggleWallet = useCallback(() => {
    setWalletConnected((prev) => !prev);
  }, []);

  const executeBuy = useCallback(
    async (marketId: string, side: OutcomeSide, amountUsdt: number) => {
      if (!walletConnected) {
        throw new Error("WALLET_NOT_CONNECTED");
      }
      const target = markets.find((m) => m.id === marketId);
      if (!target) throw new Error("MARKET_NOT_FOUND");
      if (target.status === "resolved") {
        throw new Error("MARKET_RESOLVED");
      }
      if (amountUsdt <= 0 || amountUsdt > usdtBalance) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      const quote = calculateBuyQuote(amountUsdt, target.yesPrice, side, target.liquidity);
      if (!quote.valid) throw new Error("INVALID_AMOUNT");

      await new Promise((resolve) => setTimeout(resolve, 850));

      const txHash = randomTxHash();
      const priceShift = Math.min(0.03, (amountUsdt / Math.max(target.liquidity, 10000)) * 0.4);
      const nextYes = clampPrice(
        side === "YES" ? target.yesPrice + priceShift : target.yesPrice - priceShift,
      );

      setUsdtBalance((prev) => Math.max(0, Math.round((prev - amountUsdt) * 100) / 100));
      setLastBalancePulse(Date.now());

      setMarkets((prev) =>
        prev.map((m) => {
          if (m.id !== marketId) return m;
          const nextPct = Math.round(nextYes * 100);
          const nextHistory = [
            ...m.history.slice(-11),
            { label: "Now", yes: nextPct, no: 100 - nextPct },
          ];
          return {
            ...m,
            yesPrice: nextYes,
            volume: Math.round(m.volume + amountUsdt),
            traders: m.traders + 1,
            history: nextHistory,
          };
        }),
      );

      setPositions((prev) => {
        const existing = prev.find((p) => p.marketId === marketId && p.side === side);
        const nowLabel = new Date().toISOString().slice(0, 16).replace("T", " ");
        if (existing) {
          const totalShares = existing.shares + quote.shares;
          const weightedAvg =
            (existing.shares * existing.avgPrice + quote.shares * quote.avgPrice) / totalShares;
          return prev.map((p) =>
            p.id === existing.id
              ? {
                  ...p,
                  shares: Math.round(totalShares * 100) / 100,
                  avgPrice: Math.round(weightedAvg * 1000) / 1000,
                  updatedAt: nowLabel,
                }
              : p,
          );
        }
        return [
          {
            id: `pos-${Date.now()}`,
            marketId,
            side,
            shares: Math.round(quote.shares * 100) / 100,
            avgPrice: Math.round(quote.avgPrice * 1000) / 1000,
            updatedAt: nowLabel,
          },
          ...prev,
        ];
      });

      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          marketId,
          trader: MOCK_WALLET_ADDRESS,
          action: "BUY",
          side,
          amountUsdt: Math.round(amountUsdt * 100) / 100,
          shares: Math.round(quote.shares * 100) / 100,
          price: Math.round(quote.avgPrice * 100) / 100,
          minutesAgo: 0,
          txHash,
        },
        ...prev,
      ]);

      return { txHash, shares: quote.shares, avgPrice: quote.avgPrice };
    },
    [markets, usdtBalance, walletConnected],
  );

  const executeSell = useCallback(
    async (marketId: string, side: OutcomeSide, sharesToSell: number) => {
      if (!walletConnected) {
        throw new Error("WALLET_NOT_CONNECTED");
      }
      const target = markets.find((m) => m.id === marketId);
      const pos = positions.find((p) => p.marketId === marketId && p.side === side);
      if (!target || !pos) throw new Error("POSITION_NOT_FOUND");
      if (target.status === "resolved") {
        throw new Error("MARKET_RESOLVED");
      }
      if (sharesToSell <= 0 || sharesToSell > pos.shares + 0.001) {
        throw new Error("EXCEEDS_SHARES");
      }

      const actualShares = Math.min(sharesToSell, pos.shares);
      const quote = calculateSellQuote(actualShares, target.yesPrice, side);
      if (!quote.valid) throw new Error("INVALID_AMOUNT");

      await new Promise((resolve) => setTimeout(resolve, 750));

      const txHash = randomTxHash();
      const costBasis = actualShares * pos.avgPrice;
      const tradePnl = quote.netProceeds - costBasis;
      const nowLabel = new Date().toISOString().slice(0, 16).replace("T", " ");

      setUsdtBalance((prev) => Math.round((prev + quote.netProceeds) * 100) / 100);
      setRealizedPnl((prev) => Math.round((prev + tradePnl) * 100) / 100);
      setLastBalancePulse(Date.now());

      setPositions((prev) =>
        prev
          .map((p) => {
            if (p.id !== pos.id) return p;
            const remaining = Math.round((p.shares - actualShares) * 100) / 100;
            return remaining <= 0.01 ? null : { ...p, shares: remaining, updatedAt: nowLabel };
          })
          .filter((p): p is Position => p !== null),
      );

      setMarkets((prev) =>
        prev.map((m) =>
          m.id === marketId ? { ...m, volume: Math.round(m.volume + quote.grossProceeds) } : m,
        ),
      );

      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          marketId,
          trader: MOCK_WALLET_ADDRESS,
          action: "SELL",
          side,
          amountUsdt: Math.round(quote.netProceeds * 100) / 100,
          shares: Math.round(actualShares * 100) / 100,
          price: quote.unitPrice,
          minutesAgo: 0,
          txHash,
        },
        ...prev,
      ]);

      return { txHash, netProceeds: quote.netProceeds };
    },
    [markets, positions, walletConnected],
  );

  const claimWinnings = useCallback(
    async (marketId: string) => {
      if (!walletConnected) {
        throw new Error("WALLET_NOT_CONNECTED");
      }
      const target = markets.find((m) => m.id === marketId);
      if (!target || target.status !== "resolved" || !target.resolvedOutcome) {
        throw new Error("MARKET_NOT_RESOLVED");
      }
      const winningPos = positions.find(
        (p) => p.marketId === marketId && p.side === target.resolvedOutcome,
      );
      if (!winningPos || winningPos.shares <= 0) {
        throw new Error("NO_WINNING_POSITION");
      }

      await new Promise((resolve) => setTimeout(resolve, 750));

      const txHash = randomTxHash();
      const payoutUsdt = Math.round(winningPos.shares * 100) / 100;
      const costBasis = winningPos.shares * winningPos.avgPrice;
      const profit = payoutUsdt - costBasis;

      setUsdtBalance((prev) => Math.round((prev + payoutUsdt) * 100) / 100);
      setRealizedPnl((prev) => Math.round((prev + profit) * 100) / 100);
      setLastBalancePulse(Date.now());
      setPositions((prev) => prev.filter((p) => p.id !== winningPos.id));
      setClaimedMarketIds((prev) => (prev.includes(marketId) ? prev : [...prev, marketId]));
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          marketId,
          trader: MOCK_WALLET_ADDRESS,
          action: "CLAIM",
          side: target.resolvedOutcome!,
          amountUsdt: payoutUsdt,
          shares: winningPos.shares,
          price: 1.0,
          minutesAgo: 0,
          txHash,
        },
        ...prev,
      ]);

      return { txHash, payoutUsdt, shares: winningPos.shares };
    },
    [markets, positions, walletConnected],
  );

  const createMarket = useCallback(async (input: CreateMarketInput) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    const yesPrice = clampPrice(input.initialYesPct / 100);
    const yesPct = Math.round(yesPrice * 100);
    const liquidity =
      input.initialLiquidity && input.initialLiquidity >= 1000
        ? Math.round(input.initialLiquidity)
        : 25000;
    const newMarket: Market = {
      id: `market-${Date.now().toString(36)}`,
      title: input.title.trim(),
      category: input.category,
      status: "active",
      yesPrice,
      volume: Math.round(liquidity * 0.05),
      liquidity,
      traders: 1,
      change24h: 0,
      endDate: input.endDate,
      createdAt: new Date().toISOString().slice(0, 10),
      resolutionSource: input.resolutionSource.trim() || "BNB Chain Optimistic Oracle",
      rules: input.rules.trim(),
      history: [
        { label: "Open", yes: yesPct, no: 100 - yesPct },
        { label: "Now", yes: yesPct, no: 100 - yesPct },
      ],
    };
    setMarkets((prev) => [newMarket, ...prev]);
    return newMarket;
  }, []);

  const value = useMemo<MarketStoreValue>(
    () => ({
      markets,
      positions,
      activities,
      walletConnected,
      walletAddress: MOCK_WALLET_ADDRESS,
      usdtBalance,
      realizedPnl,
      claimedMarketIds,
      hydrated,
      lastBalancePulse,
      theme,
      searchQuery,
      selectedCategory,
      setSearchQuery,
      setSelectedCategory,
      toggleWallet,
      toggleTheme,
      executeBuy,
      executeSell,
      claimWinnings,
      createMarket,
    }),
    [
      markets,
      positions,
      activities,
      walletConnected,
      usdtBalance,
      realizedPnl,
      claimedMarketIds,
      hydrated,
      lastBalancePulse,
      theme,
      searchQuery,
      selectedCategory,
      toggleWallet,
      toggleTheme,
      executeBuy,
      executeSell,
      claimWinnings,
      createMarket,
    ],
  );

  return <MarketStoreContext.Provider value={value}>{children}</MarketStoreContext.Provider>;
}

export function useMarketStore() {
  const ctx = useContext(MarketStoreContext);
  if (!ctx) throw new Error("useMarketStore must be used inside MarketStoreProvider");
  return ctx;
}