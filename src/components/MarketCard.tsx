import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, TrendingDown, TrendingUp, Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  getCategoryTranslationKey,
  getMarketTitle,
  type Market,
} from "@/lib/market-data";
import { formatPrice, formatUsd } from "@/lib/trading-math";

interface MarketCardProps {
  market: Market;
}

export function MarketCard({ market }: MarketCardProps) {
  const { locale, t } = useI18n();
  const yesPct = Math.round(market.yesPrice * 100);
  const noPct = 100 - yesPct;
  const positiveChange = market.change24h >= 0;
  const isResolved = market.status === "resolved";
  const displayTitle = getMarketTitle(market, locale);

  return (
    <Link
      to="/market/$id"
      params={{ id: market.id }}
      className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md active:translate-y-0 active:scale-[0.995]"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">
              {t(getCategoryTranslationKey(market.category))}
            </span>
            {isResolved && (
              <span className="inline-flex items-center gap-1 rounded-md bg-yes-soft px-2 py-0.5 font-semibold text-yes">
                <CheckCircle2 className="h-3 w-3" />
                {t("status.resolved")}
              </span>
            )}
          </div>
          <span
            className={`tabular-num inline-flex items-center gap-0.5 font-medium ${
              positiveChange ? "text-yes" : "text-no"
            }`}
          >
            {positiveChange ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {positiveChange ? "+" : ""}
            {market.change24h.toFixed(1)}%
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary">
            {displayTitle}
          </h3>
          <div className="shrink-0 text-right">
            <div className="tabular-num text-2xl leading-none font-bold tracking-tight text-foreground">
              {yesPct}%
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">{t("card.yesProb")}</div>
          </div>
        </div>

        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-no-soft">
          <div
            className="h-full rounded-full bg-yes transition-all duration-300"
            style={{ width: `${yesPct}%` }}
          />
        </div>

        {isResolved && market.resolvedOutcome ? (
          <div className="mt-3.5 flex items-center justify-between rounded-lg border border-yes/30 bg-yes-soft/70 px-3 py-2 text-xs font-semibold text-yes">
            <span>{t("status.resolvedOutcome", { outcome: market.resolvedOutcome })}</span>
            <span className="tabular-num">$1.00</span>
          </div>
        ) : (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <div className="flex items-center justify-between rounded-lg border border-yes/20 bg-yes-soft px-3 py-2.5 text-yes transition-colors group-hover:border-yes/35">
              <span className="text-xs font-semibold">Yes</span>
              <span className="tabular-num text-[15px] font-bold">{formatPrice(market.yesPrice)}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-no/20 bg-no-soft px-3 py-2.5 text-no transition-colors group-hover:border-no/35">
              <span className="text-xs font-semibold">No</span>
              <span className="tabular-num text-[15px] font-bold">
                {formatPrice(noPct / 100)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="tabular-num font-medium text-foreground/80">
            {t("card.volume", { volume: formatUsd(market.volume, true) })}
          </span>
          <span className="tabular-num inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {market.traders.toLocaleString()}
          </span>
        </div>
        <span className="tabular-num inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {market.endDate}
        </span>
      </div>
    </Link>
  );
}