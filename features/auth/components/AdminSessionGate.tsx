"use client";

import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useSession } from "@/features/auth/hooks/useSession";

export function AdminSessionGate({ children }: { children: ReactNode }) {
  const { email, errorMessage, retry } = useSession();

  if (errorMessage) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p className="text-destructive">{errorMessage}</p>
        <Button onClick={retry}>Coba lagi</Button>
      </div>
    );
  }
  if (!email) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
  return children;
}
