import { useQuotes } from "../hooks/useQuotes";
import { useCompanyNews } from "../hooks/useCompanyNews";
import { useWatchlist } from "../context/WatchlistContext";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  EmptyState,
  PageHeading,
  Panel,
} from "../components/terminal/Panel";

interface Mover {
  symbol: string;
  dp: number;
}

function timeAgo(unixSeconds: number, t: TFunction) {
  const diff = Date.now() / 1000 - unixSeconds;
  const hours = Math.floor(diff / 3600);
  if (hours < 1) return t("news.timeAgo.justNow");
  if (hours < 24) return t("news.timeAgo.hoursAgo", { hours });
  return t("news.timeAgo.daysAgo", { days: Math.floor(hours / 24) });
}

function News() {
  const { watchlist } = useWatchlist();

  const symbols = watchlist.map((e) => e.symbol);
  const quotes = useQuotes(symbols);

  const movers: Mover[] = quotes
    .map((q, i) => (q.data ? { symbol: symbols[i], dp: q.data.dp } : null))
    .filter((x): x is Mover => x !== null)
    .sort((a, b) => Math.abs(b.dp) - Math.abs(a.dp))
    .slice(0, 3);

  const moverSymbols = movers.map((m) => m.symbol);
  const newsResults = useCompanyNews(moverSymbols);
  const { t } = useTranslation();
  return (
    <div>
      <PageHeading title={t("news.title")} subtitle={t("news.subtitle")} />

      {symbols.length === 0 && (
        <EmptyState
          title={t("news.emptyTitle")}
          body={t("news.emptyWatchlist")}
        />
      )}

      {symbols.length > 0 && movers.length === 0 && (
        <p className="text-xs text-[var(--tm-dim)]">
          {t("news.findingMovers")}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {movers.map((m, i) => {
          const result = newsResults[i];
          const articles = (result?.data ?? []).slice(0, 5);
          const up = m.dp >= 0;
          return (
            <Panel
              key={m.symbol}
              title={m.symbol}
              meta={
                <span
                  className={
                    up ? "text-[var(--tm-up)]" : "text-[var(--tm-down)]"
                  }
                >
                  {up ? "\u25b2" : "\u25bc"} {up ? "+" : ""}
                  {m.dp.toFixed(2)}%
                </span>
              }
            >
              {result?.isPending && (
                <p className="text-xs text-[var(--tm-dim)]">
                  {t("news.loadingNews")}
                </p>
              )}
              {result?.isError && (
                <p className="text-xs text-[var(--tm-down)]">
                  {t("news.loadError", { symbol: m.symbol })}
                </p>
              )}
              {result && !result.isPending && articles.length === 0 && (
                <p className="text-xs text-[var(--tm-dim)]">
                  {t("news.noRecentNews")}
                </p>
              )}

              <ul className="space-y-1.5">
                {articles.map((a) => (
                  <li key={a.id}>
                    <a
                      href={a.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded border border-[var(--tm-border)] p-2 hover:bg-[var(--tm-hover)]"
                    >
                      <span className="text-xs leading-snug text-[var(--tm-text)]">
                        {a.headline}
                      </span>
                      <div className="mt-1 text-[11px] text-[var(--tm-dim)]">
                        {a.source} \u00b7 {timeAgo(a.datetime, t)}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

export default News;
