import { useTranslation } from "react-i18next";

interface LiveBadgeProps {
  updatedAt: number;
}

/** Shows that prices are live and when they last refreshed. */
function LiveBadge({ updatedAt }: LiveBadgeProps) {
  const { t } = useTranslation();
  return (
    <div className="text-right">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/50 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
        <span className="h-2 w-2 rounded-full bg-teal-500 shadow-[0_0_8px_#2dd4bf]" />
        {t("dashboard.summary.live")}
      </span>
      {updatedAt > 0 && (
        <div className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          {t("dashboard.summary.updated", {
            time: new Date(updatedAt).toLocaleTimeString(),
          })}
        </div>
      )}
    </div>
  );
}

export default LiveBadge;
