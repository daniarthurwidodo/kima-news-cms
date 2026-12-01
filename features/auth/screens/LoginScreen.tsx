"use client";

import { LoginForm } from "@/features/auth/components/LoginForm";
import { useLogin } from "@/features/auth/hooks/useLogin";

export function LoginScreen() {
  const login = useLogin();
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <LoginForm login={login} />
    </main>
  );
}
