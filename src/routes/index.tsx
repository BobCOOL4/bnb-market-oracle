import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown, RotateCcw } from "lucide-react";
import { MarketCard } from "@/components/MarketCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMarketStore } from "@/lib/market-store";
import { formatUsd } from "@/lib/trading-math";

type SortKey = "volume" | "trending" | "ending" | "newest";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PolyBNB — BNB Chain 预测市场首页" },
      {
        name: "description",
        content: "浏览 BNB Chain 热门预测市场，按分类筛选与排序，实时查看 Yes/No 概率与交易量。",
      },
      { property: "og:title", content: "PolyBNB — BNB Chain 预测市场首页" },
      {
        property: "og:description",
        content: "浏览 BNB Chain 热门预测市场，按分类筛选与排序，实时查看 Yes/No 概率与交易量。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketsHomePage,
});

function MarketsHomePage() {
  const {
    markets,
    searchQuery,
    selectedCategory,
    setSearchQuery,
    setSelectedCategory,
  } = useMarketStore();

  const [sortBy, setSortBy] = useState<SortKey>("volume");

  const filteredMarkets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = markets.filter((m) => {
      const matchCategory =
        selectedCategory === "全部" || m.category === selectedCategory;
      const matchQuery =
        !query ||
        m.title.toLowerCase().includes(query) ||
        m.category.toLowerCase().includes(query) ||
        m.rules.toLowerCase().includes(query);
      return matchCategory && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "volume") return b.volume - a.volume;
      if (sortBy === "trending") return Math.abs(b.change24h) - Math.abs(a.change24h);
      if (sortBy === "ending") return a.endDate.localeCompare(b.endDate);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [markets, searchQuery, selectedCategory, sortBy]);

  const totalVolume = useMemo(
    () => markets.reduce((sum, m) => sum + m.volume, 0),
    [markets],
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            BNB Chain Prediction Markets
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {selectedCategory === "全部" ? "热门预测市场" : `${selectedCategory} 预测市场`}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            共 <span className="tabular-num font-semibold text-foreground">{markets.length}</span>{" "}
            个活跃市场 · 模拟总成交量{" "}
            <span className="tabular-num font-semibold text-foreground">
              {formatUsd(totalVolume, true)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowUpDown className="h-3.5 w-3.5" />
            排序
          </span>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
            <SelectTrigger className="h-9 w-40 bg-card text-sm" aria-label="市场排序方式">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="volume">成交量最高</SelectItem>
              <SelectItem value="trending">24h 波动最大</SelectItem>
              <SelectItem value="ending">即将截止</SelectItem>
              <SelectItem value="newest">最新发布</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {filteredMarkets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <p className="text-base font-semibold text-foreground">没有找到匹配的预测市场</p>
          <p className="mt-1 text-sm text-muted-foreground">
            尝试切换其他分类或清空搜索关键词。
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 gap-1.5"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("全部");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置筛选条件
          </Button>
        </div>
      ) : (
        <section
          aria-label="预测市场列表"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredMarkets.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </section>
      )}
    </div>
  );
}
