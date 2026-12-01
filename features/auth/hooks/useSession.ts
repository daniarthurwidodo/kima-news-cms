import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { loginPathFor } from "@/shared/models/navigation";

type Session = { email: string | null; errorMessage: string | null };

const SESSION_ENDPOINT = "/api/v1/auth/me";
const SESSION_FAILED_MESSAGE = "Gagal memeriksa sesi";
const UNAUTHORIZED_STATUS = 401;
const PENDING: Session = { email: null, errorMessage: null };

export function useSession() {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState(PENDING);
  const [attempt, setAttempt] = useState(0);

  const handleFailure = useCallback(
    (error: unknown) => {
      // Stay in the loading state while redirecting, so no "denied" screen flashes.
      if (error instanceof ApiError && error.status === UNAUTHORIZED_STATUS) return router.replace(loginPathFor(pathname));
      setSession({ email: null, errorMessage: error instanceof Error ? error.message : SESSION_FAILED_MESSAGE });
    },
    [router, pathname],
  );

  useEffect(() => {
    async function checkSession() {
      try {
        const body = await apiRequest<{ email: string }>(SESSION_ENDPOINT);
        setSession({ email: body?.data.email ?? null, errorMessage: null });
      } catch (error) {
        handleFailure(error);
      }
    }
    checkSession();
  }, [attempt, handleFailure]);

  const retry = () => {
    setSession(PENDING);
    setAttempt((current) => current + 1);
  };
  return { ...session, retry };
}
