import { Suspense } from "react";
import { LoginScreen } from "@/features/auth/screens/LoginScreen";

// Suspense: the screen reads the `next` search parameter.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginScreen />
    </Suspense>
  );
}
