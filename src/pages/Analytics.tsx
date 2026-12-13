import { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import { useQuotes } from "../hooks/useQuotes";
import { useCurrency } from "../context/CurrencyContext";
import { useCountUp } from "../hooks/useCountUp";
import SellControl from "../components/SellControl";
import AllocationDonut from "../components/AllocationDonut";
import { useTranslation } from "react-i18next";
import {
  EmptyState,
  PageHeading,
  Panel,
  Stat,
  StatBand,
} from "../components/terminal/Panel";

function StatCard({
  label,
  value,
  format,
}: {
  label: string;
  value: number;
  format: (n: number) => string;
}) {
  const animated = useCountUp(value);
  return <Stat label={label}>{format(animated)}</Stat>;
}

type SortKey = "symbol" | "shares" | "avgCost" | "price" | "value" | "pl";

interface Row {
  symbol: string;
  shares: number;
  avgCost: number;
  price: number | undefined;
  value: number;
  pl: number;
  plPct: number;
}

function Analytics() {
  const { cash, holdings, loading } = usePortfolio();
  const { format } = useCurrency();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("value");
  const [sortAsc, setSortAsc] = useState(false);
  const { t } = useTranslation();

  const symbols = holdings.map((h) => h.symbol);
  const quotes = useQuotes(symbols);

  const priceBySymbol: Record<string, number | undefined> = {};
  quotes.forEach((q, i) => {
    priceBySymbol[symbols[i]] = q.data?.c;
  });

  if (loading) {
    return (
      <p className="text-xs text-[var(--tm-dim)]">{t("analytics.loading")}</p>
    );
  }

  const holdingsValue = holdings.reduce((sum, h) => {
    const price = priceBySymbol[h.symbol] ?? h.avgCost;
    return sum + h.shares * price;
  }, 0);
  const portfolioValue = cash + holdingsValue;

  const allocation = [
    ...holdings.map((h) => ({
      name: h.symbol,
      value: (priceBySymbol[h.symbol] ?? h.avgCost) * h.shares,
    })),
    { name: "Cash", value: cash },
  ];

  const rows: Row[] = holdings.map((h) => {
    const price = priceBySymbol[h.symbol];
    const value = (price ?? h.avgCost) * h.shares;
    const cost = h.avgCost * h.shares;
    const pl = value - cost;
    const plPct = cost > 0 ? (pl / cost) * 100 : 0;
    return {
      symbol: h.symbol,
      shares: h.shares,
      avgCost: h.avgCost,
      price,
      value,
      pl,
      plPct,
    };
  });

  const filtered = rows.filter((r) =>
    r.symbol.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const sorted = [...filtered].sort((a, b) => {
    let diff: number;
    if (sortKey === "symbol") {
      diff = a.symbol.localeCompare(b.symbol);
    } else if (sortKey === "price") {
      diff = (a.price ?? 0) - (b.price ?? 0);
    } else {
      diff = a[sortKey] - b[sortKey];
    }
    return sortAsc ? diff : -diff;
  });

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const columns: { key: SortKey; label: string }[] = [
    { key: "symbol", label: t("analytics.columns.symbol") },
    { key: "shares", label: t("analytics.columns.shares") },
    { key: "avgCost", label: t("analytics.columns.avgCost") },
    { key: "price", label: t("analytics.columns.price") },
    { key: "value", label: t("analytics.columns.value") },
    { key: "pl", label: t("analytics.columns.pl") },
  ];

  return (
    <div>
      <PageHeading
        title={t("analytics.title")}
        subtitle={t("analytics.subtitle")}
      />

      <StatBand>
        <StatCard
          label={t("analytics.stats.cash")}
          value={cash}
          format={format}
        />
        <StatCard
          label={t("analytics.stats.holdingsValue")}
          value={holdingsValue}
          format={format}
        />
        <StatCard
          label={t("analytics.stats.portfolioValue")}
          value={portfolioValue}
          format={format}
        />
      </StatBand>

      {holdings.length === 0 ? (
        <EmptyState
          title={t("analytics.emptyTitle")}
          body={t("analytics.empty")}
        />
      ) : (
        <>
          <Panel title={t("analytics.allocation")}>
            <AllocationDonut data={allocation} format={format} />
          </Panel>

          <div className="mt-4 flex items-center gap-2">
            <div className="relative w-full max-w-xs">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tm-dim)]"
              />
              <input
                type="text"
                placeholder={t("analytics.filterPlaceholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] py-1.5 pl-9 pr-3 text-xs text-[var(--tm-text)]"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded border border-[var(--tm-border)] bg-[var(--tm-surface)]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--tm-border)] uppercase tracking-wider text-[var(--tm-dim)]">
                  {columns.map((col) => (
                    <th key={col.key} className="px-3 py-1.5 font-normal">
                      <button
                        onClick={() => toggleSort(col.key)}
                        className="flex items-center gap-1 hover:text-[var(--tm-text)]"
                      >
                        {col.label}
                        <ArrowUpDown
                          size={12}
                          className={
                            sortKey === col.key
                              ? "text-[var(--tm-accent)]"
                              : "opacity-40"
                          }
                        />
                      </button>
                    </th>
                  ))}
                  <th className="px-3 py-1.5 font-normal">
                    {t("analytics.columns.sell")}
                  </th>
                </tr>
              </thead>
              <tbody className="tm-rows">
                {sorted.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-6 text-center text-[var(--tm-dim)]"
                    >
                      {t("analytics.noMatch", { search })}
                    </td>
                  </tr>
                ) : (
                  sorted.map((r) => {
                    const up = r.pl >= 0;
                    return (
                      <tr
                        key={r.symbol}
                        className="hover:bg-[var(--tm-hover)]"
                      >
                        <td className="px-3 py-1.5 text-[var(--tm-accent-text)]">
                          {r.symbol}
                        </td>
                        <td className="px-3 py-1.5 text-right tabular-nums">
                          {r.shares}
                        </td>
                        <td className="px-3 py-1.5 text-right tabular-nums">
                          {format(r.avgCost)}
                        </td>
                        <td className="px-3 py-1.5 text-right tabular-nums">
                          {r.price === undefined ? "—" : format(r.price)}
                        </td>
                        <td className="px-3 py-1.5 text-right tabular-nums">
                          {format(r.value)}
                        </td>
                        <td
                          className={`px-3 py-1.5 text-right tabular-nums ${up ? "text-[var(--tm-up)]" : "text-[var(--tm-down)]"}`}
                        >
                          {up ? "\u25b2" : "\u25bc"} {format(r.pl)} (
                          {r.plPct >= 0 ? "+" : ""}
                          {r.plPct.toFixed(2)}%)
                        </td>
                        <td className="px-3 py-1.5">
                          <SellControl
                            symbol={r.symbol}
                            maxShares={r.shares}
                            price={r.price}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
