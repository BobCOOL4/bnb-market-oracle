import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";
import type { Market } from "@/lib/market-data";
import {
  buildOrderBook,
  formatPrice,
  formatUsd,
  type OutcomeSide,
} from "@/lib/trading-math";

interface MarketChartAndBookProps {
  market: Market;
  side: OutcomeSide;
}

export function MarketChartAndBook({ market, side }: MarketChartAndBookProps) {
  const { t } = useI18n();
  const [range, setRange] = useState<"ALL" | "5" | "3">("ALL");

  const chartData = useMemo(() => {
    if (range === "5") return market.history.slice(-5);
    if (range === "3") return market.history.slice(-3);
    return market.history;
  }, [market.history, range]);

  const book = useMemo(
    () => buildOrderBook(market.yesPrice, side, market.liquidity),
    [market.yesPrice, side, market.liquidity],
  );

  const lineColor = side === "YES" ? "var(--yes)" : "var(--no)";
  const dataKey = side === "YES" ? "yes" : "no";

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <Tabs defaultValue="chart">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="chart">{t("chart.tabChart")}</TabsTrigger>
            <TabsTrigger value="orderbook">{t("chart.tabBook", { side })}</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-1">
            {(
              [
                { id: "3", label: t("chart.rangeRecent") },
                { id: "5", label: t("chart.range14d") },
                { id: "ALL", label: t("chart.rangeAll") },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  range === opt.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <TabsContent value="chart" className="mt-0">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="probFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={lineColor} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={lineColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `$${(value / 100).toFixed(2)} (${value}%)`,
                    t("chart.priceTooltip", { side }),
                  ]}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={dataKey}
                  stroke={lineColor}
                  strokeWidth={2.5}
                  fill="url(#probFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="orderbook" className="mt-0">
          <div className="space-y-1 text-xs">
            <div className="grid grid-cols-3 px-2 py-1 text-muted-foreground">
              <span>{t("book.priceCol", { side })}</span>
              <span className="text-right">{t("book.sharesCol")}</span>
              <span className="text-right">{t("book.totalCol")}</span>
            </div>

            <div className="space-y-1">
              {book.asks.map((level) => (
                <div
                  key={`ask-${level.price}`}
                  className="relative grid grid-cols-3 overflow-hidden rounded px-2 py-1.5"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 bg-no-soft"
                    style={{ width: `${level.depthPct}%` }}
                  />
                  <span className="tabular-num relative font-semibold text-no">
                    {formatPrice(level.price)}
                  </span>
                  <span className="tabular-num relative text-right text-foreground">
                    {level.shares.toLocaleString()}
                  </span>
                  <span className="tabular-num relative text-right text-muted-foreground">
                    {formatUsd(level.totalUsdt)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-md bg-secondary/70 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground">
                {t("book.midPrice")}{" "}
                <strong className="tabular-num text-foreground">
                  {formatPrice(book.midPrice)}
                </strong>
              </span>
              <span className="tabular-num text-muted-foreground">
                {t("book.spread", { cents: book.spreadCents })}
              </span>
            </div>

            <div className="space-y-1">
              {book.bids.map((level) => (
                <div
                  key={`bid-${level.price}`}
                  className="relative grid grid-cols-3 overflow-hidden rounded px-2 py-1.5"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 bg-yes-soft"
                    style={{ width: `${level.depthPct}%` }}
                  />
                  <span className="tabular-num relative font-semibold text-yes">
                    {formatPrice(level.price)}
                  </span>
                  <span className="tabular-num relative text-right text-foreground">
                    {level.shares.toLocaleString()}
                  </span>
                  <span className="tabular-num relative text-right text-muted-foreground">
                    {formatUsd(level.totalUsdt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}