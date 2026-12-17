import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useTranslation } from "react-i18next";
import {
  AVATARS,
  AVATAR_LABEL_KEYS,
  DEFAULT_AVATAR,
  type Avatar,
} from "../lib/avatar";
import type { TFunction } from "i18next";
import LanguageSelect from "../components/controls/LanguageSelect";
import ThemeSelect from "../components/controls/ThemeSelect";
import { scorePassword } from "../lib/password";
import {
  MAX_ADDRESS_LENGTH,
  MAX_NAME_LENGTH,
  validateAddress,
  validateDob,
  validateEmail,
  validateFullName,
  validatePassword,
} from "../lib/validation";

function friendlyAuthError(err: unknown, t: TFunction): string {
  const code = (err as { code?: string })?.code;
  switch (code) {
    case "auth/invalid-email":
      return t("auth.errors.invalidEmail");
    case "auth/email-already-in-use":
      return t("auth.errors.emailInUse");
    case "auth/weak-password":
      return t("auth.errors.weakPassword");
    case "auth/missing-password":
      return t("auth.errors.missingPassword");
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return t("auth.errors.wrongCredentials");
    default:
      if (err instanceof Error) {
        return (
          err.message
            .replace(/^Firebase:\s*/i, "")
            .replace(/\s*\(auth\/[^)]+\)\.?$/i, "")
            .trim() || t("auth.errors.generic")
        );
      }
      return t("auth.errors.generic");
  }
}

const FIELD =
  "min-h-11 w-full rounded border bg-[var(--tm-bg)] px-3 text-sm text-[var(--tm-text)] focus:outline-none focus:ring-1 focus:ring-[var(--tm-accent)]";

function Label({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--tm-dim)]"
    >
      {children}
    </label>
  );
}

/** Four blocks that fill as the password gets harder to guess. */
function StrengthMeter({ password }: { password: string }) {
  const { t } = useTranslation();
  const { score, strength } = scorePassword(password);
  if (!password) return null;

  return (
    <div className="mt-1.5">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-sm ${
              i <= score
                ? score <= 1
                  ? "bg-[var(--tm-down)]"
                  : score === 2
                    ? "bg-[var(--tm-accent)]"
                    : "bg-[var(--tm-up)]"
                : "bg-[var(--tm-border)]"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] text-[var(--tm-dim)]" aria-live="polite">
        {t(`auth.strength.${strength}` as const)} · {t("auth.passwordHint")}
      </p>
    </div>
  );
}

interface AuthPageProps {
  /** "login" shows the sign-in form; "signup" shows the full account form. */
  mode: "login" | "signup";
}

