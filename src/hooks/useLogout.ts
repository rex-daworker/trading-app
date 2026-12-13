import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useConfirm } from "../context/ConfirmContext";

/** Asks for confirmation, then signs out. Shared by every layout. */
export function useLogout() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { confirm } = useConfirm();

  return async () => {
    const ok = await confirm({
      title: t("sidebar.logoutConfirm.title"),
      message: t("sidebar.logoutConfirm.message"),
      confirmLabel: t("sidebar.logoutConfirm.confirmLabel"),
      cancelLabel: t("sidebar.logoutConfirm.cancelLabel"),
      danger: true,
    });
    if (ok) {
      logout();
    }
  };
}
