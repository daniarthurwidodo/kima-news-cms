import type { ComponentProps } from "react";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

type LabelledInputProps = Omit<ComponentProps<typeof Input>, "id" | "onChange"> & {
  name: string;
  label: string;
  errorMessage?: string;
  onValueChange: (value: string) => void;
};

export function LabelledInput({ name, label, errorMessage, onValueChange, ...inputProps }: LabelledInputProps) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name} className="text-xs font-semibold">{label}</Label>
      <Input {...inputProps} id={name} name={name} className="h-11 bg-card" aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined} onChange={(event) => onValueChange(event.target.value)} />
      {errorMessage && <p id={errorId} className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
}
