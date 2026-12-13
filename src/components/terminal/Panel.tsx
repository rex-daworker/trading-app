import type { ReactNode } from "react";

/**
 * The building blocks every terminal page is made of.
 *
 * They exist so the tabs share one grammar: the same heading, the same panel
 * chrome, the same table. Before this, each page invented its own and the app
 * only looked like a terminal on the dashboard.
 *
 * All colour comes from the --tm-* tokens, so each piece works in both the
 * dark and the light terminal without a single `dark:` variant.
 */

interface PanelProps {
  /** Shown in the panel's title strip, upper-cased. */
  title?: string;
  /** Small text on the right of the title strip, e.g. a count or a source. */
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Removes the inner padding, for panels that hold a full-bleed table. */
  flush?: boolean;
}

export function Panel({
  title,
  meta,
  children,
  className = "",
  flush = false,
}: PanelProps) {
  return (
    <section
      className={`rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-[var(--tm-border)] px-3 py-1.5">
          <h2 className="text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
            {title}
          </h2>
          {meta && (
            <span className="text-xs text-[var(--tm-dim)]">{meta}</span>
          )}
        </div>
      )}
      <div className={flush ? "" : "p-3"}>{children}</div>
    </section>
  );
}

interface PageHeadingProps {
  title: string;
  subtitle?: string;
  /** Actions or status shown opposite the title. */
  children?: ReactNode;
}

/** The first thing on every tab, so they all start the same way. */
export function PageHeading({ title, subtitle, children }: PageHeadingProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-lg font-bold uppercase tracking-widest text-[var(--tm-accent-text)]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-xs text-[var(--tm-dim)]">{subtitle}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

interface StatProps {
  label: string;
  children: ReactNode;
  /** Tints the value green or red; direction is always also in the text. */
  tone?: "up" | "down";
}

/** One figure in the band of numbers at the top of a page. */
export function Stat({ label, children, tone }: StatProps) {
  const colour =
    tone === "up"
      ? "text-[var(--tm-up)]"
      : tone === "down"
        ? "text-[var(--tm-down)]"
        : "text-[var(--tm-text)]";
  return (
    <div className="border-r border-[var(--tm-border)] px-4 py-2 last:border-r-0">
      <div className="text-[11px] uppercase tracking-wider text-[var(--tm-dim)]">
        {label}
      </div>
      <div className={`mt-0.5 text-lg tabular-nums ${colour}`}>{children}</div>
    </div>
  );
}

/** A row of Stats sharing one bordered strip. */
export function StatBand({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap rounded border border-[var(--tm-border)] bg-[var(--tm-surface)]">
      {children}
    </div>
  );
}

interface TableProps {
  /** Column headings, in order. */
  columns: string[];
  /** Right-aligns the columns at these indexes, for numbers. */
  numeric?: number[];
  children: ReactNode;
}

/** The one table used across every tab. */
export function Table({ columns, numeric = [], children }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--tm-border)] text-[var(--tm-dim)]">
            {columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={`px-3 py-1.5 font-normal uppercase tracking-wider ${
                  numeric.includes(i) ? "text-right" : ""
                }`}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tm-rows">{children}</tbody>
      </table>
    </div>
  );
}

/** A cell, right-aligned when it holds a number. */
export function Td({
  children,
  numeric = false,
  className = "",
}: {
  children: ReactNode;
  numeric?: boolean;
  className?: string;
}) {
  return (
    <td
      className={`px-3 py-1.5 ${numeric ? "text-right tabular-nums" : ""} ${className}`}
    >
      {children}
    </td>
  );
}

/** Shown where a page has nothing yet, instead of a bare sentence. */
export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded border border-dashed border-[var(--tm-border)] px-6 py-10 text-center">
      <p className="text-sm uppercase tracking-widest text-[var(--tm-accent-text)]">
        {title}
      </p>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[var(--tm-dim)]">
        {body}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** The accent button used for the one main action on a page. */
export function TerminalButton({
  children,
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-9 items-center gap-2 rounded border border-[var(--tm-accent)] px-3 text-xs uppercase tracking-wider text-[var(--tm-accent-text)] hover:bg-[var(--tm-accent-soft)] disabled:opacity-50"
    >
      {children}
    </button>
  );
}
