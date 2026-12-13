import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useProfile } from "../context/ProfileContext";

function greetingKeyForHour(h: number) {
  if (h < 12) return "greeting.morning" as const;
  if (h < 18) return "greeting.afternoon" as const;
  return "greeting.evening" as const;
}

/** Who is signed in and the right greeting for the time of day. */
export function useGreeting() {
  const { t } = useTranslation();
  const { profile } = useProfile();
  const { user } = useAuth();

  const firstName =
    profile?.fullName?.trim().split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "there";
  const face =
    profile?.avatar === "woman" ? "👩" : profile?.avatar === "man" ? "👨" : "🧑";
  const greeting = t(greetingKeyForHour(new Date().getHours()));

  return { firstName, face, greeting, email: user?.email ?? "" };
}
