import type { ComponentProps } from "react";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";

type LabelledTextareaProps = Omit<ComponentProps<typeof Textarea>, "id" | "onChange"> & {
  name: string;
  label: string;
  errorMessage?: string;
  onValueChange: (value: string) => void;
};

export function LabelledTextarea({ name, label, errorMessage, onValueChange, ...textareaProps }: LabelledTextareaProps) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name} className="text-xs font-semibold">{label}</Label>
      <Textarea {...textareaProps} id={name} name={name} className="bg-card" aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined} onChange={(event) => onValueChange(event.target.value)} />
      {errorMessage && <p id={errorId} className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
}
