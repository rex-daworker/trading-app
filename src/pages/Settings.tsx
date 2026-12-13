import { useState } from "react";
import { Check } from "lucide-react";
import { useCurrency, CURRENCIES } from "../context/CurrencyContext";
import type { Currency } from "../context/CurrencyContext";
import { useTranslation } from "react-i18next";
import { usePreferences } from "../context/PreferencesContext";
import { useTheme } from "../context/ThemeContext";
import { LAYOUTS } from "../lib/preferences";
import type { Layout } from "../lib/preferences";
import { validateGoal } from "../lib/validation";
import LanguageSelect from "../components/controls/LanguageSelect";
import ThemeSelect from "../components/controls/ThemeSelect";

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  NGN: "₦",
};

/** Tiny wireframes so each layout is recognisable before it is chosen. */
function Wireframe({ layout }: { layout: Layout }) {
  const box = "rounded-sm bg-current opacity-25";
  return (
    <div
      aria-hidden="true"
      className="flex h-16 w-full gap-1 rounded-md border border-gray-300 p-1 text-gray-700 dark:border-white/20 dark:text-gray-200"
    >
      {layout === "glass" && (
        <>
          <div className={`w-1/5 ${box}`} />
          <div className="flex flex-1 flex-col gap-1">
            <div className={`h-3 ${box}`} />
            <div className="flex flex-1 gap-1">
              <div className={`flex-[2] ${box}`} />
              <div className={`flex-1 ${box}`} />
            </div>
          </div>
        </>
      )}
      {layout === "terminal" && (
        <div className="flex flex-1 flex-col gap-1">
          <div className={`h-1.5 ${box}`} />
          <div className="flex flex-1 gap-1">
            <div className={`flex-[2] ${box}`} />
            <div className={`flex-1 ${box}`} />
          </div>
          <div className={`h-2 ${box}`} />
        </div>
      )}
      {layout === "command" && (
        <div className="mx-auto flex w-3/4 flex-col gap-1">
          <div className={`h-3 ${box}`} />
          <div className="flex flex-1 gap-1">
            <div className={`flex-1 ${box}`} />
            <div className={`flex-1 ${box}`} />
            <div className={`flex-1 ${box}`} />
          </div>
        </div>
      )}
      {layout === "compact" && (
        <div className="mx-auto flex h-full w-1/3 flex-col gap-1">
          <div className={`flex-1 ${box}`} />
          <div className={`h-2 ${box}`} />
        </div>
      )}
    </div>
  );
}

function Settings() {
  const { currency, setCurrency, rate } = useCurrency();
  const { preferredLayout, setLayout, forcedCompact, goal, setGoal } =
    usePreferences();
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

      <div className="mt-8 max-w-3xl">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("settings.layout.label")}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("settings.layout.description")}
        </p>
        <div
          role="radiogroup"
          aria-label={t("settings.layout.label")}
          className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {LAYOUTS.map((l) => {
            const selected = l === preferredLayout;
            return (
              <button
                key={l}
                role="radio"
                aria-checked={selected}
                onClick={() => setLayout(l)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-violet-500 bg-violet-50 dark:bg-violet-500/15"
                    : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                }`}
              >
                <Wireframe layout={l} />
                <div className="mt-2 flex items-center justify-between text-sm font-semibold">
                  {t(`settings.layout.options.${l}.name`)}
                  {selected && (
                    <Check
                      size={16}
                      className="text-violet-600 dark:text-violet-300"
                    />
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {t(`settings.layout.options.${l}.hint`)}
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {forcedCompact
            ? t("settings.layout.forcedNote")
            : t("settings.layout.mobileNote")}
        </p>
      </div>

      <div className="mt-8 max-w-sm">
        <label
          htmlFor="goal-input"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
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
          className={`mt-2 w-full rounded-md border bg-white px-3 py-2 text-sm dark:bg-gray-800 ${
            goalError
              ? "border-red-500 dark:border-red-500"
              : "border-gray-300 dark:border-gray-600"
          }`}
        />
        {goalError ? (
          <p id="goal-error" role="alert" className="mt-1 text-sm text-red-600">
            {goalError}
          </p>
        ) : (
          <p
            id="goal-note"
            className="mt-1 text-sm text-gray-500 dark:text-gray-400"
          >
            {t("settings.goal.note")}
          </p>
        )}
      </div>

      <div className="mt-8 max-w-sm">
        <label
          htmlFor="theme-select"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {t("settings.theme.label")}
        </label>
        <div className="mt-2">
          <ThemeSelect id="theme-select" variant="settings" />
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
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
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {t("settings.language.label")}
        </label>
        <div className="mt-2">
          <LanguageSelect id="language-select" variant="settings" />
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("settings.language.note")}
        </p>
      </div>

      <div className="mt-8 max-w-sm">
        <h3
          id="currency-label"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {t("settings.currency.label")}
        </h3>

        <div
          role="radiogroup"
          aria-labelledby="currency-label"
          className="mt-2 divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200 dark:divide-gray-700 dark:border-gray-700"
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
                    ? "bg-blue-50 dark:bg-blue-950"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-5 text-center text-lg text-gray-500 dark:text-gray-400">
                    {CURRENCY_SYMBOLS[c]}
                  </span>
                  <span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {c}
                    </span>{" "}
                    <span className="text-gray-500 dark:text-gray-400">
                      {t(`settings.currency.names.${c}`)}
                    </span>
                  </span>
                </span>
                {selected && (
                  <Check
                    size={16}
                    className="text-blue-600 dark:text-blue-400"
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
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
        <h3 className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {t("settings.notifications.label")}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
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
            className="mt-2 rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            {t("settings.notifications.enableButton")}
          </button>
        )}
      </div>
    </div>
  );
}

export default Settings;
