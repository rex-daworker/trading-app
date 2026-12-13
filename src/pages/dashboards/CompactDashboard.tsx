import { useTranslation } from "react-i18next";
import SearchBar from "../../components/SearchBar";
import GlassCard from "../../components/dash/GlassCard";
import Change from "../../components/dash/Change";
import SessionChart from "../../components/dash/SessionChart";
import WatchlistRows from "../../components/dash/WatchlistRows";
import { useCurrency } from "../../context/CurrencyContext";
import { usePreferences } from "../../context/PreferencesContext";
import { useWatchlist } from "../../context/WatchlistContext";
import { usePortfolioSummary } from "../../hooks/usePortfolioSummary";
import { useSessionSeries } from "../../hooks/useSessionSeries";
import { useWatchlistQuotes } from "../../hooks/useWatchlistQuotes";
import { goalProgress } from "../../lib/summary";

function CompactDashboard() {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { goal } = usePreferences();
  const { watchlist, addStock } = useWatchlist();
  const { summary, updatedAt } = usePortfolioSummary();
  const points = useSessionSeries(summary.totalValue, updatedAt);
  const rows = useWatchlistQuotes();
  const progress = goalProgress(summary.totalValue, goal);
  const pct = Math.round(progress * 100);

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {t("dashboard.summary.portfolio")}
        </div>
        <div className="text-3xl font-semibold tabular-nums">
          {format(summary.totalValue)}
        </div>
        <div className="text-sm">
          <Change dp={summary.dayPnlPct} />{" "}
          <span className="text-gray-500 dark:text-gray-400">
            {t("dashboard.summary.today")} · {format(summary.dayPnl)}
          </span>
        </div>
        <div className="mt-2">
          <SessionChart points={points} format={format} height={110} />
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">
            {t("dashboard.summary.goalTitle", { goal: format(goal) })}
          </span>
          <span className="tabular-nums text-gray-500 dark:text-gray-400">
            {pct}%
          </span>
        </div>
        <div
          className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-white/10"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("dashboard.summary.goalAria", { pct })}
        >
          <div
            className="h-2 rounded-full bg-gradient-to-r from-violet-600 to-teal-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <h3 className="mb-2 text-base font-semibold">{t("dashboard.title")}</h3>
        <SearchBar
          onAdd={addStock}
          existingSymbols={watchlist.map((e) => e.symbol)}
        />
        <WatchlistRows rows={rows} roomy />
      </GlassCard>
    </div>
  );
}

export default CompactDashboard;
