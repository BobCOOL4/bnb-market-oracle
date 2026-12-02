export type OutcomeSide = "YES" | "NO";

export interface BuyQuote {
  valid: boolean;
  amountUsdt: number;
  feeUsdt: number;
  netAmountUsdt: number;
  unitPrice: number;
  avgPrice: number;
  priceImpactPct: number;
  shares: number;
  potentialPayout: number;
  potentialProfit: number;
  roiPct: number;
}

export interface SellQuote {
  valid: boolean;
  sharesToSell: number;
  unitPrice: number;
  grossProceeds: number;
  feeUsdt: number;
  netProceeds: number;
}

export interface OrderBookLevel {
  price: number;
  shares: number;
  totalUsdt: number;
  depthPct: number;
}

export interface OrderBookSnapshot {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
  spreadCents: number;
  midPrice: number;
}

const FEE_RATE = 0.005; // 0.5% simulated protocol fee

export function clampPrice(price: number): number {
  return Math.min(0.99, Math.max(0.01, Math.round(price * 100) / 100));
}

export function getSidePrice(yesPrice: number, side: OutcomeSide): number {
  const yes = clampPrice(yesPrice);
  return side === "YES" ? yes : clampPrice(1 - yes);
}

export function calculateBuyQuote(
  amountUsdt: number,
  yesPrice: number,
  side: OutcomeSide,
  liquidityUsdt: number,
): BuyQuote {
  const unitPrice = getSidePrice(yesPrice, side);
  if (!Number.isFinite(amountUsdt) || amountUsdt <= 0) {
    return {
      valid: false,
      amountUsdt: 0,
      feeUsdt: 0,
      netAmountUsdt: 0,
      unitPrice,
      avgPrice: unitPrice,
      priceImpactPct: 0,
      shares: 0,
      potentialPayout: 0,
      potentialProfit: 0,
      roiPct: 0,
    };
  }

  const feeUsdt = amountUsdt * FEE_RATE;
  const netAmountUsdt = amountUsdt - feeUsdt;
  const safeLiquidity = Math.max(liquidityUsdt, 5000);
  // Small realistic slippage based on trade size vs pool liquidity
  const impact = Math.min(0.08, (netAmountUsdt / safeLiquidity) * 0.35);
  const avgPrice = Math.min(0.99, unitPrice * (1 + impact));
  const shares = netAmountUsdt / avgPrice;
  const potentialPayout = shares; // Each winning share redeems for $1.00 USDT
  const potentialProfit = Math.max(0, potentialPayout - amountUsdt);
  const roiPct = amountUsdt > 0 ? (potentialProfit / amountUsdt) * 100 : 0;

  return {
    valid: true,
    amountUsdt,
    feeUsdt,
    netAmountUsdt,
    unitPrice,
    avgPrice,
    priceImpactPct: impact * 100,
    shares,
    potentialPayout,
    potentialProfit,
    roiPct,
  };
}

export function calculateBuyBySharesQuote(
  desiredShares: number,
  yesPrice: number,
  side: OutcomeSide,
  liquidityUsdt: number,
): BuyQuote {
  const unitPrice = getSidePrice(yesPrice, side);
  if (!Number.isFinite(desiredShares) || desiredShares <= 0) {
    return {
      valid: false,
      amountUsdt: 0,
      feeUsdt: 0,
      netAmountUsdt: 0,
      unitPrice,
      avgPrice: unitPrice,
      priceImpactPct: 0,
      shares: 0,
      potentialPayout: 0,
      potentialProfit: 0,
      roiPct: 0,
    };
  }

  const approxNet = desiredShares * unitPrice;
  const safeLiquidity = Math.max(liquidityUsdt, 5000);
  const impact = Math.min(0.08, (approxNet / safeLiquidity) * 0.35);
  const avgPrice = Math.min(0.99, unitPrice * (1 + impact));
  const netAmountUsdt = desiredShares * avgPrice;
  const amountUsdt = netAmountUsdt / (1 - FEE_RATE);
  const feeUsdt = amountUsdt - netAmountUsdt;
  const potentialPayout = desiredShares;
  const potentialProfit = Math.max(0, potentialPayout - amountUsdt);
  const roiPct = amountUsdt > 0 ? (potentialProfit / amountUsdt) * 100 : 0;

  return {
    valid: true,
    amountUsdt,
    feeUsdt,
    netAmountUsdt,
    unitPrice,
    avgPrice,
    priceImpactPct: impact * 100,
    shares: desiredShares,
    potentialPayout,
    potentialProfit,
    roiPct,
  };
}

export function calculateSellQuote(
  sharesToSell: number,
  yesPrice: number,
  side: OutcomeSide,
): SellQuote {
  const unitPrice = getSidePrice(yesPrice, side);
  if (!Number.isFinite(sharesToSell) || sharesToSell <= 0) {
    return {
      valid: false,
      sharesToSell: 0,
      unitPrice,
      grossProceeds: 0,
      feeUsdt: 0,
      netProceeds: 0,
    };
  }
  const grossProceeds = sharesToSell * unitPrice;
  const feeUsdt = grossProceeds * FEE_RATE;
  const netProceeds = Math.max(0, grossProceeds - feeUsdt);
  return {
    valid: true,
    sharesToSell,
    unitPrice,
    grossProceeds,
    feeUsdt,
    netProceeds,
  };
}

export function buildOrderBook(
  yesPrice: number,
  side: OutcomeSide,
  liquidityUsdt: number,
): OrderBookSnapshot {
  const mid = getSidePrice(yesPrice, side);
  const scale = Math.max(1, liquidityUsdt / 40000);
  const asks: OrderBookLevel[] = [];
  const bids: OrderBookLevel[] = [];

  for (let i = 1; i <= 5; i++) {
    const askPrice = clampPrice(mid + i * 0.01);
    const askShares = Math.round((420 + i * 290) * scale);
    asks.push({
      price: askPrice,
      shares: askShares,
      totalUsdt: Math.round(askPrice * askShares),
      depthPct: 0,
    });

    const bidPrice = clampPrice(mid - i * 0.01);
    const bidShares = Math.round((460 + i * 260) * scale);
    bids.push({
      price: bidPrice,
      shares: bidShares,
      totalUsdt: Math.round(bidPrice * bidShares),
      depthPct: 0,
    });
  }

  const maxShares = Math.max(
    ...asks.map((a) => a.shares),
    ...bids.map((b) => b.shares),
    1,
  );
  asks.forEach((a) => {
    a.depthPct = Math.round((a.shares / maxShares) * 100);
  });
  bids.forEach((b) => {
    b.depthPct = Math.round((b.shares / maxShares) * 100);
  });

  const bestAsk = asks[0]?.price ?? mid;
  const bestBid = bids[0]?.price ?? mid;
  const spreadCents = Math.max(1, Math.round((bestAsk - bestBid) * 100));

  return {
    asks: [...asks].reverse(),
    bids,
    spreadCents,
    midPrice: mid,
  };
}

export function formatUsd(value: number, compact = false): string {
  if (compact) {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
    if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  }
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPrice(price: number): string {
  return `$${clampPrice(price).toFixed(2)}`;
}

export function formatCents(price: number): string {
  return `${Math.round(clampPrice(price) * 100)}¢`;
}