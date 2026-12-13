import { useEffect, useRef, useState } from "react";
import { useProfile } from "../context/ProfileContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useTranslation } from "react-i18next";
import {
  MAX_ADDRESS_LENGTH,
  MAX_NAME_LENGTH,
  validateAddress,
  validateDob,
  validateFullName,
} from "../lib/validation";

const BASE_INPUT = "mt-1 w-full rounded-md border px-3 py-2 text-sm";

function inputClasses(hasError: boolean) {
  return `${BASE_INPUT} dark:bg-gray-900 ${
    hasError
      ? "border-red-500 dark:border-red-500"
      : "border-gray-300 dark:border-gray-600"
  }`;
}

/** One place for the red text under a field, so every field looks the same. */
function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

function Account() {
  const { profile, loading, updateProfile } = useProfile();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { t } = useTranslation();

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [avatar, setAvatar] = useState<"man" | "woman">("man");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({ fullName: "", dob: "", address: "" });

  /** Today in YYYY-MM-DD, so the date picker cannot offer a future birthday. */
  const todayIso = new Date().toISOString().slice(0, 10);

  const initialized = useRef(false);

  useEffect(() => {
    if (profile && !initialized.current) {
      setFullName(profile.fullName ?? "");
      setDob(profile.dob ?? "");
      setAddress(profile.address ?? "");
      setAvatar(profile.avatar ?? "man");
      initialized.current = true;
    }
  }, [profile]);

  if (loading) {
    return (
      <p className="text-gray-500 dark:text-gray-400">{t("account.loading")}</p>
    );
  }

  const handleSave = async () => {
    const name = validateFullName(fullName);
    const birthDate = validateDob(dob);
    const addr = validateAddress(address);

    // Show every problem at once rather than one per save attempt.
    const next = {
      fullName: name.ok ? "" : t(name.error),
      dob: birthDate.ok ? "" : t(birthDate.error),
      address: addr.ok ? "" : t(addr.error),
    };
    setErrors(next);
    if (!name.ok || !birthDate.ok || !addr.ok) {
      showToast(t("account.toast.fixErrors"), "error");
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        fullName: name.value,
        dob: birthDate.value,
        address: addr.value,
        avatar,
      });
      showToast(t("account.toast.updated"), "success");
    } catch {
      showToast(t("account.toast.saveFailed"), "error");
    } finally {
      setSaving(false);
    }
  };

  const face = avatar === "woman" ? "👩" : "👨";
  return (
    <div className="max-w-lg">
      <h2 className="text-2xl font-bold">{t("account.title")}</h2>
      <p className="mt-1 text-gray-500 dark:text-gray-400">
        {t("account.subtitle")}
      </p>
      <div className="mt-6 space-y-4 rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-2xl dark:bg-blue-900">
            {face}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {user?.email}
          </div>
        </div>

        <div>
          <label htmlFor="account-name" className="block text-sm font-medium">
            {t("account.fullName")}
          </label>
          <input
            id="account-name"
            name="name"
            autoComplete="name"
            maxLength={MAX_NAME_LENGTH}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: "" }));
            }}
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? "account-name-error" : undefined}
            className={inputClasses(Boolean(errors.fullName))}
          />
          <FieldError id="account-name-error" message={errors.fullName} />
        </div>

        <div>
          <label htmlFor="account-dob" className="block text-sm font-medium">
            {t("account.dob")}
          </label>
          <input
            id="account-dob"
            type="date"
            max={todayIso}
            min="1900-01-01"
            autoComplete="bday"
            value={dob}
            onChange={(e) => {
              setDob(e.target.value);
              if (errors.dob) setErrors((p) => ({ ...p, dob: "" }));
            }}
            aria-invalid={errors.dob ? true : undefined}
            aria-describedby={errors.dob ? "account-dob-error" : undefined}
            className={inputClasses(Boolean(errors.dob))}
          />
          <FieldError id="account-dob-error" message={errors.dob} />
        </div>

        <div>
          <label
            htmlFor="account-address"
            className="block text-sm font-medium"
          >
            {t("account.address")}
          </label>
          <textarea
            id="account-address"
            autoComplete="street-address"
            maxLength={MAX_ADDRESS_LENGTH}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (errors.address) setErrors((p) => ({ ...p, address: "" }));
            }}
            rows={2}
            aria-invalid={errors.address ? true : undefined}
            aria-describedby={
              errors.address ? "account-address-error" : undefined
            }
            className={inputClasses(Boolean(errors.address))}
          />
          <FieldError id="account-address-error" message={errors.address} />
        </div>

        <div>
          <span id="account-avatar-label" className="block text-sm font-medium">
            {t("account.avatar")}
          </span>
          <div
            role="radiogroup"
            aria-labelledby="account-avatar-label"
            className="mt-1 flex gap-2"
          >
            {(["man", "woman"] as const).map((opt) => (
              <button
                key={opt}
                role="radio"
                aria-checked={avatar === opt}
                onClick={() => setAvatar(opt)}
                className={`rounded-md border px-4 py-2 text-sm ${
                  avatar === opt
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                    : "border-gray-300 dark:border-gray-600"
                }`}
              >
                {opt === "woman"
                  ? `👩 ${t("account.avatarWoman")}`
                  : `👨 ${t("account.avatarMan")}`}{" "}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? t("account.saving") : t("account.save")}{" "}
        </button>
      </div>
    </div>
  );
}

export default Account;
