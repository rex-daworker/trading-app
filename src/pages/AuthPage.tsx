import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  MAX_ADDRESS_LENGTH,
  MAX_NAME_LENGTH,
  validateAddress,
  validateDob,
  validateEmail,
  validateFullName,
  validatePassword,
} from "../lib/validation";
import type { Validated } from "../lib/validation";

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

function AuthPage() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState<"man" | "woman">("man");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { t } = useTranslation();
  const inputClass =
    "w-full rounded-md border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-900";

  const todayIso = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    setError("");

    // Checked on both paths: a typo here costs a network round trip and an
    // error message written by Firebase rather than by us.
    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) {
      setError(t(emailCheck.error));
      return;
    }
    // Signing up must meet Firebase's 6-character rule; signing in only needs
    // something typed, since an old account may predate any rule we add later.
    const passwordCheck: Validated<string> =
      mode === "signup"
        ? validatePassword(password)
        : password
          ? { ok: true, value: password }
          : { ok: false, error: "validation.passwordRequired" };
    if (!passwordCheck.ok) {
      setError(t(passwordCheck.error));
      return;
    }

    let profile = null;
    if (mode === "signup") {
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
      profile = {
        fullName: name.value,
        dob: birthDate.value,
        address: addr.value,
        avatar,
      };
    }

    setBusy(true);
    try {
      if (mode === "login" || !profile) {
        await login(emailCheck.value, password);
      } else {
        await signup(emailCheck.value, password, profile);
      }
    } catch (err) {
      setError(friendlyAuthError(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="text-xl font-bold">
          {mode === "login" ? t("auth.login") : t("auth.createAccount")}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          {mode === "signup" && (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
              >
                {t("auth.fullName")}
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                placeholder={t("auth.fullNamePlaceholder")}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
            >
              {t("auth.email")}
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder={t("auth.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
            >
              {t("auth.password")}
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            {mode === "signup" && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {t("auth.passwordHint")}
              </p>
            )}
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label
                  htmlFor="auth-dob"
                  className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
                >
                  {t("auth.dob")}
                </label>
                <input
                  id="auth-dob"
                  type="date"
                  max={todayIso}
                  min="1900-01-01"
                  autoComplete="bday"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="auth-address"
                  className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
                >
                  {t("auth.address")}
                </label>
                <textarea
                  id="auth-address"
                  autoComplete="street-address"
                  maxLength={MAX_ADDRESS_LENGTH}
                  placeholder={t("auth.addressPlaceholder")}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className={inputClass}
                />
              </div>

              <div>
                <span
                  id="auth-avatar-label"
                  className="mb-1 block text-sm text-gray-600 dark:text-gray-300"
                >
                  {t("auth.avatar")}
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="auth-avatar-label"
                  className="flex gap-2"
                >
                  {(["man", "woman"] as const).map((a) => (
                    <button
                      key={a}
                      type="button"
                      role="radio"
                      aria-checked={avatar === a}
                      onClick={() => setAvatar(a)}
                      className={`flex-1 rounded-md border px-3 py-2 text-sm capitalize transition-colors ${
                        avatar === a
                          ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                          : "border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                      }`}
                    >
                      {a === "woman"
                        ? t("account.avatarWoman")
                        : t("account.avatarMan")}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 rounded-md bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {busy
              ? t("auth.pleaseWait")
              : mode === "login"
                ? t("auth.login")
                : t("auth.signUp")}
          </button>
        </form>

        <button
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
          }}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          {mode === "login"
            ? t("auth.needAccount")
            : t("auth.haveAccount")}
        </button>
      </div>
    </div>
  );
}

export default AuthPage;
