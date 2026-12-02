import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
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
import { useI18n } from "@/lib/i18n";
import { getMarketTitle, type Market } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import {
  calculateBuyBySharesQuote,
  calculateBuyQuote,
  calculateSellQuote,
  formatPrice,
  formatUsd,
  getSidePrice,
  type OutcomeSide,
} from "@/lib/trading-math";

interface TradePanelProps {
  market: Market;
  side: OutcomeSide;
  onSideChange: (side: OutcomeSide) => void;
}

const QUICK_BUY_AMOUNTS = [10, 50, 100, 250];

export function TradePanel({ market, side, onSideChange }: TradePanelProps) {
  const {
    walletConnected,
    usdtBalance,
    positions,
    claimedMarketIds,
    toggleWallet,
    executeBuy,
    executeSell,
    claimWinnings,
  } = useMarketStore();

  const { locale, t } = useI18n();
  const [mode, setMode] = useState<"BUY" | "SELL">("BUY");
  const [buyInputMode, setBuyInputMode] = useState<"AMOUNT" | "SHARES">("AMOUNT");
  const [amountInput, setAmountInput] = useState("50");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [lastTx, setLastTx] = useState<{
    action: "BUY" | "SELL";
    side: OutcomeSide;
    txHash: string;
    summary: string;
  } | null>(null);

  const currentPosition = useMemo(
    () => positions.find((p) => p.marketId === market.id && p.side === side),
    [positions, market.id, side],
  );

  const winningPosition = useMemo(() => {
    if (market.status !== "resolved" || !market.resolvedOutcome) return undefined;
    return positions.find(
      (p) => p.marketId === market.id && p.side === market.resolvedOutcome,
    );
  }, [market.id, market.resolvedOutcome, market.status, positions]);

  const numericInput = Number.parseFloat(amountInput);
  const safeNumeric = Number.isFinite(numericInput) ? numericInput : 0;

  const buyQuote = useMemo(() => {
    if (buyInputMode === "SHARES") {
      return calculateBuyBySharesQuote(safeNumeric, market.yesPrice, side, market.liquidity);
    }
    return calculateBuyQuote(safeNumeric, market.yesPrice, side, market.liquidity);
  }, [buyInputMode, safeNumeric, market.yesPrice, side, market.liquidity]);

  const sellQuote = useMemo(
    () => calculateSellQuote(safeNumeric, market.yesPrice, side),
    [safeNumeric, market.yesPrice, side],
  );

  const yesPrice = getSidePrice(market.yesPrice, "YES");
  const noPrice = getSidePrice(market.yesPrice, "NO");
  const activePrice = side === "YES" ? yesPrice : noPrice;
  const activeProbPct = Math.round(activePrice * 100);
  const displayTitle = getMarketTitle(market, locale);

  const requiredUsdtForBuy = buyQuote.valid ? buyQuote.amountUsdt : 0;

  const validationError = useMemo(() => {
    if (!walletConnected) return null;
    if (amountInput.trim() === "" || safeNumeric <= 0) {
      return t("trade.errInvalidAmount");
    }
    if (mode === "BUY") {
      if (requiredUsdtForBuy > usdtBalance + 0.001) {
        return t("trade.errInsufficientBalance", { balance: formatUsd(usdtBalance) });
      }
    } else {
      const held = currentPosition?.shares ?? 0;
      if (held <= 0) return t("trade.errNoPosition", { side });
      if (safeNumeric > held + 0.001) {
        return t("trade.errExceedsShares", { shares: held.toFixed(2) });
      }
    }
    return null;
  }, [
    walletConnected,
    amountInput,
    safeNumeric,
    mode,
    requiredUsdtForBuy,
    usdtBalance,
    currentPosition,
    side,
    t,
  ]);

  const canSubmit = walletConnected && !validationError && !submitting;

  const handleModeSwitch = (nextMode: "BUY" | "SELL") => {
    setMode(nextMode);
    setLastTx(null);
    if (nextMode === "BUY") {
      setAmountInput("50");
    } else {
      const held = positions.find((p) => p.marketId === market.id && p.side === side)?.shares ?? 0;
      setAmountInput(held > 0 ? String(Math.floor(held)) : "");
    }
  };

  const handleBuyInputModeSwitch = (next: "AMOUNT" | "SHARES") => {
    if (next === buyInputMode) return;
    setBuyInputMode(next);
    setLastTx(null);
    if (next === "SHARES") {
      setAmountInput("100");
    } else {
      setAmountInput("50");
    }
  };

  const mapStoreError = (err: unknown): string => {
    const code = err instanceof Error ? err.message : "";
    if (code === "WALLET_NOT_CONNECTED") return t("trade.errWallet");
    if (code === "MARKET_NOT_FOUND") return t("trade.errMarketNotFound");
    if (code === "MARKET_RESOLVED") return t("trade.errMarketResolved");
    if (code === "INSUFFICIENT_BALANCE") {
      return t("trade.errInsufficientBalance", { balance: formatUsd(usdtBalance) });
    }
    return t("trade.errGeneric");
  };

  const handleConfirmTrade = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      if (mode === "BUY") {
        const res = await executeBuy(market.id, side, requiredUsdtForBuy);
        setLastTx({
          action: "BUY",
          side,
          txHash: res.txHash,
          summary: t("trade.lastTxBuy", {
            shares: res.shares.toFixed(2),
            side,
            price: formatPrice(res.avgPrice),
          }),
        });
        toast.success(
          t("trade.toastBuySuccess", { shares: res.shares.toFixed(2), side }),
          { description: t("trade.toastTxDesc", { txHash: res.txHash }) },
        );
      } else {
        const res = await executeSell(market.id, side, safeNumeric);
        setLastTx({
          action: "SELL",
          side,
          txHash: res.txHash,
          summary: t("trade.lastTxSell", {
            shares: safeNumeric.toFixed(2),
            side,
            proceeds: formatUsd(res.netProceeds),
          }),
        });
        toast.success(
          t("trade.toastSellSuccess", { proceeds: formatUsd(res.netProceeds) }),
          { description: t("trade.toastTxDesc", { txHash: res.txHash }) },
        );
        setAmountInput("");
      }
      setConfirmOpen(false);
    } catch (err) {
      toast.error(mapStoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async () => {
    if (claiming) return;
    setClaiming(true);
    try {
      const res = await claimWinnings(market.id);
      toast.success(t("resolved.toastClaimSuccess", { amount: formatUsd(res.payoutUsdt) }), {
        description: t("trade.toastTxDesc", { txHash: res.txHash }),
      });
    } catch (err) {
      toast.error(mapStoreError(err));
    } finally {
      setClaiming(false);
    }
  };

  if (market.status === "resolved" && market.resolvedOutcome) {
    const outcome = market.resolvedOutcome;
    const alreadyClaimed = claimedMarketIds.includes(market.id);
    const claimableUsdt = winningPosition ? winningPosition.shares : 0;

    return (
      <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Award className="h-4 w-4 text-primary" />
            {t("resolved.bannerTitle")}
          </span>
          <span
            className={`rounded-md px-2.5 py-1 text-xs font-bold ${
              outcome === "YES" ? "bg-yes-soft text-yes" : "bg-no-soft text-no"
            }`}
          >
            {t("resolved.finalOutcome")}: {outcome}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("resolved.desc", { outcome })}
        </p>

        {!walletConnected ? (
          <Button onClick={toggleWallet} className="h-11 w-full gap-2 text-sm font-semibold">
            <Wallet className="h-4 w-4" />
            {t("resolved.connectToClaim")}
          </Button>
        ) : winningPosition && claimableUsdt > 0 ? (
          <div className="space-y-3">
            <div className="space-y-2 rounded-lg bg-secondary/60 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("resolved.yourWinningShares", { outcome })}
                </span>
                <span className="tabular-num font-semibold text-foreground">
                  {winningPosition.shares.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border/80 pt-2 text-sm">
                <span className="font-medium text-foreground">{t("resolved.claimableAmount")}</span>
                <span className="tabular-num font-bold text-yes">
                  {formatUsd(claimableUsdt)}
                </span>
              </div>
            </div>

            <Button
              disabled={claiming}
              onClick={handleClaim}
              className="h-11 w-full gap-2 bg-yes text-yes-foreground hover:bg-yes/90 text-sm font-semibold"
            >
              {claiming ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("resolved.claiming")}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {t("resolved.claimBtn", { amount: formatUsd(claimableUsdt) })}
                </>
              )}
            </Button>
          </div>
        ) : alreadyClaimed ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-yes/30 bg-yes-soft/60 px-4 py-3 text-sm font-semibold text-yes">
            <CheckCircle2 className="h-4 w-4" />
            {t("resolved.claimedBadge")}
          </div>
        ) : (
          <div className="rounded-lg bg-secondary/60 px-4 py-3 text-center text-xs text-muted-foreground">
            {t("resolved.noWinningShares", { outcome })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          {(["BUY", "SELL"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => handleModeSwitch(tab)}
              className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === tab
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "BUY" ? t("trade.buy") : t("trade.sell")}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-muted-foreground">{t("trade.marketOrder")}</span>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{t("trade.selectOutcome")}</span>
          {currentPosition && (
            <span className="tabular-num">
              {t("trade.holding", { side })}{" "}
              <strong className="text-foreground">
                {currentPosition.shares.toFixed(2)}
              </strong>
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onSideChange("YES");
              setLastTx(null);
            }}
            className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
              side === "YES"
                ? "border-yes bg-yes text-yes-foreground shadow-xs"
                : "border-border bg-yes-soft/60 text-yes hover:bg-yes-soft"
            }`}
          >
            <span>Yes</span>
            <span className="tabular-num text-base font-bold">{formatPrice(yesPrice)}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSideChange("NO");
              setLastTx(null);
            }}
            className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
              side === "NO"
                ? "border-no bg-no text-no-foreground shadow-xs"
                : "border-border bg-no-soft/60 text-no hover:bg-no-soft"
            }`}
          >
            <span>No</span>
            <span className="tabular-num text-base font-bold">{formatPrice(noPrice)}</span>
          </button>
        </div>
      </div>

      <div
        className={`mt-4 flex items-baseline justify-between rounded-lg border px-3.5 py-2.5 transition-colors duration-200 ${
          side === "YES"
            ? "border-yes/25 bg-yes-soft/45"
            : "border-no/25 bg-no-soft/45"
        }`}
      >
        <div>
          <div className="text-[11px] font-medium text-muted-foreground">
            {t("trade.currentPrice", { side })}
          </div>
          <div
            className={`tabular-num text-2xl font-bold transition-colors duration-200 ${
              side === "YES" ? "text-yes" : "text-no"
            }`}
          >
            {formatPrice(activePrice)}
          </div>
        </div>
        <div className="text-right">
          <span
            className={`tabular-num inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
              side === "YES" ? "bg-yes-soft text-yes" : "bg-no-soft text-no"
            }`}
          >
            {t("trade.impliedProb", { pct: activeProbPct })}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {mode === "BUY" ? (
            <div className="inline-flex rounded-md bg-secondary p-0.5">
              {(["AMOUNT", "SHARES"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleBuyInputModeSwitch(m)}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    buyInputMode === m
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "AMOUNT" ? t("trade.inputModeAmount") : t("trade.inputModeShares")}
                </button>
              ))}
            </div>
          ) : (
            <label htmlFor="trade-amount" className="font-medium text-muted-foreground">
              {t("trade.inputModeShares")}
            </label>
          )}
          <span className="tabular-num text-muted-foreground">
            {mode === "BUY"
              ? t("trade.available", { amount: walletConnected ? formatUsd(usdtBalance) : "--" })
              : t("trade.sellable", {
                  shares: walletConnected ? (currentPosition?.shares ?? 0).toFixed(2) : "--",
                })}
          </span>
        </div>

        <div className="relative">
          <Input
            id="trade-amount"
            type="number"
            min="0"
            step="any"
            value={amountInput}
            onChange={(e) => {
              setAmountInput(e.target.value);
              setLastTx(null);
            }}
            placeholder={
              mode === "BUY" && buyInputMode === "AMOUNT"
                ? t("trade.placeholderUsdt")
                : t("trade.placeholderShares")
            }
            className="tabular-num h-11 pr-16 text-base font-semibold"
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
            {mode === "BUY" && buyInputMode === "AMOUNT" ? "USDT" : "SHARES"}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {mode === "BUY" ? (
            <>
              {QUICK_BUY_AMOUNTS.slice(0, 3).map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(String((safeNumeric || 0) + amt))}
                  className="tabular-num rounded-md border border-border bg-secondary/70 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {buyInputMode === "AMOUNT" ? `+$${amt}` : `+${amt}`}
                </button>
              ))}
              <button
                type="button"
                disabled={!walletConnected}
                onClick={() => {
                  if (buyInputMode === "AMOUNT") {
                    setAmountInput(String(Math.floor(usdtBalance)));
                  } else {
                    const estMaxShares = Math.floor((usdtBalance * 0.99) / Math.max(activePrice, 0.01));
                    setAmountInput(String(Math.max(0, estMaxShares)));
                  }
                }}
                className="rounded-md border border-border bg-secondary/70 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
              >
                {t("trade.max")}
              </button>
            </>
          ) : (
            [25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                disabled={!currentPosition}
                onClick={() => {
                  if (!currentPosition) return;
                  const val =
                    pct === 100
                      ? currentPosition.shares
                      : Math.round(currentPosition.shares * (pct / 100) * 100) / 100;
                  setAmountInput(String(val));
                }}
                className="tabular-num rounded-md border border-border bg-secondary/70 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
              >
                {pct}%
              </button>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 space-y-2 rounded-lg bg-secondary/60 p-3.5 text-xs">
        {mode === "BUY" ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("trade.estAvgPrice")}</span>
              <span className="tabular-num font-semibold text-foreground">
                {formatPrice(buyQuote.avgPrice)}
              </span>
            </div>
            {buyInputMode === "AMOUNT" ? (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("trade.estShares")}</span>
                <span className="tabular-num font-semibold text-foreground">
                  {buyQuote.shares.toFixed(2)}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("trade.estCost")}</span>
                <span className="tabular-num font-semibold text-foreground">
                  {formatUsd(buyQuote.amountUsdt)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {t("trade.priceImpact")} / {t("trade.estFee")}
              </span>
              <span className="tabular-num text-muted-foreground">
                {buyQuote.priceImpactPct.toFixed(2)}% / {formatUsd(buyQuote.feeUsdt)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/80 pt-2">
              <span className="font-medium text-foreground">
                {t("trade.potentialPayout", { side })}
              </span>
              <span className="tabular-num text-sm font-bold text-yes">
                {formatUsd(buyQuote.potentialPayout)} (+{buyQuote.roiPct.toFixed(0)}%)
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("trade.sellUnitPrice")}</span>
              <span className="tabular-num font-semibold text-foreground">
                {formatPrice(sellQuote.unitPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{t("trade.estFee")}</span>
              <span className="tabular-num text-muted-foreground">
                {formatUsd(sellQuote.feeUsdt)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/80 pt-2">
              <span className="font-medium text-foreground">{t("trade.estProceeds")}</span>
              <span className="tabular-num text-sm font-bold text-foreground">
                {formatUsd(sellQuote.netProceeds)}
              </span>
            </div>
          </>
        )}
      </div>

      {validationError && walletConnected && (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-no">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="mt-4">
        {!walletConnected ? (
          <Button onClick={toggleWallet} className="h-11 w-full gap-2 text-sm font-semibold">
            <Wallet className="h-4 w-4" />
            {t("trade.connectToTrade")}
          </Button>
        ) : (
          <Button
            disabled={!canSubmit}
            onClick={() => setConfirmOpen(true)}
            className={`h-11 w-full text-sm font-semibold transition-colors duration-200 ${
              side === "YES"
                ? "bg-yes text-yes-foreground hover:bg-yes/90"
                : "bg-no text-no-foreground hover:bg-no/90"
            }`}
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("trade.confirming")}
              </span>
            ) : mode === "BUY" ? (
              `${t("trade.buySideBtn", { side })} · ${formatUsd(requiredUsdtForBuy)}`
            ) : (
              `${t("trade.sellSideBtn", { side })} · ${safeNumeric > 0 ? safeNumeric.toFixed(2) : "0"}`
            )}
          </Button>
        )}
      </div>

      {lastTx && (
        <div className="mt-3 rounded-lg border border-yes/30 bg-yes-soft/60 p-3 text-xs">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-yes" />
            <div className="space-y-1">
              <p className="font-semibold text-foreground">{lastTx.summary}</p>
              <p className="tabular-num text-muted-foreground">
                Tx: {lastTx.txHash} ·{" "}
                <Link to="/portfolio" className="font-medium text-foreground underline">
                  {t("trade.viewPortfolio")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              {mode === "BUY" ? t("confirm.titleBuy") : t("confirm.titleSell")}
            </DialogTitle>
            <DialogDescription className="line-clamp-2">{displayTitle}</DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 rounded-lg border border-border bg-secondary/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("confirm.side")}</span>
              <span
                className={`font-semibold ${side === "YES" ? "text-yes" : "text-no"}`}
              >
                {mode === "BUY" ? t("trade.buy") : t("trade.sell")} {side}
              </span>
            </div>
            {mode === "BUY" ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.payAmount")}</span>
                  <span className="tabular-num font-semibold">{formatUsd(buyQuote.amountUsdt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.estSharesPrice")}</span>
                  <span className="tabular-num font-semibold">
                    {buyQuote.shares.toFixed(2)} @ {formatPrice(buyQuote.avgPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.estFee")}</span>
                  <span className="tabular-num">{formatUsd(buyQuote.feeUsdt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.potentialReturn")}</span>
                  <span className="tabular-num font-bold text-yes">
                    {formatUsd(buyQuote.potentialPayout)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.sellShares")}</span>
                  <span className="tabular-num font-semibold">
                    {sellQuote.sharesToSell.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("confirm.estReceive")}</span>
                  <span className="tabular-num font-bold text-foreground">
                    {formatUsd(sellQuote.netProceeds)}
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-xs text-muted-foreground">
              <span>{t("confirm.estGas")}</span>
              <span className="tabular-num">&lt; 0.0001 BNB (~$0.03)</span>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmOpen(false)}
            >
              {t("confirm.cancel")}
            </Button>
            <Button
              disabled={submitting}
              onClick={handleConfirmTrade}
              className={
                side === "YES"
                  ? "bg-yes text-yes-foreground hover:bg-yes/90"
                  : "bg-no text-no-foreground hover:bg-no/90"
              }
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("confirm.signing")}
                </span>
              ) : (
                t("confirm.submit")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}