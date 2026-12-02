import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, Droplets, Loader2, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import {
  getCategoryTranslationKey,
  MARKET_CATEGORIES,
  type CreatableCategory,
} from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import { formatPrice, formatUsd } from "@/lib/trading-math";

const CREATABLE_CATEGORIES = MARKET_CATEGORIES.filter(
  (c): c is CreatableCategory => c !== "all",
);

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Create Prediction Market — PolyBNB" },
      {
        name: "description",
        content: "Launch a binary Yes/No prediction market on BNB Chain with custom resolution criteria and end time.",
      },
      { property: "og:title", content: "Create Prediction Market — PolyBNB" },
      {
        property: "og:description",
        content: "Launch a binary Yes/No prediction market on BNB Chain with custom resolution criteria and end time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateMarketPage,
});

function CreateMarketPage() {
  const { createMarket, walletConnected, toggleWallet } = useMarketStore();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CreatableCategory>("bnb");
  const [endDate, setEndDate] = useState("2027-06-30");
  const [initialLiquidityInput, setInitialLiquidityInput] = useState("25000");
  const [initialYesPct, setInitialYesPct] = useState(50);
  const [resolutionSource, setResolutionSource] = useState("");
  const [rules, setRules] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!walletConnected) {
      setError(t("create.errWallet"));
      return;
    }
    if (title.trim().length < 6) {
      setError(t("create.errTitle"));
      return;
    }
    if (!endDate) {
      setError(t("create.errEndTime"));
      return;
    }
    let parsedLiquidity: number | undefined;
    if (initialLiquidityInput.trim() !== "") {
      const num = Number.parseFloat(initialLiquidityInput);
      if (!Number.isFinite(num) || num < 1000) {
        setError(t("create.errLiquidity"));
        return;
      }
      parsedLiquidity = num;
    }
    if (initialYesPct < 5 || initialYesPct > 95) {
      setError(t("create.errProb"));
      return;
    }
    if (rules.trim().length < 10) {
      setError(t("create.errCriteria"));
      return;
    }

    setSubmitting(true);
    try {
      const created = await createMarket({
        title,
        category,
        endDate,
        initialYesPct,
        resolutionSource,
        rules,
        ...(parsedLiquidity !== undefined ? { initialLiquidity: parsedLiquidity } : {}),
      });
      toast.success(t("create.toastSuccess"));
      void navigate({ to: "/market/$id", params: { id: created.id } });
    } catch {
      setError(t("create.errGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  const previewLiquidity = (() => {
    const n = Number.parseFloat(initialLiquidityInput);
    return Number.isFinite(n) && n >= 1000 ? n : 25000;
  })();
  const noPct = 100 - initialYesPct;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("create.back")}
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t("create.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("create.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-7"
        >
          <div className="space-y-2">
            <Label htmlFor="market-title">{t("create.questionLabel")}</Label>
            <Input
              id="market-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("create.questionPlaceholder")}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="market-category">{t("create.categoryLabel")}</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as CreatableCategory)}
              >
                <SelectTrigger id="market-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREATABLE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {t(getCategoryTranslationKey(cat))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="market-end-date">{t("create.endTimeLabel")}</Label>
              <Input
                id="market-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="tabular-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="market-liquidity">{t("create.liquidityLabel")}</Label>
              <Input
                id="market-liquidity"
                type="number"
                min="1000"
                step="100"
                value={initialLiquidityInput}
                onChange={(e) => setInitialLiquidityInput(e.target.value)}
                placeholder={t("create.liquidityPlaceholder")}
                className="tabular-num"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="market-source">{t("create.sourceLabel")}</Label>
              <Input
                id="market-source"
                value={resolutionSource}
                onChange={(e) => setResolutionSource(e.target.value)}
                placeholder={t("create.sourcePlaceholder")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="market-initial-prob">{t("create.initialProbLabel")}</Label>
              <span className="tabular-num text-sm font-semibold text-yes">
                Yes {initialYesPct}% / No {noPct}%
              </span>
            </div>
            <input
              id="market-initial-prob"
              type="range"
              min={5}
              max={95}
              value={initialYesPct}
              onChange={(e) => setInitialYesPct(Number(e.target.value))}
              className="w-full cursor-pointer accent-primary"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="market-rules">{t("create.criteriaLabel")}</Label>
            <Textarea
              id="market-rules"
              rows={4}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              placeholder={t("create.criteriaPlaceholder")}
            />
          </div>

          {error && <p className="text-sm font-medium text-no">{error}</p>}

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            {!walletConnected ? (
              <div className="flex w-full flex-col gap-3 rounded-xl border border-border bg-secondary/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("create.walletHint")}
                </p>
                <Button type="button" onClick={toggleWallet} className="shrink-0 gap-2">
                  <Wallet className="h-4 w-4" />
                  {t("create.connectFirst")}
                </Button>
              </div>
            ) : (
              <Button type="submit" disabled={submitting} className="gap-2">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("create.submitting")}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {t("create.submitBtn")}
                  </>
                )}
              </Button>
            )}
          </div>
        </form>

        <aside className="lg:col-span-5">
          <div className="space-y-3 lg:sticky lg:top-32">
            <div>
              <h2 className="text-sm font-semibold text-foreground">{t("create.previewTitle")}</h2>
              <p className="text-xs text-muted-foreground">{t("create.previewSubtitle")}</p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">
                    {t(getCategoryTranslationKey(category))}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-bnb-soft px-2 py-0.5 font-semibold text-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-yes" />
                    {t("status.active")}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <h3 className="line-clamp-3 text-[15px] leading-snug font-semibold text-foreground">
                    {title.trim() || t("create.previewDefaultTitle")}
                  </h3>
                  <div className="shrink-0 text-right">
                    <div className="tabular-num text-xl leading-none font-bold text-foreground">
                      {initialYesPct}%
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {t("card.yesProb")}
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-no-soft">
                  <div
                    className="h-full rounded-full bg-yes transition-all duration-300"
                    style={{ width: `${initialYesPct}%` }}
                  />
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <div className="flex items-center justify-between rounded-lg bg-yes-soft px-3 py-2 text-yes">
                    <span className="text-xs font-semibold">Yes</span>
                    <span className="tabular-num text-sm font-bold">
                      {formatPrice(initialYesPct / 100)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-no-soft px-3 py-2 text-no">
                    <span className="text-xs font-semibold">No</span>
                    <span className="tabular-num text-sm font-bold">
                      {formatPrice(noPct / 100)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
                <span className="tabular-num inline-flex items-center gap-1 font-medium text-foreground/80">
                  <Droplets className="h-3.5 w-3.5" />
                  {t("detail.liquidity", { amount: formatUsd(previewLiquidity, true) })}
                </span>
                <span className="tabular-num inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {endDate || "--"}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}