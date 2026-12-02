import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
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
import { MARKET_CATEGORIES, type CreatableCategory } from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";

const CREATABLE_CATEGORIES = MARKET_CATEGORIES.filter(
  (c): c is CreatableCategory => c !== "全部",
);

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "创建预测市场 — PolyBNB" },
      {
        name: "description",
        content: "在 BNB Chain 预测市场上发起新的二元事件预测市场，设置截止日期与结算规则。",
      },
      { property: "og:title", content: "创建预测市场 — PolyBNB" },
      {
        property: "og:description",
        content: "在 BNB Chain 预测市场上发起新的二元事件预测市场，设置截止日期与结算规则。",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreateMarketPage,
});

function CreateMarketPage() {
  const { createMarket, walletConnected, toggleWallet } = useMarketStore();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CreatableCategory>("BNB生态");
  const [endDate, setEndDate] = useState("2027-06-30");
  const [initialYesPct, setInitialYesPct] = useState(50);
  const [resolutionSource, setResolutionSource] = useState("");
  const [rules, setRules] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!walletConnected) {
      setError("请先连接模拟钱包后再创建市场");
      return;
    }
    if (title.trim().length < 6) {
      setError("市场标题至少需要 6 个字符");
      return;
    }
    if (!endDate) {
      setError("请选择截止日期");
      return;
    }
    if (initialYesPct < 5 || initialYesPct > 95) {
      setError("初始 Yes 概率需在 5% - 95% 之间");
      return;
    }
    if (resolutionSource.trim().length < 3 || rules.trim().length < 10) {
      setError("请填写清晰的数据源与结算规则（至少 10 个字符）");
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
      });
      toast.success("新预测市场已创建并上线！");
      void navigate({ to: "/market/$id", params: { id: created.id } });
    } catch {
      setError("创建失败，请重试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回市场列表
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          创建预测市场
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          填写问题、截止日期与裁定规则，创建后将立即展示在 PolyBNB 首页（本地模拟）。
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-xs"
      >
        <div className="space-y-2">
          <Label htmlFor="market-title">预测问题（Yes / No 二元命题）</Label>
          <Input
            id="market-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：BNB Chain 日活地址会在 2027 Q2 突破 300 万吗？"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="market-category">所属分类</Label>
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
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="market-end-date">结算截止日期</Label>
            <Input
              id="market-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="tabular-num"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="market-initial-prob">初始 Yes 概率</Label>
            <span className="tabular-num text-sm font-semibold text-yes">
              Yes {initialYesPct}% / No {100 - initialYesPct}%
            </span>
          </div>
          <input
            id="market-initial-prob"
            type="range"
            min={5}
            max={95}
            value={initialYesPct}
            onChange={(e) => setInitialYesPct(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="market-source">官方裁定数据源</Label>
          <Input
            id="market-source"
            value={resolutionSource}
            onChange={(e) => setResolutionSource(e.target.value)}
            placeholder="例如：BscScan 官方链上统计 / Binance Spot K 线"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="market-rules">详细结算规则</Label>
          <Textarea
            id="market-rules"
            rows={4}
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="明确说明触发 YES 与 NO 的客观判定条件、时间基准（UTC）与边界情况..."
          />
        </div>

        {error && <p className="text-sm font-medium text-no">{error}</p>}

        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
          {!walletConnected ? (
            <Button type="button" onClick={toggleWallet}>
              先连接模拟钱包
            </Button>
          ) : (
            <Button type="submit" disabled={submitting} className="gap-2">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  正在部署模拟市场...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  发布预测市场
                </>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}