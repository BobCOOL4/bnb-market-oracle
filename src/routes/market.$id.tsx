import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  ExternalLink,
  FileText,
  SearchX,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { MarketChartAndBook } from "@/components/MarketChartAndBook";
import { MarketDetailSkeleton } from "@/components/PageSkeletons";
import { TradePanel } from "@/components/TradePanel";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import {
  getCategoryTranslationKey,
  getMarketRules,
  getMarketSource,
  getMarketTitle,
} from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import { formatPrice, formatUsd, type OutcomeSide } from "@/lib/trading-math";

export const Route = createFileRoute("/market/$id")({
  head: () => ({
    meta: [
      { title: "Market Detail & Trade — PolyBNB" },
      {
        name: "description",
        content: "View prediction market resolution criteria, price chart, order book, and trade Yes/No shares.",
      },
      { property: "og:title", content: "Market Detail & Trade — PolyBNB" },
      {
        property: "og:description",
        content: "View prediction market resolution criteria, price chart, order book, and trade Yes/No shares.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketDetailPage,
});

function MarketDetailPage() {
  const { id } = Route.useParams();
  const { markets, activities, hydrated } = useMarketStore();
  const { locale, t } = useI18n();
  const [selectedSide, setSelectedSide] = useState<OutcomeSide>("YES");
  const [criteriaOpen, setCriteriaOpen] = useState(true);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const market = useMemo(() => markets.find((m) => m.id === id), [markets, id]);
  const marketActivities = useMemo(
    () => activities.filter((a) => a.marketId === id),
    [activities, id],
  );

  const countdownText = useMemo(() => {
    if (!market || nowMs === null) return "--";
    if (market.status === "resolved") return t("detail.countdownEnded");
    const target = Date.parse(`${market.endDate}T23:59:59Z`);
    if (!Number.isFinite(target) || target <= nowMs) return t("detail.countdownEnded");
    const diffMin = Math.floor((target - nowMs) / 60_000);
    const days = Math.floor(diffMin / (60 * 24));
    const hours = Math.floor((diffMin % (60 * 24)) / 60);
    const minutes = diffMin % 60;
    return t("detail.countdownFormat", { days, hours, minutes });
  }, [market, nowMs, t]);

  if (!market) {
    return (
      <div className="mx-auto max-w-lg">
        <EmptyState
          icon={SearchX}
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundDesc")}
          action={
            <Link to="/">
              <Button variant="outline" className="gap-1.5">
                <ArrowLeft className="h-4 w-4" />
                {t("detail.backHome")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const yesPct = Math.round(market.yesPrice * 100);
  const positive = market.change24h >= 0;
  const isResolved = market.status === "resolved";
  const displayTitle = getMarketTitle(market, locale);
  const displayRules = getMarketRules(market, locale);
  const displaySource = getMarketSource(market, locale);

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("detail.backAll")}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-md bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
                {t(getCategoryTranslationKey(market.category))}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                  isResolved
                    ? "bg-yes-soft text-yes"
                    : "bg-bnb-soft text-foreground"
                }`}
              >
                {isResolved ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-yes" />
                )}
                {isResolved
                  ? t("status.resolvedOutcome", { outcome: market.resolvedOutcome ?? "YES" })
                  : t("status.active")}
              </span>
              <span className="tabular-num inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2.5 py-1 font-medium text-foreground">
                <Timer className="h-3.5 w-3.5 text-muted-foreground" />
                {t("detail.countdownLabel")}: {countdownText}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {t("detail.endDate", { date: market.endDate })}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5" />
                {t("detail.liquidity", { amount: formatUsd(market.liquidity, true) })}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {t("detail.traders", { count: market.traders.toLocaleString() })}
              </span>
            </div>

            <h1 className="mt-3 text-xl leading-snug font-bold text-foreground sm:text-2xl">
              {displayTitle}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4 border-t border-border/70 pt-4">
              <div>
                <span className="text-xs text-muted-foreground">{t("detail.currentYesProb")}</span>
                <div className="flex items-baseline gap-2">
                  <span className="tabular-num text-3xl font-bold tracking-tight text-yes sm:text-4xl">
                    {yesPct}%
                  </span>
                  <span
                    className={`tabular-num inline-flex items-center gap-0.5 text-xs font-semibold ${
                      positive ? "text-yes" : "text-no"
                    }`}
                  >
                    {positive ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" />
                    )}
                    {positive ? "+" : ""}
                    {market.change24h.toFixed(1)}% (24h)
                  </span>
                </div>
              </div>
              <div className="border-l border-border pl-4">
                <span className="text-xs text-muted-foreground">{t("detail.totalVolume")}</span>
                <div className="tabular-num text-xl font-bold text-foreground">
                  {formatUsd(market.volume, true)}
                </div>
              </div>
            </div>
          </section>

          <MarketChartAndBook market={market} side={selectedSide} />

          <section className="rounded-xl border border-border bg-card">
            <button
              type="button"
              aria-expanded={criteriaOpen}
              onClick={() => setCriteriaOpen((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-5 py-4 text-left transition-colors hover:bg-accent/40"
            >
              <span className="flex items-center gap-2 text-base font-semibold text-foreground">
                <FileText className="h-4 w-4 text-primary" />
                {t("detail.resolutionCriteria")}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                  criteriaOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {criteriaOpen && (
              <div className="border-t border-border/70 px-5 pb-5 pt-3.5">
                <p className="text-sm leading-relaxed text-muted-foreground">{displayRules}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3.5 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {t("detail.resolutionSource")}{" "}
                    <strong className="text-foreground">{displaySource}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                    {t("detail.oracleBadge")}
                    <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">{t("detail.activityTitle")}</h2>
              <span className="tabular-num text-xs text-muted-foreground">
                {t("detail.activityCount", { count: marketActivities.length })}
              </span>
            </div>

            {marketActivities.length === 0 ? (
              <EmptyState
                icon={Activity}
                title={t("detail.activityEmptyTitle")}
                description={t("detail.activityEmpty")}
                compact
                className="border-0 bg-transparent"
              />
            ) : (
              <div className="divide-y divide-border/70">
                {marketActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          act.side === "YES"
                            ? "bg-yes-soft text-yes"
                            : "bg-no-soft text-no"
                        }`}
                      >
                        {act.action === "BUY"
                          ? t("detail.actionBuy")
                          : act.action === "SELL"
                            ? t("detail.actionSell")
                            : t("detail.actionClaim")}{" "}
                        {act.side}
                      </span>
                      <span className="tabular-num text-xs font-medium text-foreground">
                        {act.trader}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="tabular-num font-semibold text-foreground">
                        {act.shares.toFixed(1)} {t("detail.sharesUnit")} @ {formatPrice(act.price)}
                      </span>
                      <span className="tabular-num font-medium text-muted-foreground">
                        {formatUsd(act.amountUsdt)}
                      </span>
                      <span className="text-muted-foreground">
                        {act.minutesAgo <= 0
                          ? t("detail.justNow")
                          : t("detail.minutesAgo", { n: act.minutesAgo })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <TradePanel
              market={market}
              side={selectedSide}
              onSideChange={setSelectedSide}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}