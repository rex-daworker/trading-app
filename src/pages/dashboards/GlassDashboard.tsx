import { useTranslation } from "react-i18next";
import WatchlistItem from "../../components/WatchlistItem";
import SearchBar from "../../components/SearchBar";
import GlassCard from "../../components/dash/GlassCard";
import Change from "../../components/dash/Change";
import GoalRing from "../../components/dash/GoalRing";
import LiveBadge from "../../components/dash/LiveBadge";
import PositionsHeatmap from "../../components/dash/PositionsHeatmap";
import SessionChart from "../../components/dash/SessionChart";
import { useAlerts } from "../../context/AlertsContext";
import { useConfirm } from "../../context/ConfirmContext";
import { useCurrency } from "../../context/CurrencyContext";
import { usePreferences } from "../../context/PreferencesContext";
import { useToast } from "../../context/ToastContext";
import { useWatchlist } from "../../context/WatchlistContext";
import { usePortfolioSummary } from "../../hooks/usePortfolioSummary";
import { useGreeting } from "../../hooks/useGreeting";
import { useSessionSeries } from "../../hooks/useSessionSeries";
import { formatChange } from "../../lib/heat";
import { goalProgress } from "../../lib/summary";

function Metric({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
      <div className="text-base font-semibold tabular-nums sm:text-lg">
        {children}
      </div>
    </div>
  );
}

function GlassDashboard() {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { watchlist, addStock, removeStock } = useWatchlist();
  const { confirm } = useConfirm();
  const { showToast } = useToast();
  const { alerts } = useAlerts();
  const { goal } = usePreferences();
  const { greeting, firstName } = useGreeting();
  const { summary, updatedAt } = usePortfolioSummary();
  const points = useSessionSeries(summary.totalValue, updatedAt);

  const progress = goalProgress(summary.totalValue, goal);
  const toGo = Math.max(0, goal - summary.totalValue);
  const armed = alerts.filter((a) => !a.triggered).length;
  const quoted = summary.rows.filter((r) => r.hasQuote);
  const best = quoted.length
    ? quoted.reduce((a, b) => (b.dayChangePct > a.dayChangePct ? b : a))
    : null;

  const recap: string[] = [];
  if (summary.rows.length === 0) {
    recap.push(t("dashboard.summary.recapNone"));
  } else {
    if (summary.dayPnl > 0.005) {
      recap.push(
        t("dashboard.summary.recapUp", { amount: format(summary.dayPnl) }),
      );
    } else if (summary.dayPnl < -0.005) {
      recap.push(
        t("dashboard.summary.recapDown", {
          amount: format(Math.abs(summary.dayPnl)),
        }),
      );
    } else {
      recap.push(t("dashboard.summary.recapFlat"));
    }
    if (best && best.dayChangePct !== 0) {
      recap.push(
        t("dashboard.summary.recapBest", {
          symbol: best.symbol,
          change: formatChange(best.dayChangePct),
        }),
      );
    }
  }
  if (armed > 0) {
    recap.push(t("dashboard.summary.recapAlerts", { count: armed }));
  }

  const handleRemove = async (symbol: string) => {
    const ok = await confirm({
      title: t("dashboard.removeStock.title"),
      message: t("dashboard.removeStock.message", { symbol }),
      confirmLabel: t("dashboard.removeStock.confirmLabel"),
      danger: true,
    });
    if (ok) {
      removeStock(symbol);
      showToast(t("dashboard.removeStock.toast", { symbol }), "info");
    }
  };

  return (
    <div className="space-y-5">
      <GlassCard className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5">
        <div>
          <h2 className="text-xs font-semibold tracking-widest text-gray-500 dark:text-gray-400">
            {t("dashboard.summary.portfolio").toUpperCase()} · {greeting},{" "}
            {firstName}
          </h2>
          <div className="mt-1 text-3xl font-semibold tabular-nums sm:text-4xl">
            {format(summary.totalValue)}
          </div>
        </div>
        <Metric label={t("dashboard.summary.today")}>
          <Change dp={summary.dayPnlPct} />{" "}
          <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
            {format(summary.dayPnl)}
          </span>
        </Metric>
        <Metric label={t("dashboard.summary.allTime")}>
          <Change dp={summary.totalReturnPct} />
        </Metric>
        <Metric label={t("dashboard.summary.cash")}>{format(summary.cash)}</Metric>
        <div className="ml-auto">
          <LiveBadge updatedAt={updatedAt} />
        </div>
      </GlassCard>

      <div className="grid gap-5 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <div className="text-xs font-semibold tracking-widest text-gray-500 dark:text-gray-400">
            {t("dashboard.summary.sessionChart").toUpperCase()}
          </div>
          <SessionChart points={points} format={format} />
        </GlassCard>
        <GlassCard className="flex flex-col gap-3 p-5">
          <div>
            <div className="text-xs font-semibold tracking-widest text-gray-500 dark:text-gray-400">
              {t("dashboard.summary.heatmap").toUpperCase()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {t("dashboard.summary.heatmapHint")}
            </div>
          </div>
          {summary.rows.length === 0 ? (
            <p className="flex flex-1 items-center justify-center py-10 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("dashboard.summary.heatmapEmpty")}
            </p>
          ) : (
            <PositionsHeatmap
              className="h-52 lg:h-auto lg:min-h-[190px] lg:flex-1"
              tiles={summary.rows.map((r) => ({
                symbol: r.symbol,
                weight: r.weight,
                dp: r.dayChangePct,
              }))}
            />
          )}
        </GlassCard>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <GlassCard className="flex items-center gap-4 p-5">
          <GoalRing
            progress={progress}
            label={t("dashboard.summary.goalAria", {
              pct: Math.round(progress * 100),
            })}
          />
          <div>
            <div className="font-semibold">
              {t("dashboard.summary.goalTitle", { goal: format(goal) })}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {toGo > 0
                ? t("dashboard.summary.goalToGo", { amount: format(toGo) })
                : t("dashboard.summary.goalReached")}
            </div>
          </div>
        </GlassCard>
        <GlassCard className="border-violet-400/40 bg-violet-50/80 p-5 dark:border-violet-400/30 dark:bg-violet-500/15 md:col-span-2">
          <div className="text-xs font-semibold tracking-widest text-violet-700 dark:text-violet-200">
            {t("dashboard.summary.recapTitle").toUpperCase()}
          </div>
          <p className="mt-2 text-base leading-relaxed">{recap.join(" ")}</p>
        </GlassCard>
      </div>

      <section>
        <h3 className="mb-3 text-lg font-semibold">{t("dashboard.title")}</h3>
        <SearchBar
          onAdd={addStock}
          existingSymbols={watchlist.map((e) => e.symbol)}
        />
        <div className="flex flex-wrap gap-4">
          {watchlist.map((entry) => (
            <WatchlistItem
              key={entry.symbol}
              entry={entry}
              onRemove={() => handleRemove(entry.symbol)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default GlassDashboard;
