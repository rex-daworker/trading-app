import { useTranslation } from "react-i18next";
import { supportedLanguages } from "../../i18n";
import type { SupportedLanguage } from "../../i18n";
import {
  OPTION_CLASSES,
  selectClasses,
  selectStyle,
} from "./selectStyles";
import type { SelectVariant } from "./selectStyles";

/**
 * Each language is written in its own language. Someone stuck in a UI they
 * cannot read can still find "Suomi", which they could not do from a flag —
 * and flags stand for countries, not languages, so Swedish on a Finnish site
 * has no honest flag to use.
 */
const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: "English",
  fi: "Suomi",
  sv: "Svenska",
};

interface LanguageSelectProps {
  variant?: SelectVariant;
  id?: string;
  /** Screen-reader label, used when there is no visible <label>. */
  ariaLabel?: string;
}

function LanguageSelect({
  variant = "header",
  id,
  ariaLabel,
}: LanguageSelectProps) {
  const { t, i18n } = useTranslation();

  // resolvedLanguage, not language: the browser detector hands back tags like
  // "en-US", which never match a bare "en" and left the old buttons unlit.
  const current = (i18n.resolvedLanguage ?? "en") as SupportedLanguage;

  return (
    <select
      id={id}
      value={current}
      onChange={(e) => {
        void i18n.changeLanguage(e.target.value);
      }}
      aria-label={ariaLabel ?? t("settings.language.label")}
      className={selectClasses(variant)}
      style={selectStyle(variant)}
    >
      {supportedLanguages.map((lng) => (
        <option key={lng} value={lng} className={OPTION_CLASSES}>
          {LANGUAGE_NAMES[lng]}
        </option>
      ))}
    </select>
  );
}

export default LanguageSelect;
