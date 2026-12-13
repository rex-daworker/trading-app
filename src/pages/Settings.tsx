import { useState } from "react";
import { Check } from "lucide-react";
import { useCurrency, CURRENCIES } from "../context/CurrencyContext";
import type { Currency } from "../context/CurrencyContext";
import { useTranslation } from "react-i18next";
import { usePreferences } from "../context/PreferencesContext";
import { useTheme } from "../context/ThemeContext";
import { validateGoal } from "../lib/validation";
import LanguageSelect from "../components/controls/LanguageSelect";
import ThemeSelect from "../components/controls/ThemeSelect";

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  NGN: "₦",
};

function Settings() {
  const { currency, setCurrency, rate } = useCurrency();
  const { goal, setGoal } = usePreferences();
  const { theme, mode } = useTheme();
  const { t } = useTranslation();
  const [goalText, setGoalText] = useState(String(goal));
  const [goalError, setGoalError] = useState("");
  const notificationsSupported = typeof Notification !== "undefined";
  const [notifStatus, setNotifStatus] = useState(
    notificationsSupported ? Notification.permission : "unsupported",
  );

  const requestNotifications = async () => {
    if (!notificationsSupported) return;
    try {
      const result = await Notification.requestPermission();
      setNotifStatus(result);
    } catch {
      // Safari rejects rather than resolving when the request is dismissed.
      setNotifStatus(Notification.permission);
    }
  };

  const handleGoalChange = (text: string) => {
    setGoalText(text);
    const result = validateGoal(text);
    setGoalError(result.ok ? "" : t(result.error));
    if (result.ok) setGoal(result.value);
  };

  /** An invalid goal never sticks: leaving the field restores the saved one. */
  const handleGoalBlur = () => {
    if (goalError) {
      setGoalText(String(goal));
      setGoalError("");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold">{t("settings.title")}</h2>


      <div className="mt-8 max-w-sm">
        <label
          htmlFor="goal-input"
          className="block text-sm font-medium text-[var(--tm-dim)]"
        >
          {t("settings.goal.label")}
        </label>
        <input
          id="goal-input"
          inputMode="numeric"
          value={goalText}
          onChange={(e) => handleGoalChange(e.target.value)}
          onBlur={handleGoalBlur}
          aria-invalid={goalError ? true : undefined}
          aria-describedby={goalError ? "goal-error" : "goal-note"}
          className={`mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm  ${
            goalError
              ? "border-[var(--tm-down)]"
              : "border-[var(--tm-border)]"
          }`}
        />
        {goalError ? (
          <p id="goal-error" role="alert" className="mt-1 text-sm text-[var(--tm-down)]">
            {goalError}
          </p>
        ) : (
          <p
            id="goal-note"
            className="mt-1 text-sm text-[var(--tm-dim)]"
          >
            {t("settings.goal.note")}
          </p>
        )}
      </div>

      <div className="mt-8 max-w-sm">
        <label
          htmlFor="theme-select"
          className="block text-sm font-medium text-[var(--tm-dim)]"
        >
          {t("settings.theme.label")}
        </label>
        <div className="mt-2">
          <ThemeSelect id="theme-select" variant="settings" />
        </div>
        <p className="mt-1 text-sm text-[var(--tm-dim)]">
          {mode === "system"
            ? t("settings.theme.systemNote", {
                resolved: t(`settings.theme.options.${theme}`),
              })
            : t("settings.theme.note")}
        </p>
      </div>

      <div className="mt-8 max-w-sm">
        <label
          htmlFor="language-select"
          className="block text-sm font-medium text-[var(--tm-dim)]"
        >
          {t("settings.language.label")}
        </label>
        <div className="mt-2">
          <LanguageSelect id="language-select" variant="settings" />
        </div>
        <p className="mt-1 text-sm text-[var(--tm-dim)]">
          {t("settings.language.note")}
        </p>
      </div>

      <div className="mt-8 max-w-sm">
        <h3
          id="currency-label"
          className="block text-sm font-medium text-[var(--tm-dim)]"
        >
          {t("settings.currency.label")}
        </h3>

        <div
          role="radiogroup"
          aria-labelledby="currency-label"
          className="mt-2 divide-y divide-[var(--tm-border)] overflow-hidden rounded-lg border border-gray-200  "
        >
          {CURRENCIES.map((c) => {
            const selected = c === currency;
            return (
              <button
                key={c}
                role="radio"
                aria-checked={selected}
                onClick={() => setCurrency(c)}
                className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors ${
      selected
                    ? "bg-[var(--tm-accent-soft)]"
                    : "hover:bg-[var(--tm-hover)]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-5 text-center text-lg text-[var(--tm-dim)]">
                    {CURRENCY_SYMBOLS[c]}
                  </span>
                  <span>
                    <span className="font-medium text-[var(--tm-text)]">
                      {c}
                    </span>{" "}
                    <span className="text-[var(--tm-dim)]">
                      {t(`settings.currency.names.${c}`)}
                    </span>
                  </span>
                </span>
                {selected && (
                  <Check
                    size={16}
                    className="text-[var(--tm-accent-text)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-sm text-[var(--tm-dim)]">
          {t("settings.currency.priceNote", { currency })}
          {currency !== "USD" &&
            t("settings.currency.priceNoteRate", {
              rate: rate.toFixed(2),
              currency,
            })}
          .
        </p>
      </div>

      <div className="mt-8 max-w-sm">
        <h3 className="block text-sm font-medium text-[var(--tm-dim)]">
          {t("settings.notifications.label")}
        </h3>
        <p className="mt-1 text-sm text-[var(--tm-dim)]">
          {notifStatus === "unsupported"
            ? t("settings.notifications.unsupported")
            : notifStatus === "granted"
              ? t("settings.notifications.enabled")
              : notifStatus === "denied"
                ? t("settings.notifications.denied")
                : t("settings.notifications.prompt")}
        </p>
        {notifStatus === "default" && (
          <button
            onClick={requestNotifications}
            className="mt-2 rounded-md bg-[var(--tm-accent)] px-3 py-1.5 text-sm text-[var(--tm-bg)] hover:opacity-90"
          >
            {t("settings.notifications.enableButton")}
          </button>
        )}
      </div>
    </div>
  );
}

export default Settings;
