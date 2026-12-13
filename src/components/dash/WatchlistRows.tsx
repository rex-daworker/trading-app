import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePalette } from "../../context/PaletteContext";
import { useCurrency } from "../../context/CurrencyContext";
import type { WatchRow } from "../../hooks/useWatchlistQuotes";
import Change from "./Change";
import Sparkline from "./Sparkline";
import Skeleton from "../Skeleton";

interface WatchlistRowsProps {
  rows: WatchRow[];
  /** Larger tap targets for the compact layout. */
  roomy?: boolean;
  /** Recent closes per symbol; when given, each row shows a trend line. */
  sparklines?: Record<string, number[]>;
  /** When given, each row gets a remove button. */
  onRemove?: (symbol: string) => void;
}

/** Plain watchlist rows with Buy/Sell buttons that open the command palette. */
function WatchlistRows({
  rows,
  roomy = false,
  sparklines,
  onRemove,
}: WatchlistRowsProps) {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { openPalette } = usePalette();
  const pad = roomy ? "py-3.5" : "py-2.5";
  const btn = roomy ? "px-3.5 py-2" : "px-2.5 py-1";

  return (
    <ul className="divide-y divide-gray-200 dark:divide-white/10">
      {rows.map(({ entry, quote, pending, shares }) => (
        <li key={entry.symbol} className={`flex items-center gap-3 ${pad}`}>
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{entry.symbol}</div>
            <div className="truncate text-xs text-gray-500 dark:text-gray-400">
              {entry.name}
              {shares > 0 && ` · ${t("dashboard.summary.sharesHeld", { count: shares })}`}
            </div>
          </div>
          {sparklines?.[entry.symbol] && (
            <Sparkline
              values={sparklines[entry.symbol]}
              trend={quote?.dp ?? 0}
            />
          )}
          {pending ? (
            <Skeleton className="h-8 w-24" />
          ) : quote && quote.c > 0 ? (
            <div className="text-right">
              <div className="font-semibold tabular-nums">{format(quote.c)}</div>
              <Change dp={quote.dp} className="text-xs" />
            </div>
          ) : (
            <span className="text-xs text-rose-600 dark:text-rose-300">
              {t("dashboard.watchlistItem.loadError", { symbol: entry.symbol })}
            </span>
          )}
          <div className="flex gap-1.5">
            <button
              onClick={() => openPalette(`buy ${entry.symbol} `)}
              className={`rounded-lg bg-violet-600 text-sm font-medium text-white hover:bg-violet-700 ${btn}`}
            >
              {t("palette.buy")}
            </button>
            {shares > 0 && (
              <button
                onClick={() => openPalette(`sell ${entry.symbol} `)}
                className={`rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10 ${btn}`}
              >
                {t("palette.sell")}
              </button>
            )}
            {onRemove && (
              <button
                onClick={() => onRemove(entry.symbol)}
                aria-label={t("dashboard.watchlistItem.remove", {
                  symbol: entry.symbol,
                })}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-gray-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default WatchlistRows;
