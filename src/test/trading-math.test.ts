import { describe, expect, it } from "vitest";
import {
  buildOrderBook,
  calculateBuyQuote,
  calculateSellQuote,
  getSidePrice,
} from "@/lib/trading-math";

describe("trading-math", () => {
  it("computes complementary YES and NO prices", () => {
    expect(getSidePrice(0.64, "YES")).toBe(0.64);
    expect(getSidePrice(0.64, "NO")).toBe(0.36);
  });

  it("rejects zero or negative buy amounts", () => {
    expect(calculateBuyQuote(0, 0.5, "YES", 100000).valid).toBe(false);
    expect(calculateBuyQuote(-25, 0.5, "NO", 100000).valid).toBe(false);
  });

  it("calculates shares, 0.5% fee, and potential payout on valid buy", () => {
    const quote = calculateBuyQuote(100, 0.5, "YES", 200000);
    expect(quote.valid).toBe(true);
    expect(quote.feeUsdt).toBeCloseTo(0.5, 4);
    expect(quote.netAmountUsdt).toBeCloseTo(99.5, 4);
    expect(quote.shares).toBeGreaterThan(190);
    expect(quote.potentialPayout).toBeCloseTo(quote.shares, 4);
    expect(quote.potentialProfit).toBeGreaterThan(90);
  });

  it("calculates net sell proceeds after 0.5% fee", () => {
    const sell = calculateSellQuote(100, 0.6, "YES");
    expect(sell.valid).toBe(true);
    expect(sell.grossProceeds).toBeCloseTo(60, 4);
    expect(sell.feeUsdt).toBeCloseTo(0.3, 4);
    expect(sell.netProceeds).toBeCloseTo(59.7, 4);
  });

  it("builds 5 ask levels and 5 bid levels with positive spread", () => {
    const book = buildOrderBook(0.64, "YES", 300000);
    expect(book.asks).toHaveLength(5);
    expect(book.bids).toHaveLength(5);
    expect(book.spreadCents).toBeGreaterThanOrEqual(1);
  });
});