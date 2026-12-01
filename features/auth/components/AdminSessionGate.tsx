"use client";

import type { ReactNode } from "react";
import { LoadError } from "@/shared/components/LoadError";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useSession } from "@/features/auth/hooks/useSession";

export function AdminSessionGate({ children }: { children: ReactNode }) {
  const { email, errorMessage, retry } = useSession();

  if (errorMessage) return <LoadError message={errorMessage} onRetry={retry} />;
  if (!email) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
  return children;
}
