import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, Loader2, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/EmptyState";
import { PortfolioSkeleton } from "@/components/PageSkeletons";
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
import { useI18n } from "@/lib/i18n";
import { getMarketTitle, type Market, type Position } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import {
  calculateSellQuote,
  formatPrice,
  formatUsd,
  getSidePrice,
} from "@/lib/trading-math";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — PolyBNB" },
      {
        name: "description",
        content: "Track your BNB Chain prediction market positions, unrealized and realized P&L, and sell or claim shares.",
      },
      { property: "og:title", content: "Portfolio — PolyBNB" },
      {
        property: "og:description",
        content: "Track your BNB Chain prediction market positions, unrealized and realized P&L, and sell or claim shares.",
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
    realizedPnl,
    hydrated,
    lastBalancePulse,
    toggleWallet,
    executeSell,
    claimWinnings,
  } = useMarketStore();

  const { locale, t } = useI18n();
  const [sellTarget, setSellTarget] = useState<EnrichedPosition | null>(null);
  const [sellSharesInput, setSellSharesInput] = useState("");
  const [selling, setSelling] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const enriched = useMemo<EnrichedPosition[]>(() => {
    return positions
      .map((position) => {
        const market = markets.find((m) => m.id === position.marketId);
        if (!market) return null;
        const currentPrice =
          market.status === "resolved" && market.resolvedOutcome
            ? market.resolvedOutcome === position.side
              ? 1.0
              : 0.0
            : getSidePrice(market.yesPrice, position.side);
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
    if (sellSharesInput.trim() === "" || safeSellShares <= 0) {
      return t("trade.errInvalidAmount");
    }
    if (safeSellShares > sellTarget.position.shares + 0.001) {
      return t("trade.errExceedsShares", { shares: sellTarget.position.shares.toFixed(2) });
    }
    return null;
  }, [sellTarget, sellSharesInput, safeSellShares, t]);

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
      toast.success(t("trade.toastSellSuccess", { proceeds: formatUsd(res.netProceeds) }), {
        description: t("trade.toastTxDesc", { txHash: res.txHash }),
      });
      setSellTarget(null);
    } catch {
      toast.error(t("trade.errGeneric"));
    } finally {
      setSelling(false);
    }
  };

  const handleClaim = async (marketId: string) => {
    if (claimingId) return;
    setClaimingId(marketId);
    try {
      const res = await claimWinnings(marketId);
      toast.success(t("resolved.toastClaimSuccess", { amount: formatUsd(res.payoutUsdt) }), {
        description: t("trade.toastTxDesc", { txHash: res.txHash }),
      });
    } catch {
      toast.error(t("trade.errGeneric"));
    } finally {
      setClaimingId(null);
    }
  };

  if (!walletConnected) {
    return (
      <div className="mx-auto max-w-lg">
        <EmptyState
          icon={Wallet}
          title={t("portfolio.connectTitle")}
          description={t("portfolio.connectDesc")}
          action={
            <Button onClick={toggleWallet} className="h-11 gap-2 px-5 font-semibold">
              <Wallet className="h-4 w-4" />
              {t("portfolio.connectBtn")}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t("portfolio.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("portfolio.subtitle")}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t("portfolio.totalValue")}</p>
          <p className="tabular-num mt-1.5 text-2xl font-bold text-foreground">
            {formatUsd(summary.totalEquity)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t("portfolio.availableUsdt")}</p>
          <p
            key={`bal-${lastBalancePulse}`}
            className={`tabular-num mt-1.5 inline-block rounded px-1 text-2xl font-bold text-foreground ${
              lastBalancePulse > 0 ? "animate-value-flash" : ""
            }`}
          >
            {formatUsd(usdtBalance)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t("portfolio.unrealizedPnl")}</p>
          <p
            className={`tabular-num mt-1.5 text-2xl font-bold ${
              summary.totalPnl >= 0 ? "text-yes" : "text-no"
            }`}
          >
            {summary.totalPnl >= 0 ? "+" : ""}
            {formatUsd(summary.totalPnl)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t("portfolio.realizedPnl")}</p>
          <p
            key={`rpnl-${lastBalancePulse}`}
            className={`tabular-num mt-1.5 text-2xl font-bold ${
              realizedPnl >= 0 ? "text-yes" : "text-no"
            } ${lastBalancePulse > 0 ? "animate-value-flash" : ""}`}
          >
            {realizedPnl >= 0 ? "+" : ""}
            {formatUsd(realizedPnl)}
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">
            {t("portfolio.positionsHeader", { count: enriched.length })}
          </h2>
          <Link to="/" className="text-xs font-medium text-primary hover:underline">
            {t("portfolio.exploreMore")}
          </Link>
        </div>

        {enriched.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={t("portfolio.emptyTitle")}
            description={t("portfolio.emptyDesc")}
            className="border-0 bg-transparent"
            action={
              <Link to="/">
                <Button size="sm">{t("portfolio.browseMarkets")}</Button>
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-border">
            {enriched.map((item) => {
              const { position, market, currentPrice, currentValue, pnl, pnlPct } = item;
              const profit = pnl >= 0;
              const isWinningClaimable =
                market.status === "resolved" && market.resolvedOutcome === position.side;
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
                        <span className="line-clamp-1">{getMarketTitle(market, locale)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="tabular-num">
                        {t("portfolio.colShares")}: {position.shares.toFixed(2)}
                      </span>
                      <span className="tabular-num">
                        {t("portfolio.colAvgCost")}: {formatPrice(position.avgPrice)}
                      </span>
                      <span className="tabular-num">
                        {t("portfolio.colCurrentPrice")}: {formatPrice(currentPrice)}
                      </span>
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
                    {isWinningClaimable ? (
                      <Button
                        size="sm"
                        disabled={claimingId === market.id}
                        onClick={() => handleClaim(market.id)}
                        className="shrink-0 gap-1.5 bg-yes text-yes-foreground hover:bg-yes/90"
                      >
                        {claimingId === market.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                        {t("portfolio.claimBtn")}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={market.status === "resolved"}
                        onClick={() => openSellModal(item)}
                        className="shrink-0"
                      >
                        {t("portfolio.sellBtn")}
                      </Button>
                    )}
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
                <DialogTitle>
                  {t("portfolio.sellDialogTitle", { side: sellTarget.position.side })}
                </DialogTitle>
                <DialogDescription className="line-clamp-2">
                  {getMarketTitle(sellTarget.market, locale)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                    <label htmlFor="portfolio-sell-shares">{t("portfolio.sellSharesLabel")}</label>
                    <span className="tabular-num">
                      {t("portfolio.sellMaxLabel", {
                        shares: sellTarget.position.shares.toFixed(2),
                      })}
                    </span>
                  </div>
                  <Input
                    id="portfolio-sell-shares"
                    type="number"
                    min="0"
                    step="any"
                    aria-invalid={Boolean(sellError)}
                    value={sellSharesInput}
                    onChange={(e) => setSellSharesInput(e.target.value)}
                    className={`tabular-num h-11 font-semibold ${
                      sellError ? "border-no focus-visible:border-no focus-visible:ring-no/30" : ""
                    }`}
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
                        className="tabular-num cursor-pointer rounded-lg border border-border bg-secondary py-1.5 text-xs font-semibold transition-all duration-150 hover:border-primary/40 hover:bg-accent active:scale-[0.97]"
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>

                {sellQuote && (
                  <div className="space-y-1.5 rounded-lg bg-secondary/60 p-3.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("trade.sellUnitPrice")}</span>
                      <span className="tabular-num font-semibold">
                        {formatPrice(sellQuote.unitPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t("trade.estFee")}</span>
                      <span className="tabular-num">{formatUsd(sellQuote.feeUsdt)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 text-sm">
                      <span className="font-medium">{t("trade.estProceeds")}</span>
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
                  {t("confirm.cancel")}
                </Button>
                <Button
                  disabled={Boolean(sellError) || selling}
                  onClick={handleConfirmSell}
                  className="bg-no text-no-foreground hover:bg-no/90"
                >
                  {selling ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("portfolio.sellSubmitting")}
                    </span>
                  ) : (
                    t("portfolio.sellConfirmBtn")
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