import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";
import LanguageSelect from "../components/controls/LanguageSelect";
import ThemeSelect from "../components/controls/ThemeSelect";
import { DEMO_SYMBOLS, formatUsd, quoteTicket } from "../lib/ticket";
import { STARTING_CASH } from "../lib/summary";

const REPO_URL = "https://github.com/rex-daworker/trading-app";

/** Each one fills the command box when clicked. */
const EXAMPLES = ["buy nvda 10", "buy asml 2", "sell tsla 5"];

/** The stack strip. Only things the repository actually contains. */
const STACK = [
  "React 19",
  "TypeScript",
  "Firebase",
  "Finnhub",
  "Vitest",
  "GitHub Actions",
  "Jenkins",
  "Docker",
  "Kubernetes",
];

/**
 * The order ticket. It calls the same parser and validator the command
 * palette uses, so a visitor is trying the real thing rather than a mock-up.
 */
function TicketDemo() {
  const { t } = useTranslation();
  const [command, setCommand] = useState("buy nvda 10");
  const ticket = useMemo(() => quoteTicket(command), [command]);

  return (
    <div className="grid gap-6 rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-3">
        <span className="text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
          {t("landing.ticket.eyebrow")}
        </span>
        <h2 className="text-xl leading-snug">{t("landing.ticket.title")}</h2>
        <p className="text-xs leading-relaxed text-[var(--tm-dim)]">
          {t("landing.ticket.body")}
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => setCommand(example)}
              className="min-h-9 rounded border border-[var(--tm-border)] px-2.5 text-xs hover:bg-[var(--tm-hover)]"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label htmlFor="ticket-command" className="text-xs text-[var(--tm-dim)]">
          {t("landing.ticket.commandLabel")}
        </label>
        <div className="flex items-center gap-2 rounded border border-[var(--tm-accent)] px-3">
          <span aria-hidden="true" className="text-[var(--tm-accent-text)]">
            &gt;
          </span>
          <input
            id="ticket-command"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className="min-h-11 w-full bg-transparent text-sm text-[var(--tm-text)] focus:outline-none"
          />
        </div>

        <div
          aria-live="polite"
          className="rounded border border-[var(--tm-border)] bg-[var(--tm-raised)] p-4 text-xs"
        >
          {ticket.kind === "ok" ? (
            <>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--tm-accent-text)]">
                  {t(
                    ticket.side === "buy"
                      ? "landing.ticket.buyHeadline"
                      : "landing.ticket.sellHeadline",
                    { qty: ticket.qty, symbol: ticket.symbol },
                  )}
                </span>
                <span className="text-[var(--tm-dim)]">{ticket.name}</span>
              </div>
              <Row label={t("landing.ticket.price")} value={formatUsd(ticket.price)} />
              <Row
                label={t(
                  ticket.side === "buy"
                    ? "landing.ticket.cost"
                    : "landing.ticket.proceeds",
                )}
                value={formatUsd(ticket.total)}
              />
              <Row
                label={t("landing.ticket.cashAfter")}
                value={formatUsd(ticket.cashAfter)}
                danger={!ticket.affordable}
              />
              <p className="mt-3 border-t border-[var(--tm-border)] pt-2 text-[11px] text-[var(--tm-dim)]">
                {ticket.affordable
                  ? t("landing.ticket.noteOk")
                  : t("landing.ticket.noteBroke")}
              </p>
            </>
          ) : (
            <>
              <div className="text-sm text-[var(--tm-accent-text)]">
                {ticket.kind === "unknownSymbol"
                  ? t("landing.ticket.unknownSymbol", { symbol: ticket.symbol })
                  : ticket.kind === "badQuantity"
                    ? t(ticket.error)
                    : t("landing.ticket.hintHeadline")}
              </div>
              <p className="mt-2 text-[11px] text-[var(--tm-dim)]">
                {t("landing.ticket.hintBody", {
                  symbols: DEMO_SYMBOLS.join(", "),
                })}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  danger,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-0.5">
      <span className="text-[var(--tm-dim)]">{label}</span>
      <span
        className={`tabular-nums ${danger ? "text-[var(--tm-down)]" : "text-[var(--tm-text)]"}`}
      >
        {value}
      </span>
    </div>
  );
}

