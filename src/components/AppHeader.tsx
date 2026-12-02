import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Briefcase,
  Globe,
  Moon,
  Plus,
  Search,
  Sun,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import {
  getCategoryTranslationKey,
  MARKET_CATEGORIES,
  type MarketCategory,
} from "@/lib/market-data";
import { useMarketStore } from "@/lib/market-store";
import { formatUsd } from "@/lib/trading-math";

export function AppHeader() {
  const {
    walletConnected,
    walletAddress,
    usdtBalance,
    positions,
    theme,
    lastBalancePulse,
    searchQuery,
    selectedCategory,
    setSearchQuery,
    setSelectedCategory,
    toggleWallet,
    toggleTheme,
  } = useMarketStore();

  const { locale, toggleLocale, t } = useI18n();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleCategoryClick = (cat: MarketCategory) => {
    setSelectedCategory(cat);
    if (pathname !== "/") {
      void navigate({ to: "/" });
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (pathname !== "/" && value.trim().length > 0) {
      void navigate({ to: "/" });
    }
  };

  const handleWalletToggle = () => {
    toggleWallet();
    if (walletConnected) {
      toast.info(t("toast.walletDisconnected"));
    } else {
      toast.success(t("toast.walletConnected", { address: walletAddress }));
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto max-w-7xl space-y-2.5 px-4 py-3 sm:px-6 md:space-y-0">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <div className="flex min-w-0 items-center gap-3 md:gap-4">
            <Link to="/" className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-90">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
                <path d="M12 2 6.8 7.2l2.1 2.1L12 6.2l3.1 3.1 2.1-2.1L12 2zm-5.2 7.9L4.7 12l2.1 2.1L8.9 12l-2.1-2.1zm10.4 0L15.1 12l2.1 2.1L19.3 12l-2.1-2.1zM12 9.9 9.9 12 12 14.1 14.1 12 12 9.9zm-3.1 4.8-2.1 2.1L12 22l5.2-5.2-2.1-2.1-3.1 3.1-3.1-3.1z" />
              </svg>
            </span>
              <div className="min-w-0 leading-none">
                <span className="font-display truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
                  PolyBNB
                </span>
                <span className="ml-1.5 hidden rounded bg-bnb-soft px-1.5 py-0.5 text-[10px] font-semibold text-foreground sm:inline-block">
                  {t("brand.chain")}
                </span>
              </div>
            </Link>

            <div className="relative hidden w-64 md:block lg:w-88">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t("nav.searchPlaceholder")}
                aria-label={t("nav.searchAria")}
                className="h-9 bg-secondary/70 pl-9 pr-8 text-sm hover:border-border/90"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t("nav.clearSearch")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link to="/portfolio" className="hidden sm:inline-flex">
              <Button
                variant={pathname === "/portfolio" ? "secondary" : "ghost"}
                size="sm"
                aria-label={t("nav.portfolio")}
                className="h-9 gap-1.5 px-2.5 text-sm font-medium sm:px-3"
              >
                <Briefcase className="h-4 w-4" />
                <span className="hidden sm:inline">{t("nav.portfolio")}</span>
                {walletConnected && positions.length > 0 && (
                  <span className="tabular-num rounded-full bg-primary/20 px-1.5 py-0.5 text-[11px] font-bold text-foreground">
                    {positions.length}
                  </span>
                )}
              </Button>
            </Link>

            <Link to="/create" className="hidden sm:inline-flex">
              <Button
                variant={pathname === "/create" ? "default" : "outline"}
                size="sm"
                aria-label={t("nav.createMarket")}
                className="h-9 gap-1.5 px-2.5 text-sm font-medium sm:px-3"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">{t("nav.createMarket")}</span>
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={toggleLocale}
              aria-label={t("nav.langSwitchAria")}
              className="h-9 gap-0.5 px-1.5 text-xs font-semibold hover:border-primary/50 sm:gap-1 sm:px-2.5"
            >
              <Globe className="hidden h-3.5 w-3.5 text-muted-foreground sm:inline" />
              <span
                className={`rounded px-1 py-0.5 transition-colors ${
                  locale === "en"
                    ? "bg-primary/20 text-foreground font-bold"
                    : "text-muted-foreground"
                }`}
              >
                EN
              </span>
              <span className="text-border">/</span>
              <span
                className={`rounded px-1 py-0.5 transition-colors ${
                  locale === "zh"
                    ? "bg-primary/20 text-foreground font-bold"
                    : "text-muted-foreground"
                }`}
              >
                中文
              </span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t("nav.toggleLight") : t("nav.toggleDark")}
              className="h-9 w-8 sm:w-9"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Button
              onClick={handleWalletToggle}
              variant={walletConnected ? "secondary" : "default"}
              size="sm"
              className="h-9 gap-1 px-2 font-medium sm:gap-2 sm:px-3"
            >
              <Wallet className="h-4 w-4 shrink-0" />
              {walletConnected ? (
                <span className="flex items-center gap-1 sm:gap-2">
                  <span className="hidden h-2 w-2 shrink-0 rounded-full bg-yes sm:inline-block" />
                  <span
                    key={lastBalancePulse}
                    className={`tabular-num rounded px-0.5 text-xs font-bold text-foreground sm:px-1 ${
                      lastBalancePulse > 0 ? "animate-value-flash" : ""
                    }`}
                  >
                    {formatUsd(usdtBalance)}
                  </span>
                  <span className="tabular-num hidden text-xs text-muted-foreground sm:inline">
                    {walletAddress}
                  </span>
                </span>
              ) : (
                <span className="text-xs sm:text-sm">{t("nav.connectWallet")}</span>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t("nav.searchPlaceholderMobile")}
              aria-label={t("nav.searchAria")}
              className="h-9 bg-secondary/70 pl-9 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("nav.clearSearch")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <Link to="/portfolio" className="shrink-0 sm:hidden">
            <Button
              variant={pathname === "/portfolio" ? "secondary" : "outline"}
              size="sm"
              aria-label={t("nav.portfolio")}
              className="h-9 gap-1 px-2.5"
            >
              <Briefcase className="h-4 w-4" />
              {walletConnected && positions.length > 0 && (
                <span className="tabular-num rounded-full bg-primary/20 px-1.5 py-0.5 text-[11px] font-bold text-foreground">
                  {positions.length}
                </span>
              )}
            </Button>
          </Link>
          <Link to="/create" className="shrink-0 sm:hidden">
            <Button
              variant={pathname === "/create" ? "default" : "outline"}
              size="icon"
              aria-label={t("nav.createMarket")}
              className="h-9 w-9"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <nav
        aria-label={t("nav.categoriesAria")}
        className="border-t border-border/70 bg-card"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6">
          {MARKET_CATEGORIES.map((category) => {
            const active = pathname === "/" && selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                aria-pressed={active}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] ${
                  active
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {t(getCategoryTranslationKey(category))}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}