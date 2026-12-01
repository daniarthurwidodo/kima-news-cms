import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import type { useLogin } from "@/features/auth/hooks/useLogin";
import { LabelledInput } from "@/shared/components/LabelledInput";

export function LoginForm({ login }: { login: ReturnType<typeof useLogin> }) {
  const { form, fieldErrors, errorMessage, isSubmitting, setField, submit } = login;
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold">Kima News CMS</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" noValidate onSubmit={(event) => { event.preventDefault(); submit(); }}>
          <LabelledInput name="email" label="Email" type="email" autoComplete="username" value={form.email}
            errorMessage={fieldErrors.email} onValueChange={(value) => setField("email", value)} />
          <LabelledInput name="password" label="Password" type="password" autoComplete="current-password" value={form.password}
            errorMessage={fieldErrors.password} onValueChange={(value) => setField("password", value)} />
          {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
          <Button type="submit" className="h-12 text-base font-bold" disabled={isSubmitting}>
            {isSubmitting ? "Memproses…" : "Masuk"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
