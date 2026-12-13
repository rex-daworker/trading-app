import { useState } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import { useCurrency } from "../context/CurrencyContext";
import { useToast } from "../context/ToastContext";
import { useTranslation } from "react-i18next";
import { validateQuantity } from "../lib/validation";

interface BuyControlProps {
  symbol: string;
  price: number;
}

function BuyControl({ symbol, price }: BuyControlProps) {
  const { cash, buy } = usePortfolio();
  const { format } = useCurrency();
  const { showToast } = useToast();
  const [qty, setQty] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { t } = useTranslation();

  // Only used for the live "≈ cost" hint; the real check happens on submit.
  const parsed = validateQuantity(qty);
  const cost = parsed.ok ? parsed.value * price : 0;

  const handleBuy = async () => {
    setError("");
    const result = validateQuantity(qty);
    if (!result.ok) {
      setError(t(result.error));
      return;
    }
    const shares = result.value;
    if (!Number.isFinite(price) || price <= 0) {
      setError(t("dashboard.buyControl.errors.noPrice"));
      return;
    }
    if (shares * price > cash) {
      setError(t("dashboard.buyControl.errors.insufficientCash"));
      return;
    }
    setBusy(true);
    try {
      await buy(symbol, shares, price);
      setQty("");
      showToast(
        t("dashboard.buyControl.boughtToast", { shares, symbol }),
        "success",
      );
    } catch {
      setError(t("dashboard.buyControl.errors.tradeFailed"));
      showToast(t("dashboard.buyControl.errors.tradeFailed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="mt-3 flex flex-wrap items-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="number"
        min="1"
        step="1"
        inputMode="numeric"
        value={qty}
        onChange={(e) => {
          setQty(e.target.value);
          if (error) setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !busy) void handleBuy();
        }}
        placeholder={t("dashboard.buyControl.qtyPlaceholder")}
        aria-label={t("dashboard.buyControl.qtyAria", { symbol })}
        aria-invalid={error ? true : undefined}
        className={`w-16 rounded border px-2 py-1 text-sm dark:bg-gray-900 ${
          error
            ? "border-red-500 dark:border-red-500"
            : "border-gray-300 dark:border-gray-600"
        }`}
      />
      <button
        onClick={handleBuy}
        disabled={busy}
        className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {busy ? t("dashboard.buyControl.buying") : t("dashboard.buyControl.buy")}
      </button>
      {parsed.ok && !error && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          ≈ {format(cost)}
        </span>
      )}
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}

export default BuyControl;
