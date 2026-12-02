import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown, RotateCcw, SearchX } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { MarketCard } from "@/components/MarketCard";
import { HomeMarketsSkeleton } from "@/components/PageSkeletons";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { getCategoryTranslationKey } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import { formatUsd } from "@/lib/trading-math";

type SortKey = "volume" | "trending" | "ending" | "newest";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PolyBNB — BNB Chain Prediction Markets" },
      {
        name: "description",
        content: "Explore trending BNB Chain prediction markets. Filter by category, sort by volume, and trade Yes/No outcomes.",
      },
      { property: "og:title", content: "PolyBNB — BNB Chain Prediction Markets" },
      {
        property: "og:description",
        content: "Explore trending BNB Chain prediction markets. Filter by category, sort by volume, and trade Yes/No outcomes.",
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
    hydrated,
    searchQuery,
    selectedCategory,
    setSearchQuery,
    setSelectedCategory,
  } = useMarketStore();

  const { t } = useI18n();
  const [sortBy, setSortBy] = useState<SortKey>("volume");

  const filteredMarkets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = markets.filter((m) => {
      const matchCategory =
        selectedCategory === "all" || m.category === selectedCategory;
      const matchQuery =
        !query ||
        m.title.toLowerCase().includes(query) ||
        (m.titleZh?.toLowerCase().includes(query) ?? false) ||
        m.category.toLowerCase().includes(query) ||
        m.rules.toLowerCase().includes(query) ||
        (m.rulesZh?.toLowerCase().includes(query) ?? false);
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

  const categoryLabel = t(getCategoryTranslationKey(selectedCategory));

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {t("home.eyebrow")}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {selectedCategory === "all"
              ? t("home.titleAll")
              : t("home.titleCategory", { category: categoryLabel })}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t("home.statsSummary", {
              count: markets.length,
              volume: formatUsd(totalVolume, true),
            })}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowUpDown className="h-3.5 w-3.5" />
            {t("home.sortLabel")}
          </span>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
            <SelectTrigger
              className="h-9 w-44 cursor-pointer rounded-lg bg-card text-sm transition-colors hover:border-primary/50"
              aria-label={t("home.sortAria")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="volume">{t("home.sortVolume")}</SelectItem>
              <SelectItem value="trending">{t("home.sortTrending")}</SelectItem>
              <SelectItem value="ending">{t("home.sortEnding")}</SelectItem>
              <SelectItem value="newest">{t("home.sortNewest")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {!hydrated ? (
        <HomeMarketsSkeleton />
      ) : filteredMarkets.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("home.emptyTitle")}
          description={t("home.emptyDesc")}
          action={
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("home.resetFilters")}
            </Button>
          }
        />
      ) : (
        <section
          aria-label={t("home.listAria")}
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