function AuthPage({ mode }: AuthPageProps) {
  const { login, signup } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState<Avatar>(DEFAULT_AVATAR);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signingUp = mode === "signup";
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) {
      setError(t(emailCheck.error));
      return;
    }

    if (signingUp) {
      const passwordCheck = validatePassword(password);
      if (!passwordCheck.ok) {
        setError(t(passwordCheck.error));
        return;
      }
      if (password !== confirm) {
        setError(t("auth.errors.passwordsDiffer"));
        return;
      }
      const name = validateFullName(fullName);
      if (!name.ok) {
        setError(t(name.error));
        return;
      }
      const birthDate = validateDob(dob);
      if (!birthDate.ok) {
        setError(t(birthDate.error));
        return;
      }
      const addr = validateAddress(address);
      if (!addr.ok) {
        setError(t(addr.error));
        return;
      }
      if (!birthDate.value || !addr.value) {
        setError(t("auth.errors.fillAllFields"));
        return;
      }

      setBusy(true);
      try {
        await signup(emailCheck.value, password, {
          fullName: name.value,
          dob: birthDate.value,
          address: addr.value,
          avatar,
        });
      } catch (err) {
        setError(friendlyAuthError(err, t));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!password) {
      setError(t("validation.passwordRequired"));
      return;
    }
    setBusy(true);
    try {
      await login(emailCheck.value, password);
    } catch (err) {
      setError(friendlyAuthError(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`terminal ${theme === "light" ? "is-light" : ""} flex min-h-screen flex-col bg-[var(--tm-bg)] font-mono text-sm text-[var(--tm-text)]`}
    >
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--tm-dim)] hover:text-[var(--tm-text)]"
        >
          <ArrowLeft size={14} />
          {t("auth.backHome")}
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSelect variant="terminal" ariaLabel={t("settings.language.label")} />
          <ThemeSelect variant="terminal" ariaLabel={t("settings.theme.label")} />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-start gap-8 px-4 py-6 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:py-12">
        {/* Left: what signing up actually gets you, so the form is not naked. */}
        <section className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
            {signingUp ? t("auth.signupTitle") : t("auth.loginTitle")}
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[var(--tm-dim)]">
            {signingUp ? t("auth.signupBlurb") : t("auth.loginBlurb")}
          </p>
          <ul className="mt-5 space-y-2 text-xs text-[var(--tm-dim)]">
            {(["virtual", "live", "nothing"] as const).map((k) => (
              <li key={k} className="flex gap-2">
                <span aria-hidden="true" className="text-[var(--tm-accent-text)]">
                  ·
                </span>
                {t(`auth.points.${k}` as const)}
              </li>
            ))}
          </ul>
        </section>

        <form
          onSubmit={handleSubmit}
          className="min-w-0 rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] p-5"
        >
          <h2 className="text-sm uppercase tracking-widest text-[var(--tm-accent-text)]">
            {signingUp ? t("auth.createAccount") : t("auth.login")}
          </h2>

          <div className="mt-4 flex flex-col gap-3">
            {signingUp && (
              <div>
                <Label htmlFor="auth-name">{t("auth.fullName")}</Label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={MAX_NAME_LENGTH}
                  placeholder={t("auth.fullNamePlaceholder")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`${FIELD} border-[var(--tm-border)]`}
                />
              </div>
            )}

            <div>
              <Label htmlFor="auth-email">{t("auth.email")}</Label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder={t("auth.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${FIELD} border-[var(--tm-border)]`}
              />
            </div>

            <div>
              <Label htmlFor="auth-password">{t("auth.password")}</Label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={signingUp ? "new-password" : "current-password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${FIELD} border-[var(--tm-border)] pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? t("auth.hidePassword") : t("auth.showPassword")
                  }
                  className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-[var(--tm-dim)] hover:text-[var(--tm-text)]"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {signingUp && <StrengthMeter password={password} />}
            </div>

            {signingUp && (
              <>
                <div>
                  <Label htmlFor="auth-confirm">{t("auth.confirmPassword")}</Label>
                  <input
                    id="auth-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    aria-invalid={
                      confirm !== "" && confirm !== password ? true : undefined
                    }
                    className={`${FIELD} ${
                      confirm !== "" && confirm !== password
                        ? "border-[var(--tm-down)]"
                        : "border-[var(--tm-border)]"
                    }`}
                  />
                  {confirm !== "" && confirm !== password && (
                    <p className="mt-1 text-[11px] text-[var(--tm-down)]">
                      {t("auth.errors.passwordsDiffer")}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="auth-dob">{t("auth.dob")}</Label>
                  <input
                    id="auth-dob"
                    type="date"
                    max={todayIso}
                    min="1900-01-01"
                    autoComplete="bday"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={`${FIELD} border-[var(--tm-border)]`}
                  />
                </div>

                <div>
                  <Label htmlFor="auth-address">{t("auth.address")}</Label>
                  <textarea
                    id="auth-address"
                    autoComplete="street-address"
                    maxLength={MAX_ADDRESS_LENGTH}
                    placeholder={t("auth.addressPlaceholder")}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={2}
                    className={`w-full rounded border border-[var(--tm-border)] bg-[var(--tm-bg)] p-3 text-sm text-[var(--tm-text)] focus:outline-none focus:ring-1 focus:ring-[var(--tm-accent)]`}
                  />
                </div>

                <div>
                  <span
                    id="auth-avatar-label"
                    className="mb-1 block text-[11px] uppercase tracking-wider text-[var(--tm-dim)]"
                  >
                    {t("auth.avatar")}
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="auth-avatar-label"
                    className="grid grid-cols-2 gap-2"
                  >
                    {AVATARS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        role="radio"
                        aria-checked={avatar === a}
                        onClick={() => setAvatar(a)}
                        className={`min-h-11 rounded border px-3 text-xs uppercase tracking-wide ${
                          a === DEFAULT_AVATAR ? "col-span-2" : ""
                        } ${
                          avatar === a
                            ? "border-[var(--tm-accent)] bg-[var(--tm-accent-soft)] text-[var(--tm-accent-text)]"
                            : "border-[var(--tm-border)] text-[var(--tm-dim)] hover:bg-[var(--tm-hover)]"
                        }`}
                      >
                        {t(AVATAR_LABEL_KEYS[a])}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {error && (
              <p
                role="alert"
                className="rounded border border-[var(--tm-down)] px-3 py-2 text-xs text-[var(--tm-down)]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 min-h-12 rounded bg-[var(--tm-accent)] text-xs font-bold uppercase tracking-wider text-[var(--tm-bg)] hover:opacity-90 disabled:opacity-50"
            >
              {busy
                ? t("auth.pleaseWait")
                : signingUp
                  ? t("auth.signUp")
                  : t("auth.login")}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              navigate(signingUp ? "/login" : "/signup");
            }}
            className="mt-4 text-xs text-[var(--tm-accent-text)] hover:underline"
          >
            {signingUp ? t("auth.haveAccount") : t("auth.needAccount")}
          </button>
        </form>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-6 text-[11px] text-[var(--tm-dim)] sm:px-8">
        {t("landing.disclaimer")}
      </footer>
    </div>
  );
}

export default AuthPage;