function Landing() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  // Four beats, like a week of a position. The last one is inverted.
  const beats = ["open", "watch", "act", "learn"] as const;

  return (
    <div
      className={`terminal ${theme === "light" ? "is-light" : ""} min-h-screen bg-[var(--tm-bg)] font-mono text-sm text-[var(--tm-text)]`}
    >
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link to="/" className="font-bold tracking-widest text-[var(--tm-accent-text)]">
          TRADEFLOW
        </Link>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <a
            href="#how"
            className="hidden min-h-11 items-center px-2 text-xs uppercase tracking-wide text-[var(--tm-dim)] hover:text-[var(--tm-text)] sm:flex"
          >
            {t("landing.nav.how")}
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden min-h-11 items-center px-2 text-xs uppercase tracking-wide text-[var(--tm-dim)] hover:text-[var(--tm-text)] sm:flex"
          >
            {t("landing.nav.source")}
          </a>
          <LanguageSelect variant="terminal" ariaLabel={t("settings.language.label")} />
          <ThemeSelect variant="terminal" ariaLabel={t("settings.theme.label")} />
          <Link
            to="/login"
            className="flex min-h-11 items-center rounded border border-[var(--tm-border)] px-3 text-xs uppercase tracking-wide hover:bg-[var(--tm-hover)]"
          >
            {t("landing.nav.login")}
          </Link>
          <Link
            to="/signup"
            className="flex min-h-11 items-center rounded bg-[var(--tm-accent)] px-3 text-xs font-bold uppercase tracking-wide text-[var(--tm-bg)] hover:opacity-90"
          >
            {t("landing.nav.join")}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-8">
        <section className="py-10 sm:py-16">
          <span className="text-xs uppercase tracking-[0.2em] text-[var(--tm-accent-text)]">
            {t("landing.hero.eyebrow")}
          </span>
          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
            {t("landing.hero.headlineLead")}{" "}
            <span className="text-[var(--tm-accent-text)]">
              {t("landing.hero.headlineAccent")}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--tm-dim)]">
            {t("landing.hero.body", {
              cash: `$${STARTING_CASH.toLocaleString("en-US")}`,
            })}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="flex min-h-12 items-center rounded bg-[var(--tm-accent)] px-5 text-xs font-bold uppercase tracking-wider text-[var(--tm-bg)] hover:opacity-90"
            >
              {t("landing.hero.ctaPrimary")}
            </Link>
            <Link
              to="/login"
              className="flex min-h-12 items-center rounded border border-[var(--tm-border)] px-5 text-xs uppercase tracking-wider hover:bg-[var(--tm-hover)]"
            >
              {t("landing.hero.ctaSecondary")} →
            </Link>
          </div>

          {/* Only figures that are true of the repository. */}
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4 border-t border-[var(--tm-border)] pt-6">
            {(
              [
                { v: `$${STARTING_CASH.toLocaleString("en-US")}`, k: "cash" },
                { v: "3", k: "languages" },
                { v: "0", k: "realMoney" },
              ] as const
            ).map(({ v, k }) => (
              <div key={k}>
                <dt className="sr-only">{t(`landing.stats.${k}` as const)}</dt>
                <dd className="text-2xl tabular-nums">{v}</dd>
                <p className="text-[11px] uppercase tracking-wider text-[var(--tm-dim)]">
                  {t(`landing.stats.${k}` as const)}
                </p>
              </div>
            ))}
          </dl>
        </section>

        <section id="how" className="border-t border-[var(--tm-border)] py-10">
          <h2 className="text-xl font-bold">{t("landing.how.title")}</h2>
          <p className="mt-1 text-xs text-[var(--tm-dim)]">
            {t("landing.how.subtitle")}
          </p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {beats.map((beat, i) => {
              const last = i === beats.length - 1;
              return (
                <li
                  key={beat}
                  className={`rounded border p-4 ${
                    last
                      ? "border-[var(--tm-accent)] bg-[var(--tm-accent-soft)]"
                      : "border-[var(--tm-border)] bg-[var(--tm-surface)]"
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-[var(--tm-accent-text)]">
                    {t(`landing.how.${beat}.when` as const)}
                  </div>
                  <h3 className="mt-2 text-sm font-bold">
                    {t(`landing.how.${beat}.title` as const)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--tm-dim)]">
                    {t(`landing.how.${beat}.body` as const)}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="border-t border-[var(--tm-border)] py-10">
          <TicketDemo />
        </section>

        <section className="border-t border-[var(--tm-border)] py-10">
          <h2 className="text-xl font-bold">{t("landing.stack.title")}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--tm-dim)]">
            {t("landing.stack.body")}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {STACK.map((item) => (
              <li
                key={item}
                className="rounded border border-[var(--tm-border)] px-2.5 py-1 text-xs text-[var(--tm-dim)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-5 border-t border-[var(--tm-border)] py-10">
          <h2 className="text-2xl font-bold">{t("landing.closing.title")}</h2>
          <Link
            to="/signup"
            className="flex min-h-12 items-center rounded bg-[var(--tm-accent)] px-5 text-xs font-bold uppercase tracking-wider text-[var(--tm-bg)] hover:opacity-90"
          >
            {t("landing.hero.ctaPrimary")}
          </Link>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl border-t border-[var(--tm-border)] px-4 py-6 text-[11px] leading-relaxed text-[var(--tm-dim)] sm:px-8">
        {t("landing.disclaimer")}
      </footer>
    </div>
  );
}

export default Landing;
