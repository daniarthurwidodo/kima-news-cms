import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/shared/data/apiClient";
import { LOGIN_PATH } from "@/shared/models/navigation";

const LOGOUT_ENDPOINT = "/api/v1/auth/logout";
const LOGOUT_FAILED_MESSAGE = "Gagal logout. Coba lagi.";

export function useLogout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function logout() {
    setIsLoggingOut(true);
    try {
      await apiRequest(LOGOUT_ENDPOINT, { method: "POST" });
      router.replace(LOGIN_PATH);
    } catch {
      toast.error(LOGOUT_FAILED_MESSAGE);
    } finally {
      setIsLoggingOut(false);
    }
  }

  return { logout, isLoggingOut };
}
