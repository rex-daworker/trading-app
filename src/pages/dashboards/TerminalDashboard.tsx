import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import SearchBar from "../../components/SearchBar";
import CandlestickChart from "../../components/CandlestickChart";
import Change from "../../components/dash/Change";
import PositionsHeatmap from "../../components/dash/PositionsHeatmap";
import { useAlerts } from "../../context/AlertsContext";
import { useCurrency } from "../../context/CurrencyContext";
import { usePalette } from "../../context/PaletteContext";
import { usePreferences } from "../../context/PreferencesContext";
import { useWatchlist } from "../../context/WatchlistContext";
import { useCandles } from "../../hooks/useCandles";
import { usePortfolioSummary } from "../../hooks/usePortfolioSummary";
import { useTrades } from "../../hooks/useTrades";
import { useWatchlistQuotes } from "../../hooks/useWatchlistQuotes";
import { formatChange } from "../../lib/heat";
import { goalProgress } from "../../lib/summary";
import { hasCommandModifier, isTypingTarget, nextIndex } from "../../lib/keys";

type Tab = "positions" | "alerts" | "history";

function Cell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-r border-[var(--tm-border)] px-4 py-3 last:border-r-0">
      <div className="text-[11px] uppercase tracking-wider text-[var(--tm-dim)]">
        {label}
      </div>
      <div className="mt-0.5 text-xl font-bold tabular-nums">{children}</div>
    </div>
  );
}

