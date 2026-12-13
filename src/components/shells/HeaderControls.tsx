import { Command } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePalette } from "../../context/PaletteContext";
import LanguageSelect from "../controls/LanguageSelect";
import ThemeSelect from "../controls/ThemeSelect";

interface HeaderControlsProps {
  showTheme?: boolean;
  showPalette?: boolean;
}

/** Language picker, theme picker and palette button shared by every shell. */
function HeaderControls({
  showTheme = true,
  showPalette = true,
}: HeaderControlsProps) {
  const { openPalette } = usePalette();
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {showPalette && (
        <button
          onClick={() => openPalette()}
          className="hidden items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 sm:flex"
          aria-label={t("palette.open")}
        >
          <Command size={14} />
          <span>{t("palette.shortcut")}</span>
        </button>
      )}
      <LanguageSelect ariaLabel={t("settings.language.label")} />
      {showTheme && <ThemeSelect ariaLabel={t("settings.theme.label")} />}
    </div>
  );
}

export default HeaderControls;
