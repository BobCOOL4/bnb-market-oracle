import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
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
import type { Market } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import {
  calculateBuyQuote,
  calculateSellQuote,
  formatCents,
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
    toggleWallet,
    executeBuy,
    executeSell,
  } = useMarketStore();

  const [mode, setMode] = useState<"BUY" | "SELL">("BUY");
  const [amountInput, setAmountInput] = useState("50");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const numericInput = Number.parseFloat(amountInput);
  const safeNumeric = Number.isFinite(numericInput) ? numericInput : 0;

  const buyQuote = useMemo(
    () => calculateBuyQuote(safeNumeric, market.yesPrice, side, market.liquidity),
    [safeNumeric, market.yesPrice, side, market.liquidity],
  );

  const sellQuote = useMemo(
    () => calculateSellQuote(safeNumeric, market.yesPrice, side),
    [safeNumeric, market.yesPrice, side],
  );

  const yesPrice = getSidePrice(market.yesPrice, "YES");
  const noPrice = getSidePrice(market.yesPrice, "NO");

  const validationError = useMemo(() => {
    if (!walletConnected) return null;
    if (amountInput.trim() === "" || safeNumeric <= 0) return "请输入大于 0 的数量";
    if (mode === "BUY") {
      if (safeNumeric > usdtBalance) return `可用余额不足（当前 ${formatUsd(usdtBalance)}）`;
    } else {
      const held = currentPosition?.shares ?? 0;
      if (held <= 0) return `当前没有 ${side} 方向持仓可卖出`;
      if (safeNumeric > held + 0.001) {
        return `超出可卖份额（当前持有 ${held.toFixed(2)} 份）`;
      }
    }
    return null;
  }, [walletConnected, amountInput, safeNumeric, mode, usdtBalance, currentPosition, side]);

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

  const handleConfirmTrade = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      if (mode === "BUY") {
        const res = await executeBuy(market.id, side, safeNumeric);
        setLastTx({
          action: "BUY",
          side,
          txHash: res.txHash,
          summary: `已买入 ${res.shares.toFixed(2)} 份 ${side}（均价 ${formatCents(res.avgPrice)}）`,
        });
        toast.success(`下单成功！获得 ${res.shares.toFixed(2)} 份 ${side}`, {
          description: `模拟交易哈希 ${res.txHash}`,
        });
      } else {
        const res = await executeSell(market.id, side, safeNumeric);
        setLastTx({
          action: "SELL",
          side,
          txHash: res.txHash,
          summary: `已卖出 ${safeNumeric.toFixed(2)} 份 ${side}，到账 ${formatUsd(res.netProceeds)}`,
        });
        toast.success(`卖出成功！到账 ${formatUsd(res.netProceeds)}`, {
          description: `模拟交易哈希 ${res.txHash}`,
        });
        setAmountInput("");
      }
      setConfirmOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "交易提交失败");
    } finally {
      setSubmitting(false);
    }
  };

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
              {tab === "BUY" ? "买入" : "卖出"}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-muted-foreground">市价单 · BNB Chain</span>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>选择预测结果</span>
          {currentPosition && (
            <span className="tabular-num">
              持有 {side}: <strong className="text-foreground">{currentPosition.shares.toFixed(2)} 份</strong>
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
            className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-sm font-semibold transition-all ${
              side === "YES"
                ? "border-yes bg-yes text-yes-foreground shadow-xs"
                : "border-border bg-yes-soft/60 text-yes hover:bg-yes-soft"
            }`}
          >
            <span>Yes</span>
            <span className="tabular-num text-base font-bold">{formatCents(yesPrice)}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSideChange("NO");
              setLastTx(null);
            }}
            className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-sm font-semibold transition-all ${
              side === "NO"
                ? "border-no bg-no text-no-foreground shadow-xs"
                : "border-border bg-no-soft/60 text-no hover:bg-no-soft"
            }`}
          >
            <span>No</span>
            <span className="tabular-num text-base font-bold">{formatCents(noPrice)}</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <label htmlFor="trade-amount" className="font-medium text-muted-foreground">
            {mode === "BUY" ? "投入金额 (USDT)" : "卖出份额 (Shares)"}
          </label>
          <span className="tabular-num text-muted-foreground">
            {mode === "BUY"
              ? `可用: ${walletConnected ? formatUsd(usdtBalance) : "--"}`
              : `可卖: ${walletConnected ? (currentPosition?.shares ?? 0).toFixed(2) : "--"} 份`}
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
            placeholder={mode === "BUY" ? "输入 USDT 金额" : "输入卖出份额"}
            className="tabular-num h-11 pr-16 text-base font-semibold"
          />
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
            {mode === "BUY" ? "USDT" : "SHARES"}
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
                  +${amt}
                </button>
              ))}
              <button
                type="button"
                disabled={!walletConnected}
                onClick={() => setAmountInput(String(Math.floor(usdtBalance)))}
                className="rounded-md border border-border bg-secondary/70 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
              >
                Max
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
              <span className="text-muted-foreground">预估成交均价</span>
              <span className="tabular-num font-semibold text-foreground">
                {formatCents(buyQuote.avgPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">预估获得份额</span>
              <span className="tabular-num font-semibold text-foreground">
                {buyQuote.shares.toFixed(2)} 份
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">价格影响 / 手续费 (0.5%)</span>
              <span className="tabular-num text-muted-foreground">
                {buyQuote.priceImpactPct.toFixed(2)}% / {formatUsd(buyQuote.feeUsdt)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/80 pt-2">
              <span className="font-medium text-foreground">若 {side} 胜出可获得</span>
              <span className="tabular-num text-sm font-bold text-yes">
                {formatUsd(buyQuote.potentialPayout)} (+{buyQuote.roiPct.toFixed(0)}%)
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">当前卖出单价</span>
              <span className="tabular-num font-semibold text-foreground">
                {formatCents(sellQuote.unitPrice)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">手续费 (0.5%)</span>
              <span className="tabular-num text-muted-foreground">
                {formatUsd(sellQuote.feeUsdt)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border/80 pt-2">
              <span className="font-medium text-foreground">预计实际到账</span>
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
            连接模拟钱包以开始交易
          </Button>
        ) : (
          <Button
            disabled={!canSubmit}
            onClick={() => setConfirmOpen(true)}
            className={`h-11 w-full text-sm font-semibold ${
              side === "YES"
                ? "bg-yes text-yes-foreground hover:bg-yes/90"
                : "bg-no text-no-foreground hover:bg-no/90"
            }`}
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                正在链上确认...
              </span>
            ) : mode === "BUY" ? (
              `买入 ${side} · ${safeNumeric > 0 ? formatUsd(safeNumeric) : "$0.00"}`
            ) : (
              `卖出 ${side} · ${safeNumeric > 0 ? `${safeNumeric.toFixed(2)} 份` : "0 份"}`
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
                模拟 Tx: {lastTx.txHash} ·{" "}
                <Link to="/portfolio" className="font-medium text-foreground underline">
                  查看持仓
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
              确认{mode === "BUY" ? "买入" : "卖出"}订单
            </DialogTitle>
            <DialogDescription className="line-clamp-2">{market.title}</DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 rounded-lg border border-border bg-secondary/50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">方向</span>
              <span
                className={`font-semibold ${side === "YES" ? "text-yes" : "text-no"}`}
              >
                {mode === "BUY" ? "买入" : "卖出"} {side}
              </span>
            </div>
            {mode === "BUY" ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">支付金额</span>
                  <span className="tabular-num font-semibold">{formatUsd(buyQuote.amountUsdt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">预估份额 / 均价</span>
                  <span className="tabular-num font-semibold">
                    {buyQuote.shares.toFixed(2)} 份 @ {formatCents(buyQuote.avgPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">胜出潜在回报</span>
                  <span className="tabular-num font-bold text-yes">
                    {formatUsd(buyQuote.potentialPayout)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">卖出份额</span>
                  <span className="tabular-num font-semibold">{sellQuote.sharesToSell.toFixed(2)} 份</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">预计到账</span>
                  <span className="tabular-num font-bold text-foreground">
                    {formatUsd(sellQuote.netProceeds)}
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between border-t border-border pt-2 text-xs text-muted-foreground">
              <span>预估 BNB Chain Gas</span>
              <span className="tabular-num">&lt; 0.0001 BNB (~$0.03)</span>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmOpen(false)}
            >
              取消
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
                  链上签名中...
                </span>
              ) : (
                "确认并签名"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}