function TerminalDashboard() {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { watchlist, addStock } = useWatchlist();
  const { openPalette } = usePalette();
  const { alerts } = useAlerts();
  const { goal } = usePreferences();
  const { trades } = useTrades();
  const { summary, updatedAt } = usePortfolioSummary();
  const rows = useWatchlistQuotes();

  const [picked, setPicked] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("positions");
  const selected = picked ?? rows[0]?.entry.symbol ?? "";
  const candles = useCandles(selected, selected !== "");
  const progress = goalProgress(summary.totalValue, goal);

  /*
   * j/k walk the watchlist and b/s trade the row you land on, so a whole
   * order can be placed without reaching for the mouse. The row element
   * is scrolled into view because the selection is otherwise invisible
   * once the list is longer than the panel.
   */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (hasCommandModifier(e) || isTypingTarget(e.target)) return;
      if (rows.length === 0) return;

      const key = e.key.toLowerCase();
      const delta = key === "j" ? 1 : key === "k" ? -1 : 0;

      if (delta !== 0) {
        e.preventDefault();
        const at = rows.findIndex((r) => r.entry.symbol === selected);
        const to = nextIndex(at, delta, rows.length);
        const symbol = rows[to]?.entry.symbol;
        if (symbol) {
          setPicked(symbol);
          document
            .getElementById(`row-${symbol}`)
            ?.scrollIntoView({ block: "nearest" });
        }
        return;
      }

      if ((key === "b" || key === "s") && selected) {
        e.preventDefault();
        openPalette(`${key === "b" ? "buy" : "sell"} ${selected} `);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rows, selected, openPalette]);

  const weightOf = (symbol: string) =>
    summary.rows.find((r) => r.symbol === symbol)?.weight ?? 0;

  return (
    <div className="space-y-4">
      {rows.length > 0 && (
        <div
          className="overflow-hidden rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] py-1.5 text-[var(--tm-text)]"
          aria-label={t("dashboard.terminal.tickerAria")}
        >
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-10" aria-hidden={copy === 1}>
                {rows.map(({ entry, quote }) => (
                  <span key={entry.symbol}>
                    {entry.symbol}{" "}
                    <b className="text-[var(--tm-text)]">
                      {quote && quote.c > 0 ? format(quote.c) : "—"}
                    </b>{" "}
                    {quote && quote.c > 0 && <Change dp={quote.dp} />}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 rounded border border-[var(--tm-border)] md:grid-cols-4">
        <Cell label={t("dashboard.summary.portfolio")}>
          {format(summary.totalValue)}
        </Cell>
        <Cell label={t("dashboard.summary.today")}>
          <Change dp={summary.dayPnlPct} className="text-xl font-bold" />
          <div className="text-xs font-normal text-[var(--tm-dim)]">
            {format(summary.dayPnl)}
          </div>
        </Cell>
        <Cell label={t("dashboard.summary.allTime")}>
          <Change dp={summary.totalReturnPct} className="text-xl font-bold" />
        </Cell>
        <Cell label={t("dashboard.summary.cash")}>{format(summary.cash)}</Cell>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="space-y-3 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
              {t("dashboard.terminal.watchlist")}
            </h2>
            <span className="text-xs text-[var(--tm-dim)]">
              <span className="text-[var(--tm-up)]">● {t("dashboard.terminal.src")}</span>
              {updatedAt > 0 &&
                ` · ${new Date(updatedAt).toLocaleTimeString()}`}
            </span>
          </div>
          <SearchBar
            onAdd={addStock}
            existingSymbols={watchlist.map((e) => e.symbol)}
          />
          <div className="overflow-x-auto rounded border border-[var(--tm-border)]">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-[var(--tm-border)] text-[11px] uppercase text-[var(--tm-dim)]">
                <tr>
                  <th className="px-3 py-2">{t("dashboard.terminal.symbol")}</th>
                  <th className="px-3 py-2 text-right">{t("dashboard.terminal.last")}</th>
                  <th className="px-3 py-2 text-right">{t("dashboard.terminal.change")}</th>
                  <th className="px-3 py-2 text-right">{t("dashboard.terminal.qty")}</th>
                  <th className="px-3 py-2 text-right">{t("dashboard.terminal.weight")}</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ entry, quote, shares }) => {
                  const w = weightOf(entry.symbol);
                  const isSel = entry.symbol === selected;
                  return (
                    <tr
                      key={entry.symbol}
                      id={`row-${entry.symbol}`}
                      aria-selected={isSel}
                      onClick={() => setPicked(entry.symbol)}
                      className={`cursor-pointer border-b border-[var(--tm-border)] ${
                        isSel ? "bg-[var(--tm-accent-soft)]" : "hover:bg-[var(--tm-hover)]"
                      }`}
                    >
                      <td className="px-3 py-2 font-bold text-[var(--tm-accent-text)]">
                        {entry.symbol}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {quote && quote.c > 0 ? format(quote.c) : "—"}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {quote && quote.c > 0 ? <Change dp={quote.dp} /> : "—"}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{shares}</td>
                      <td className="px-3 py-2 text-right">
                        <span className="inline-block h-3 w-28 bg-[var(--tm-raised)] align-middle">
                          <span
                            className="block h-3 bg-[var(--tm-accent)]"
                            style={{ width: `${Math.round(w * 100)}%` }}
                          />
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPalette(`buy ${entry.symbol} `);
                          }}
                          className="mr-1 rounded border border-[var(--tm-up)] px-2 py-0.5 text-[var(--tm-up)] hover:bg-[var(--tm-up)]/10"
                          aria-label={`${t("palette.buy")} ${entry.symbol}`}
                        >
                          B
                        </button>
                        {shares > 0 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openPalette(`sell ${entry.symbol} `);
                            }}
                            className="rounded border border-[var(--tm-down)] px-2 py-0.5 text-[var(--tm-down)] hover:bg-[var(--tm-down)]/10"
                            aria-label={`${t("palette.sell")} ${entry.symbol}`}
                          >
                            S
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h2 className="pt-2 text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
            {t("dashboard.terminal.chartTitle", { symbol: selected })}
          </h2>
          <div className="rounded border border-[var(--tm-border)] p-3">
            {candles.isPending ? (
              <div className="flex h-64 items-center justify-center text-xs text-[var(--tm-dim)]">
                {t("dashboard.watchlistItem.loadingCandles")}
              </div>
            ) : candles.isError ? (
              <div className="flex h-64 items-center justify-center text-center text-xs text-[var(--tm-down)]">
                {candles.error instanceof Error
                  ? candles.error.message
                  : t("dashboard.watchlistItem.candleError")}
              </div>
            ) : candles.data ? (
              <CandlestickChart data={candles.data} format={format} />
            ) : null}
          </div>
        </section>

        <aside className="space-y-4">
          <div>
            <h2 className="mb-2 text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
              {t("dashboard.summary.heatmap")}
            </h2>
            {summary.rows.length === 0 ? (
              <p className="rounded border border-[var(--tm-border)] p-4 text-xs text-[var(--tm-dim)]">
                {t("dashboard.summary.heatmapEmpty")}
              </p>
            ) : (
              <PositionsHeatmap
                className="h-52"
                tiles={summary.rows.map((r) => ({
                  symbol: r.symbol,
                  weight: r.weight,
                  dp: r.dayChangePct,
                }))}
              />
            )}
          </div>
          <div>
            <h2 className="mb-2 text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
              {t("dashboard.summary.goalTitle", { goal: format(goal) })}
            </h2>
            <div className="h-2.5 bg-[var(--tm-raised)]">
              <div
                className="h-2.5 bg-[var(--tm-accent)]"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="mt-1 text-xs text-[var(--tm-dim)]">
              {t("dashboard.summary.goalAria", {
                pct: Math.round(progress * 100),
              })}
            </div>
          </div>
        </aside>
      </div>

      <section className="rounded border border-[var(--tm-border)]">
        <div role="tablist" className="flex border-b border-[var(--tm-border)] bg-[var(--tm-surface)]">
          {(["positions", "alerts", "history"] as const).map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`px-4 py-2 text-xs uppercase tracking-wider ${
                tab === k
                  ? "border-b-2 border-[var(--tm-accent)] text-[var(--tm-accent-text)]"
                  : "text-[var(--tm-dim)] hover:text-[var(--tm-text)]"
              }`}
            >
              {t(`dashboard.terminal.tabs.${k}`)}
              {k === "alerts" && ` (${alerts.filter((a) => !a.triggered).length})`}
            </button>
          ))}
        </div>
        <div className="max-h-56 overflow-auto p-3">
          {tab === "positions" &&
            (summary.rows.length === 0 ? (
              <p className="text-xs text-[var(--tm-dim)]">
                {t("dashboard.summary.heatmapEmpty")}
              </p>
            ) : (
              <table className="w-full min-w-[520px] text-left text-xs">
                <tbody>
                  {summary.rows.map((r) => (
                    <tr key={r.symbol} className="border-b border-[var(--tm-border)]">
                      <td className="py-1.5 font-bold text-[var(--tm-accent-text)]">{r.symbol}</td>
                      <td className="py-1.5 text-right tabular-nums">{r.shares}</td>
                      <td className="py-1.5 text-right tabular-nums">{format(r.price)}</td>
                      <td className="py-1.5 text-right tabular-nums">{format(r.value)}</td>
                      <td className="py-1.5 text-right">{formatChange(r.dayChangePct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          {tab === "alerts" &&
            (alerts.length === 0 ? (
              <p className="text-xs text-[var(--tm-dim)]">{t("alerts.empty")}</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {alerts.map((a) => (
                  <li key={a.id}>
                    <b className="text-[var(--tm-accent-text)]">{a.symbol}</b> {a.direction}{" "}
                    {a.targetPrice} {a.triggered && `· ${t("alerts.triggered")}`}
                  </li>
                ))}
              </ul>
            ))}
          {tab === "history" &&
            (trades.length === 0 ? (
              <p className="text-xs text-[var(--tm-dim)]">{t("history.empty")}</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {trades.slice(0, 8).map((tr) => (
                  <li key={tr.id}>
                    <span className="text-[var(--tm-dim)]">
                      {new Date(tr.timestamp).toLocaleString()}
                    </span>{" "}
                    <b className={tr.type === "buy" ? "text-[var(--tm-up)]" : "text-[var(--tm-down)]"}>
                      {tr.type.toUpperCase()}
                    </b>{" "}
                    <b className="text-[var(--tm-accent-text)]">{tr.symbol}</b> {tr.shares} @{" "}
                    {format(tr.price)}
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </section>
    </div>
  );
}

export default TerminalDashboard;
