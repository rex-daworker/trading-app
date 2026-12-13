import { Command } from "lucide-react";
import { useAlerts } from "../context/AlertsContext";
import { useCurrency } from "../context/CurrencyContext";
import { usePalette } from "../context/PaletteContext";
import { useTranslation } from "react-i18next";
import {
  EmptyState,
  PageHeading,
  Panel,
  Table,
  Td,
  TerminalButton,
} from "../components/terminal/Panel";

function Alerts() {
  const { alerts, removeAlert } = useAlerts();
  const { format } = useCurrency();
  const { openPalette } = usePalette();
  const { t } = useTranslation();

  // Triggered alerts have already fired, so the ones still armed come first.
  const waiting = alerts.filter((a) => !a.triggered);
  const triggered = alerts.filter((a) => a.triggered);

  const groups = (
    [
      { key: "waiting", list: waiting },
      { key: "triggered", list: triggered },
    ] as const
  ).filter((g) => g.list.length > 0);

  return (
    <div>
      <PageHeading title={t("alerts.title")} subtitle={t("alerts.subtitle")}>
        <TerminalButton onClick={() => openPalette("alert ")}>
          <Command size={13} />
          {t("alerts.newAlert")}
        </TerminalButton>
      </PageHeading>

      {alerts.length === 0 ? (
        <EmptyState
          title={t("alerts.emptyTitle")}
          body={t("alerts.emptyBody")}
          action={
            <TerminalButton onClick={() => openPalette("alert ")}>
              <Command size={13} />
              {t("alerts.emptyCta")}
            </TerminalButton>
          }
        />
      ) : (
        <div className="max-w-3xl space-y-4">
          {groups.map((group) => (
            <Panel
              key={group.key}
              title={
                group.key === "waiting"
                  ? t("alerts.groups.waitingTitle")
                  : t("alerts.groups.triggeredTitle")
              }
              meta={group.list.length}
              flush
            >
              <Table
                columns={[
                  t("alerts.columns.symbol"),
                  t("alerts.columns.condition"),
                  t("alerts.columns.target"),
                  "",
                ]}
                numeric={[2]}
              >
                {group.list.map((a) => {
                  const above = a.direction === "above";
                  return (
                    <tr key={a.id} className="hover:bg-[var(--tm-hover)]">
                      <Td className="text-[var(--tm-accent-text)]">
                        {a.symbol}
                      </Td>
                      <Td>
                        <span
                          className={
                            above
                              ? "text-[var(--tm-up)]"
                              : "text-[var(--tm-down)]"
                          }
                        >
                          {above ? "▲" : "▼"}{" "}
                          {above
                            ? t("alerts.conditionAbove")
                            : t("alerts.conditionBelow")}
                        </span>
                      </Td>
                      <Td numeric>{format(a.targetPrice)}</Td>
                      <Td className="text-right">
                        <button
                          onClick={() => removeAlert(a.id)}
                          className="rounded px-2 py-1 uppercase tracking-wider text-[var(--tm-down)] hover:bg-[var(--tm-hover)]"
                        >
                          {t("alerts.remove")}
                        </button>
                      </Td>
                    </tr>
                  );
                })}
              </Table>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alerts;
