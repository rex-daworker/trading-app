import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { THEME_MODES } from "../../lib/theme";
import type { ThemeMode } from "../../lib/theme";
import {
  OPTION_CLASSES,
  selectClasses,
  selectStyle,
} from "./selectStyles";
import type { SelectVariant } from "./selectStyles";

interface ThemeSelectProps {
  variant?: SelectVariant;
  id?: string;
  ariaLabel?: string;
}

function ThemeSelect({ variant = "header", id, ariaLabel }: ThemeSelectProps) {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();

  return (
    <select
      id={id}
      value={mode}
      onChange={(e) => setMode(e.target.value as ThemeMode)}
      aria-label={ariaLabel ?? t("settings.theme.label")}
      className={selectClasses(variant)}
      style={selectStyle(variant)}
    >
      {THEME_MODES.map((m) => (
        <option key={m} value={m} className={OPTION_CLASSES}>
          {t(`settings.theme.options.${m}`)}
        </option>
      ))}
    </select>
  );
}

export default ThemeSelect;
