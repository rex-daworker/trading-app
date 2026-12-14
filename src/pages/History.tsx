import { useMemo } from "react";
import { Command, Download } from "lucide-react";
import { useTrades } from "../hooks/useTrades";
import { useCurrency } from "../context/CurrencyContext";
import { usePalette } from "../context/PaletteContext";
import { useTranslation } from "react-i18next";
import {
  groupTradesByDay,
  summarizeTrades,
  tradeCsvRows,
} from "../lib/history";
import { csvFilename, downloadCsv, toCsv } from "../lib/csv";
import {
  EmptyState,
  PageHeading,
  Panel,
  Stat,
  StatBand,
  Table,
  Td,
  TerminalButton,
} from "../components/terminal/Panel";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, { timeStyle: "short" });
}

function formatDay(day: string) {
  return new Date(`${day}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function History() {
  const { trades, loading } = useTrades();
  const { format } = useCurrency();
  const { openPalette } = usePalette();
  const { t } = useTranslation();

  const summary = useMemo(() => summarizeTrades(trades), [trades]);
  const days = useMemo(() => groupTradesByDay(trades), [trades]);

  const exportCsv = () => {
    const header = [
      t("cols.date"), t("cols.time"), t("cols.symbol"), t("cols.side"),
      t("cols.shares"), t("cols.price"), t("cols.total"),
    ];
    downloadCsv(csvFilename("tradeflow-trades"), toCsv(header, tradeCsvRows(trades)));
  };

  if (loading) {
    return (
      <div>
        <PageHeading title={t("history.title")} />
        <p className="text-xs text-[var(--tm-dim)]">{t("history.loading")}</p>
      </div>
    );
  }

  if (trades.length === 0) {
    return (
      <div>
        <PageHeading
          title={t("history.title")}
          subtitle={t("history.subtitle")}
        />
        <EmptyState
          title={t("history.emptyTitle")}
          body={t("history.emptyBody")}
          action={
            <TerminalButton onClick={() => openPalette("buy ")}>
              <Command size={13} />
              {t("history.emptyCta")}
            </TerminalButton>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeading
        title={t("history.title")}
        subtitle={t("history.subtitle")}
      >
        <TerminalButton onClick={exportCsv} aria-label={t("export.csvAria")}>
          <Download size={13} />
          {t("export.csv")}
        </TerminalButton>
      </PageHeading>

      <StatBand>
        <Stat label={t("history.stats.trades")}>{summary.count}</Stat>
        <Stat label={t("history.stats.symbols")}>{summary.symbols}</Stat>
        <Stat label={t("history.stats.invested")}>
          {format(summary.invested)}
        </Stat>
        <Stat label={t("history.stats.realised")}>
          {format(summary.realised)}
        </Stat>
      </StatBand>

      <div className="space-y-4">
        {days.map(({ day, trades: dayTrades }) => (
          <Panel
            key={day}
            title={formatDay(day)}
            meta={t("history.tradeCount", { count: dayTrades.length })}
            flush
          >
            <Table
              columns={[
                t("history.columns.time"),
                t("history.columns.type"),
                t("history.columns.symbol"),
                t("history.columns.shares"),
                t("history.columns.price"),
                t("history.columns.total"),
              ]}
              numeric={[3, 4, 5]}
            >
              {dayTrades.map((trade) => {
                const buy = trade.type === "buy";
                return (
                  <tr key={trade.id} className="hover:bg-[var(--tm-hover)]">
                    <Td className="text-[var(--tm-dim)]">
                      {formatTime(trade.timestamp)}
                    </Td>
                    <Td>
                      {/* Arrow and word together: direction never rests on colour. */}
                      <span
                        className={
                          buy ? "text-[var(--tm-up)]" : "text-[var(--tm-down)]"
                        }
                      >
                        {buy ? "▲" : "▼"}{" "}
                        {buy ? t("history.buy") : t("history.sell")}
                      </span>
                    </Td>
                    <Td className="text-[var(--tm-accent-text)]">
                      {trade.symbol}
                    </Td>
                    <Td numeric>{trade.shares}</Td>
                    <Td numeric>{format(trade.price)}</Td>
                    <Td numeric>
                      {buy ? "−" : "+"}
                      {format(trade.total)}
                    </Td>
                  </tr>
                );
              })}
            </Table>
          </Panel>
        ))}
      </div>
    </div>
  );
}

export default History;
