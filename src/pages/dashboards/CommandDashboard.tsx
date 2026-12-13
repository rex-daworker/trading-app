import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import SearchBar from "../../components/SearchBar";
import GlassCard from "../../components/dash/GlassCard";
import Change from "../../components/dash/Change";
import LiveBadge from "../../components/dash/LiveBadge";
import WatchlistRows from "../../components/dash/WatchlistRows";
import { useCurrency } from "../../context/CurrencyContext";
import { usePalette } from "../../context/PaletteContext";
import { useWatchlist } from "../../context/WatchlistContext";
import { useGreeting } from "../../hooks/useGreeting";
import { usePortfolioSummary } from "../../hooks/usePortfolioSummary";
import { useTrades } from "../../hooks/useTrades";
import { useWatchlistQuotes } from "../../hooks/useWatchlistQuotes";

function Stat({
  label,
  children,
  sub,
}: {
  label: string;
  children: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <GlassCard className="p-4">
      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{children}</div>
      {sub && (
        <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          {sub}
        </div>
      )}
    </GlassCard>
  );
}

function CommandDashboard() {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { openPalette } = usePalette();
  const { watchlist, addStock } = useWatchlist();
  const { greeting, firstName } = useGreeting();
  const { summary, updatedAt } = usePortfolioSummary();
  const { trades } = useTrades();
  const rows = useWatchlistQuotes();

  const first = watchlist[0]?.symbol ?? "AAPL";
  const chips = [`buy ${first} `, `sell ${first} `, `alert ${first}`];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            {greeting}, {firstName}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("dashboard.command.subtitle")}
          </p>
        </div>
        <LiveBadge updatedAt={updatedAt} />
      </div>

      <GlassCard className="p-3">
        <button
          onClick={() => openPalette()}
          className="flex w-full items-center gap-3 rounded-xl border border-gray-300 bg-white/70 px-4 py-3.5 text-left text-gray-500 hover:border-violet-400 dark:border-white/15 dark:bg-white/5 dark:text-gray-400"
        >
          <Search size={18} />
          <span className="flex-1">{t("palette.placeholder")}</span>
          <kbd className="hidden rounded border border-gray-300 px-1.5 py-0.5 text-xs sm:inline dark:border-white/20">
            {t("palette.shortcut")}
          </kbd>
        </button>
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c}
              onClick={() => openPalette(c)}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs hover:bg-gray-100 dark:border-white/15 dark:hover:bg-white/10"
            >
              {c.trim()}
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label={t("dashboard.summary.portfolio")}>
          {format(summary.totalValue)}
        </Stat>
        <Stat label={t("dashboard.summary.today")} sub={format(summary.dayPnl)}>
          <Change dp={summary.dayPnlPct} className="text-2xl" />
        </Stat>
        <Stat label={t("dashboard.summary.allTime")}>
          <Change dp={summary.totalReturnPct} className="text-2xl" />
        </Stat>
        <Stat label={t("dashboard.summary.cash")}>{format(summary.cash)}</Stat>
      </div>

      <GlassCard className="p-5">
        <h3 className="mb-3 text-lg font-semibold">{t("dashboard.title")}</h3>
        <SearchBar
          onAdd={addStock}
          existingSymbols={watchlist.map((e) => e.symbol)}
        />
        <WatchlistRows rows={rows} />
      </GlassCard>

      <GlassCard className="p-5">
        <h3 className="mb-2 text-lg font-semibold">
          {t("dashboard.command.recentTrades")}
        </h3>
        {trades.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("history.empty")}
          </p>
        ) : (
          <ul className="divide-y divide-gray-200 text-sm dark:divide-white/10">
            {trades.slice(0, 5).map((tr) => (
              <li key={tr.id} className="flex items-center justify-between py-2">
                <span>
                  <b
                    className={
                      tr.type === "buy"
                        ? "text-emerald-700 dark:text-teal-300"
                        : "text-rose-700 dark:text-rose-300"
                    }
                  >
                    {tr.type === "buy" ? t("history.buy") : t("history.sell")}
                  </b>{" "}
                  {tr.shares} {tr.symbol} @ {format(tr.price)}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(tr.timestamp).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}

export default CommandDashboard;
