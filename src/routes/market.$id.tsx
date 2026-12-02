import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Clock,
  Droplets,
  ExternalLink,
  FileText,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { MarketChartAndBook } from "@/components/MarketChartAndBook";
import { TradePanel } from "@/components/TradePanel";
import { Button } from "@/components/ui/button";
import { useMarketStore } from "@/lib/market-store";
import { formatCents, formatUsd, type OutcomeSide } from "@/lib/trading-math";

export const Route = createFileRoute("/market/$id")({
  head: () => ({
    meta: [
      { title: "市场详情与交易 — PolyBNB" },
      {
        name: "description",
        content: "查看预测市场结算规则、价格走势图、模拟订单簿并执行 Yes/No 实时交易。",
      },
      { property: "og:title", content: "市场详情与交易 — PolyBNB" },
      {
        property: "og:description",
        content: "查看预测市场结算规则、价格走势图、模拟订单簿并执行 Yes/No 实时交易。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketDetailPage,
});

function MarketDetailPage() {
  const { id } = Route.useParams();
  const { markets, activities } = useMarketStore();
  const [selectedSide, setSelectedSide] = useState<OutcomeSide>("YES");

  const market = useMemo(() => markets.find((m) => m.id === id), [markets, id]);
  const marketActivities = useMemo(
    () => activities.filter((a) => a.marketId === id),
    [activities, id],
  );

  if (!market) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="text-xl font-bold text-foreground">未找到该预测市场</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          该市场可能已被移除或链接地址有误。
        </p>
        <Link to="/" className="mt-5 inline-block">
          <Button variant="outline" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            返回市场首页
          </Button>
        </Link>
      </div>
    );
  }

  const yesPct = Math.round(market.yesPrice * 100);
  const positive = market.change24h >= 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回全部市场
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-md bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
                {market.category}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                截止日期 {market.endDate}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5" />
                流动性 {formatUsd(market.liquidity, true)}
              </span>
              <span className="tabular-num inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {market.traders.toLocaleString()} 位交易者
              </span>
            </div>

            <h1 className="mt-3 text-xl leading-snug font-bold text-foreground sm:text-2xl">
              {market.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4 border-t border-border/70 pt-4">
              <div>
                <span className="text-xs text-muted-foreground">当前 Yes 概率</span>
                <div className="flex items-baseline gap-2">
                  <span className="tabular-num text-3xl font-bold text-yes">{yesPct}%</span>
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
                <span className="text-xs text-muted-foreground">累计成交量</span>
                <div className="tabular-num text-xl font-bold text-foreground">
                  {formatUsd(market.volume, true)}
                </div>
              </div>
            </div>
          </section>

          <MarketChartAndBook market={market} side={selectedSide} />

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <FileText className="h-4 w-4 text-primary" />
              结算规则与数据源
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{market.rules}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3.5 py-2.5 text-xs">
              <span className="text-muted-foreground">
                官方裁定来源：<strong className="text-foreground">{market.resolutionSource}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                BNB Chain 乐观预言机
                <ExternalLink className="h-3 w-3" />
              </span>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Activity 交易记录</h2>
              <span className="tabular-num text-xs text-muted-foreground">
                共 {marketActivities.length} 笔
              </span>
            </div>

            {marketActivities.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                暂无交易记录，完成右侧首笔模拟下单后将实时显示在这里。
              </p>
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
                        {act.action === "BUY" ? "买入" : "卖出"} {act.side}
                      </span>
                      <span className="tabular-num text-xs font-medium text-foreground">
                        {act.trader}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="tabular-num font-semibold text-foreground">
                        {act.shares.toFixed(1)} 份 @ {formatCents(act.price)}
                      </span>
                      <span className="tabular-num font-medium text-muted-foreground">
                        {formatUsd(act.amountUsdt)}
                      </span>
                      <span className="text-muted-foreground">{act.timestamp}</span>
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