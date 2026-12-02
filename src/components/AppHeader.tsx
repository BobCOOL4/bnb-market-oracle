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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
                <path d="M12 2 6.8 7.2l2.1 2.1L12 6.2l3.1 3.1 2.1-2.1L12 2zm-5.2 7.9L4.7 12l2.1 2.1L8.9 12l-2.1-2.1zm10.4 0L15.1 12l2.1 2.1L19.3 12l-2.1-2.1zM12 9.9 9.9 12 12 14.1 14.1 12 12 9.9zm-3.1 4.8-2.1 2.1L12 22l5.2-5.2-2.1-2.1-3.1 3.1-3.1-3.1z" />
              </svg>
            </span>
            <div className="leading-none">
              <span className="font-display text-lg font-bold tracking-tight text-foreground">
                PolyBNB
              </span>
              <span className="ml-1.5 hidden rounded bg-bnb-soft px-1.5 py-0.5 text-[10px] font-semibold text-foreground sm:inline-block">
                {t("brand.chain")}
              </span>
            </div>
          </Link>

          <div className="relative hidden w-72 md:block lg:w-88">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t("nav.searchPlaceholder")}
              aria-label={t("nav.searchAria")}
              className="h-9 bg-secondary/70 pl-9 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("nav.clearSearch")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link to="/portfolio">
            <Button
              variant={pathname === "/portfolio" ? "secondary" : "ghost"}
              size="sm"
              className="gap-1.5 text-sm font-medium"
            >
              <Briefcase className="h-4 w-4" />
              <span className="hidden sm:inline">{t("nav.portfolio")}</span>
              {walletConnected && positions.length > 0 && (
                <span className="tabular-num rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-foreground">
                  {positions.length}
                </span>
              )}
            </Button>
          </Link>

          <Link to="/create">
            <Button
              variant={pathname === "/create" ? "default" : "outline"}
              size="sm"
              className="gap-1.5 text-sm font-medium"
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
            className="h-9 gap-1.5 px-2.5 text-xs font-semibold"
          >
            <Globe className="h-3.5 w-3.5 text-muted-foreground" />
            <span className={locale === "en" ? "text-foreground" : "text-muted-foreground"}>EN</span>
            <span className="text-border">/</span>
            <span className={locale === "zh" ? "text-foreground" : "text-muted-foreground"}>中文</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("nav.toggleLight") : t("nav.toggleDark")}
            className="h-9 w-9"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            onClick={handleWalletToggle}
            variant={walletConnected ? "secondary" : "default"}
            size="sm"
            className="gap-2 font-medium"
          >
            <Wallet className="h-4 w-4" />
            {walletConnected ? (
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-yes" />
                <span className="tabular-num hidden text-xs sm:inline">
                  {formatUsd(usdtBalance)}
                </span>
                <span className="tabular-num text-xs text-muted-foreground">{walletAddress}</span>
              </span>
            ) : (
              <span>{t("nav.connectWallet")}</span>
            )}
          </Button>
        </div>

        <div className="relative w-full md:hidden">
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
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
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
                className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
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