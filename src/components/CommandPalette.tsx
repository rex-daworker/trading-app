import { useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Bell, Search, TrendingDown, TrendingUp } from "lucide-react";
import { usePalette } from "../context/PaletteContext";
import { useWatchlist } from "../context/WatchlistContext";
import { usePortfolio } from "../context/PortfolioContext";
import { useCurrency } from "../context/CurrencyContext";
import { useToast } from "../context/ToastContext";
import { useQuote } from "../hooks/useQuote";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useSymbolSearch } from "../hooks/useSymbolSearch";
import { matchSymbols, parseCommand } from "../lib/commands";
import type { SymbolCandidate } from "../lib/commands";
import { NAV_ITEMS } from "../lib/nav";

interface PaletteItem {
  id: string;
  group: "trade" | "alert" | "go";
  title: string;
  subtitle?: string;
  icon: ReactNode;
  onSelect: () => void;
}

interface Ticket {
  side: "buy" | "sell";
  symbol: string;
  name: string;
  qty: string;
}

function OrderTicket({
  ticket,
  onBack,
  onDone,
}: {
  ticket: Ticket;
  onBack: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const { format } = useCurrency();
  const { showToast } = useToast();
  const { cash, holdings, buy, sell } = usePortfolio();
  const { data: quote } = useQuote(ticket.symbol);
  const [qty, setQty] = useState(ticket.qty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const price = quote?.c ?? 0;
  const shares = Number(qty);
  const held = holdings.find((h) => h.symbol === ticket.symbol)?.shares ?? 0;
  const validQty = Number.isFinite(shares) && shares > 0;
  const cost = validQty ? shares * price : 0;
  const cashAfter = ticket.side === "buy" ? cash - cost : cash + cost;

  const confirm = async () => {
    setError("");
    if (!validQty) return setError(t("palette.ticket.errors.invalidQty"));
    if (price <= 0) return setError(t("palette.ticket.errors.noPrice"));
    if (ticket.side === "buy" && cost > cash) {
      return setError(t("palette.ticket.errors.insufficientCash"));
    }
    if (ticket.side === "sell" && shares > held) {
      return setError(t("palette.ticket.errors.notEnoughShares"));
    }
    setBusy(true);
    try {
      if (ticket.side === "buy") {
        await buy(ticket.symbol, shares, price);
        showToast(
          t("palette.ticket.boughtToast", { shares, symbol: ticket.symbol }),
          "success",
        );
      } else {
        await sell(ticket.symbol, shares, price);
        showToast(
          t("palette.ticket.soldToast", { shares, symbol: ticket.symbol }),
          "success",
        );
      }
      onDone();
    } catch {
      setError(t("palette.ticket.errors.tradeFailed"));
      showToast(t("palette.ticket.errors.tradeFailed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{t("palette.ticket.title")}</h3>
        <span className="rounded-full border border-[var(--tm-accent)]/50 bg-[var(--tm-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--tm-accent-text)]">
          {t("palette.ticket.paper")}
        </span>
      </div>
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-white/10 dark:bg-[var(--tm-hover)]">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {ticket.symbol} · {ticket.name}
        </div>
        <div className="text-2xl font-semibold tabular-nums">
          {price > 0 ? format(price) : "—"}
        </div>
      </div>
      <label className="flex items-center justify-between rounded-xl border border-gray-200 px-3 py-2 dark:border-white/10">
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {t("palette.ticket.quantity")}
        </span>
        <input
          type="number"
          min="0"
          autoFocus
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void confirm();
            }
            if (e.key === "Escape") {
              e.stopPropagation();
              onBack();
            }
          }}
          className="w-24 rounded-md border border-gray-300 bg-transparent px-2 py-1 text-right text-lg font-semibold dark:border-gray-600"
        />
      </label>
      <dl className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
        <div className="flex justify-between">
          <dt>{t("palette.ticket.estimate")}</dt>
          <dd className="font-medium tabular-nums">{format(cost)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{t("palette.ticket.cashAfter")}</dt>
          <dd className="font-medium tabular-nums">{format(cashAfter)}</dd>
        </div>
        {ticket.side === "sell" && (
          <div className="flex justify-between">
            <dt>{t("palette.ticket.held")}</dt>
            <dd className="font-medium tabular-nums">{held}</dd>
          </div>
        )}
      </dl>
      {error && (
        <p role="alert" className="text-sm text-rose-600 dark:text-[var(--tm-down)]">
          {error}
        </p>
      )}
      <div className="mt-auto flex gap-2">
        <button
          onClick={onBack}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-white/10"
        >
          {t("palette.ticket.back")}
        </button>
        <button
          onClick={() => void confirm()}
          disabled={busy}
          className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
        >
          {ticket.side === "buy"
            ? t("palette.ticket.confirmBuy")
            : t("palette.ticket.confirmSell")}
        </button>
      </div>
    </div>
  );
}

function PaletteDialog() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { initialQuery, closePalette } = usePalette();
  const { watchlist } = useWatchlist();
  const { holdings } = usePortfolio();

  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(0);
  const [ticket, setTicket] = useState<Ticket | null>(null);

  const parsed = parseCommand(query);
  const searchText =
    parsed.kind === "trade" || parsed.kind === "alert"
      ? parsed.symbolQuery
      : parsed.kind === "text"
        ? parsed.text
        : "";
  const debounced = useDebouncedValue(searchText, 350);
  const wantsRemote =
    (parsed.kind === "trade" && parsed.side === "buy") ||
    parsed.kind === "alert";
  const { data: remote } = useSymbolSearch(wantsRemote ? debounced : "");

  const watchCandidates: SymbolCandidate[] = watchlist.map((e) => ({
    symbol: e.symbol,
    name: e.name,
  }));
  const heldCandidates: SymbolCandidate[] = holdings.map((h) => ({
    symbol: h.symbol,
    name: watchlist.find((e) => e.symbol === h.symbol)?.name ?? h.symbol,
  }));
  const remoteCandidates: SymbolCandidate[] = (remote ?? [])
    .slice(0, 4)
    .map((r) => ({ symbol: r.symbol, name: r.description }));

  const openTicket = (
    side: "buy" | "sell",
    c: SymbolCandidate,
    qty: number | null,
  ) =>
    setTicket({
      side,
      symbol: c.symbol,
      name: c.name,
      qty: qty !== null ? String(qty) : "1",
    });

  const tradeItem = (
    side: "buy" | "sell",
    c: SymbolCandidate,
    qty: number | null,
  ): PaletteItem => ({
    id: `${side}-${c.symbol}`,
    group: "trade",
    title: `${side === "buy" ? t("palette.buy") : t("palette.sell")} ${c.symbol}`,
    subtitle: c.name,
    icon:
      side === "buy" ? <TrendingUp size={18} /> : <TrendingDown size={18} />,
    onSelect: () => openTicket(side, c, qty),
  });

  const items: PaletteItem[] = [];

  if (parsed.kind === "trade") {
    const pool =
      parsed.side === "sell"
        ? heldCandidates
        : [...watchCandidates, ...heldCandidates, ...remoteCandidates];
    matchSymbols(parsed.symbolQuery, pool, 5).forEach((c) =>
      items.push(tradeItem(parsed.side, c, parsed.qty)),
    );
  } else if (parsed.kind === "alert") {
    const pool = [...watchCandidates, ...remoteCandidates];
    const matches = matchSymbols(parsed.symbolQuery, pool, 4);
    matches.forEach((c) =>
      items.push({
        id: `alert-${c.symbol}`,
        group: "alert",
        title: `${t("palette.setAlert")} ${c.symbol}`,
        subtitle: c.name,
        icon: <Bell size={18} />,
        onSelect: () => {
          closePalette();
          navigate("/alerts");
        },
      }),
    );
  } else {
    const text = parsed.kind === "text" ? parsed.text.toLowerCase() : "";
    if (parsed.kind === "text") {
      const pool = [...watchCandidates, ...heldCandidates];
      matchSymbols(parsed.text, pool, 2).forEach((c) =>
        items.push(tradeItem("buy", c, null)),
      );
    }
    NAV_ITEMS.filter((n) => t(`nav.${n.key}`).toLowerCase().includes(text)).forEach(
      (n) =>
        items.push({
          id: `go-${n.key}`,
          group: "go",
          title: t(`nav.${n.key}`),
          subtitle: t("palette.goTo"),
          icon: <ArrowRight size={18} />,
          onSelect: () => {
            closePalette();
            navigate(n.to);
          },
        }),
    );
  }

  const active = items.length === 0 ? -1 : Math.min(selected, items.length - 1);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setSelected((active + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setSelected((active - 1 + items.length) % items.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      items[active].onSelect();
    }
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      if (ticket) setTicket(null);
      else closePalette();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[10vh] backdrop-blur-sm"
      onClick={closePalette}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("palette.title")}
        onKeyDown={onDialogKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl dark:border-white/15 dark:bg-[#161928] dark:text-gray-100"
      >
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-white/10">
          <Search size={20} className="text-gray-400" />
          <input
            autoFocus
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls="palette-list"
            aria-activedescendant={active >= 0 ? `palette-${items[active].id}` : undefined}
            aria-label={t("palette.placeholder")}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
              setTicket(null);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("palette.placeholder")}
            className="flex-1 bg-transparent text-lg outline-none placeholder:text-gray-400"
          />
          <kbd className="rounded-md border border-gray-300 px-2 py-0.5 text-xs text-gray-500 dark:border-white/20 dark:text-gray-400">
            esc
          </kbd>
        </div>

        <div className="flex flex-col md:min-h-[320px] md:flex-row">
          <ul
            id="palette-list"
            role="listbox"
            className="max-h-72 flex-1 overflow-auto p-2 md:max-h-none md:border-r md:border-gray-200 md:dark:border-white/10"
          >
            {items.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                {t("palette.noResults")}
              </li>
            )}
            {items.map((item, i) => (
              <li
                key={item.id}
                id={`palette-${item.id}`}
                role="option"
                aria-selected={i === active}
                onClick={item.onSelect}
                onMouseEnter={() => setSelected(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                  i === active
                    ? "bg-violet-100 dark:bg-violet-500/25"
                    : "hover:bg-gray-100 dark:hover:bg-[var(--tm-hover)]"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-white/10">
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                      {item.subtitle}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div className="md:w-80">
            {ticket ? (
              <OrderTicket
                ticket={ticket}
                onBack={() => setTicket(null)}
                onDone={closePalette}
              />
            ) : (
              <div className="p-5 text-sm text-gray-500 dark:text-gray-400">
                <p className="font-medium text-gray-700 dark:text-gray-200">
                  {t("palette.tryTitle")}
                </p>
                <ul className="mt-2 space-y-1">
                  <li>
                    <code>buy nvda 10</code>
                  </li>
                  <li>
                    <code>sell aapl 5</code>
                  </li>
                  <li>
                    <code>alert tsla</code>
                  </li>
                  <li>
                    <code>analytics</code>
                  </li>
                </ul>
                <p className="mt-4 text-xs">{t("palette.paperNote")}</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-gray-200 px-4 py-2 text-xs text-gray-500 dark:border-white/10 dark:text-gray-400">
          <span>{t("palette.hint.navigate")}</span>
          <span>{t("palette.hint.select")}</span>
          <span className="ml-auto">{t("palette.hint.confirmNote")}</span>
        </div>
      </div>
    </div>
  );
}

function CommandPalette() {
  const { isOpen } = usePalette();
  // Mounting fresh on each open resets the query, selection and ticket
  // without any state-syncing effects.
  return isOpen ? <PaletteDialog /> : null;
}

export default CommandPalette;
