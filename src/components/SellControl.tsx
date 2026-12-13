import { useState } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import { useToast } from "../context/ToastContext";
import { useTranslation } from "react-i18next";
import { validateQuantity } from "../lib/validation";

interface SellControlProps {
  symbol: string;
  maxShares: number;
  price?: number;
}

function SellControl({ symbol, maxShares, price }: SellControlProps) {
  const { sell } = usePortfolio();
  const { showToast } = useToast();
  const { t } = useTranslation();
  const [qty, setQty] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSell = async () => {
    setError("");
    if (price === undefined || !Number.isFinite(price) || price <= 0) {
      setError(t("dashboard.sellControl.errors.noPrice"));
      return;
    }
    // maxShares is the ceiling here, so "sell 50" of a 10-share holding is
    // caught in the form rather than by the portfolio maths.
    const result = validateQuantity(qty, maxShares);
    if (!result.ok) {
      setError(t(result.error));
      return;
    }
    setBusy(true);
    try {
      await sell(symbol, result.value, price);
      setQty("");
      showToast(
        t("dashboard.sellControl.soldToast", {
          shares: result.value,
          symbol,
        }),
        "success",
      );
    } catch {
      setError(t("dashboard.sellControl.errors.tradeFailed"));
      showToast(t("dashboard.sellControl.errors.tradeFailed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        min="1"
        step="1"
        max={maxShares}
        inputMode="numeric"
        value={qty}
        onChange={(e) => {
          setQty(e.target.value);
          if (error) setError("");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !busy) void handleSell();
        }}
        placeholder={t("dashboard.sellControl.qtyPlaceholder")}
        aria-label={t("dashboard.sellControl.qtyAria", { symbol })}
        aria-invalid={error ? true : undefined}
        className={`w-14 rounded border px-2 py-1 text-xs dark:bg-gray-900 ${
          error
            ? "border-red-500 dark:border-red-500"
            : "border-gray-300 dark:border-gray-600"
        }`}
      />
      <button
        onClick={handleSell}
        disabled={busy || price === undefined}
        className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-50"
      >
        {busy
          ? t("dashboard.sellControl.selling")
          : t("dashboard.sellControl.sell")}
      </button>
      {error && (
        <span role="alert" className="text-xs text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}

export default SellControl;
