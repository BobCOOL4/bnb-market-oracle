import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Market, Position } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import {
  calculateSellQuote,
  formatCents,
  formatUsd,
  getSidePrice,
} from "@/lib/trading-math";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "我的持仓 Portfolio — PolyBNB" },
      {
        name: "description",
        content: "查看 BNB Chain 预测市场持仓总览、盈亏明细并快速卖出持仓份额。",
      },
      { property: "og:title", content: "我的持仓 Portfolio — PolyBNB" },
      {
        property: "og:description",
        content: "查看 BNB Chain 预测市场持仓总览、盈亏明细并快速卖出持仓份额。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortfolioPage,
});

interface EnrichedPosition {
  position: Position;
  market: Market;
  currentPrice: number;
  costBasis: number;
  currentValue: number;
  pnl: number;
  pnlPct: number;
}

function PortfolioPage() {
  const {
    markets,
    positions,
    walletConnected,
    usdtBalance,
    toggleWallet,
    executeSell,
  } = useMarketStore();

  const [sellTarget, setSellTarget] = useState<EnrichedPosition | null>(null);
  const [sellSharesInput, setSellSharesInput] = useState("");
  const [selling, setSelling] = useState(false);

  const enriched = useMemo<EnrichedPosition[]>(() => {
    return positions
      .map((position) => {
        const market = markets.find((m) => m.id === position.marketId);
        if (!market) return null;
        const currentPrice = getSidePrice(market.yesPrice, position.side);
        const costBasis = position.shares * position.avgPrice;
        const currentValue = position.shares * currentPrice;
        const pnl = currentValue - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        return { position, market, currentPrice, costBasis, currentValue, pnl, pnlPct };
      })
      .filter((item): item is EnrichedPosition => item !== null);
  }, [markets, positions]);

  const summary = useMemo(() => {
    const positionsValue = enriched.reduce((sum, item) => sum + item.currentValue, 0);
    const totalCost = enriched.reduce((sum, item) => sum + item.costBasis, 0);
    const totalPnl = positionsValue - totalCost;
    const totalEquity = usdtBalance + positionsValue;
    return { positionsValue, totalPnl, totalEquity };
  }, [enriched, usdtBalance]);

  const numericSellShares = Number.parseFloat(sellSharesInput);
  const safeSellShares = Number.isFinite(numericSellShares) ? numericSellShares : 0;

  const sellQuote = useMemo(() => {
    if (!sellTarget) return null;
    return calculateSellQuote(
      safeSellShares,
      sellTarget.market.yesPrice,
      sellTarget.position.side,
    );
  }, [sellTarget, safeSellShares]);

  const sellError = useMemo(() => {
    if (!sellTarget) return null;
    if (sellSharesInput.trim() === "" || safeSellShares <= 0) return "请输入大于 0 的卖出份额";
    if (safeSellShares > sellTarget.position.shares + 0.001) {
      return `最多可卖出 ${sellTarget.position.shares.toFixed(2)} 份`;
    }
    return null;
  }, [sellTarget, sellSharesInput, safeSellShares]);

  const openSellModal = (item: EnrichedPosition) => {
    setSellTarget(item);
    setSellSharesInput(String(item.position.shares));
  };

  const handleConfirmSell = async () => {
    if (!sellTarget || sellError || selling) return;
    setSelling(true);
    try {
      const res = await executeSell(
        sellTarget.market.id,
        sellTarget.position.side,
        safeSellShares,
      );
      toast.success(`卖出成功！到账 ${formatUsd(res.netProceeds)}`, {
        description: `模拟交易哈希 ${res.txHash}`,
      });
      setSellTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "卖出失败");
    } finally {
      setSelling(false);
    }
  };

  if (!walletConnected) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center">
        <Wallet className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 text-xl font-bold text-foreground">连接钱包查看持仓</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          连接模拟 BNB Chain 钱包后，即可查看您的预测市场持仓、浮动盈亏并一键卖出。
        </p>
        <Button onClick={toggleWallet} className="mt-5 gap-2">
          <Wallet className="h-4 w-4" />
          连接模拟钱包
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Portfolio 持仓总览
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          实时追踪您的 BNB Chain 预测头寸与模拟盈亏表现
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">账户总资产</p>
          <p className="tabular-num mt-1.5 text-2xl font-bold text-foreground">
            {formatUsd(summary.totalEquity)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">可用 USDT 余额</p>
          <p className="tabular-num mt-1.5 text-2xl font-bold text-foreground">
            {formatUsd(usdtBalance)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">当前持仓市值</p>
          <p className="tabular-num mt-1.5 text-2xl font-bold text-foreground">
            {formatUsd(summary.positionsValue)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">未实现盈亏</p>
          <p
            className={`tabular-num mt-1.5 text-2xl font-bold ${
              summary.totalPnl >= 0 ? "text-yes" : "text-no"
            }`}
          >
            {summary.totalPnl >= 0 ? "+" : ""}
            {formatUsd(summary.totalPnl)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">当前持仓 ({enriched.length})</h2>
          <Link to="/" className="text-xs font-medium text-primary hover:underline">
            去探索更多市场
          </Link>
        </div>

        {enriched.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-foreground">暂无持仓</p>
            <p className="mt-1 text-sm text-muted-foreground">
              前往首页选择一个预测市场完成首笔买入吧。
            </p>
            <Link to="/" className="mt-4 inline-block">
              <Button size="sm">浏览市场</Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {enriched.map((item) => {
              const { position, market, currentPrice, currentValue, pnl, pnlPct } = item;
              const profit = pnl >= 0;
              return (
                <div
                  key={position.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-bold ${
                          position.side === "YES"
                            ? "bg-yes-soft text-yes"
                            : "bg-no-soft text-no"
                        }`}
                      >
                        {position.side}
                      </span>
                      <Link
                        to="/market/$id"
                        params={{ id: market.id }}
                        className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary"
                      >
                        <span className="line-clamp-1">{market.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="tabular-num">份额: {position.shares.toFixed(2)}</span>
                      <span className="tabular-num">均价: {formatCents(position.avgPrice)}</span>
                      <span className="tabular-num">现价: {formatCents(currentPrice)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 md:justify-end">
                    <div className="text-left md:text-right">
                      <div className="tabular-num text-base font-bold text-foreground">
                        {formatUsd(currentValue)}
                      </div>
                      <div
                        className={`tabular-num text-xs font-semibold ${
                          profit ? "text-yes" : "text-no"
                        }`}
                      >
                        {profit ? "+" : ""}
                        {formatUsd(pnl)} ({profit ? "+" : ""}
                        {pnlPct.toFixed(1)}%)
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openSellModal(item)}
                      className="shrink-0"
                    >
                      卖出
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Dialog open={sellTarget !== null} onOpenChange={(open) => !open && setSellTarget(null)}>
        <DialogContent className="sm:max-w-md">
          {sellTarget && (
            <>
              <DialogHeader>
                <DialogTitle>卖出 {sellTarget.position.side} 持仓</DialogTitle>
                <DialogDescription className="line-clamp-2">
                  {sellTarget.market.title}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                    <label htmlFor="portfolio-sell-shares">卖出份额</label>
                    <span className="tabular-num">
                      可卖: {sellTarget.position.shares.toFixed(2)} 份
                    </span>
                  </div>
                  <Input
                    id="portfolio-sell-shares"
                    type="number"
                    min="0"
                    step="any"
                    value={sellSharesInput}
                    onChange={(e) => setSellSharesInput(e.target.value)}
                    className="tabular-num"
                  />
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[25, 50, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => {
                          const shares =
                            pct === 100
                              ? sellTarget.position.shares
                              : Math.round(sellTarget.position.shares * (pct / 100) * 100) / 100;
                          setSellSharesInput(String(shares));
                        }}
                        className="tabular-num rounded-md border border-border bg-secondary py-1 text-xs font-medium hover:bg-accent"
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>

                {sellQuote && (
                  <div className="space-y-1.5 rounded-lg bg-secondary/60 p-3.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">当前市价</span>
                      <span className="tabular-num font-semibold">
                        {formatCents(sellQuote.unitPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">手续费 (0.5%)</span>
                      <span className="tabular-num">{formatUsd(sellQuote.feeUsdt)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 text-sm">
                      <span className="font-medium">预计实际到账</span>
                      <span className="tabular-num font-bold text-yes">
                        {formatUsd(sellQuote.netProceeds)}
                      </span>
                    </div>
                  </div>
                )}

                {sellError && <p className="text-xs text-no">{sellError}</p>}
              </div>

              <DialogFooter className="gap-2 sm:gap-2">
                <Button
                  variant="outline"
                  disabled={selling}
                  onClick={() => setSellTarget(null)}
                >
                  取消
                </Button>
                <Button
                  disabled={Boolean(sellError) || selling}
                  onClick={handleConfirmSell}
                  className="bg-no text-no-foreground hover:bg-no/90"
                >
                  {selling ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      卖出确认中...
                    </span>
                  ) : (
                    "确认卖出"
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}