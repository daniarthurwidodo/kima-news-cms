import { Label } from "@/shared/components/ui/label";

export type SelectOption = { value: string; label: string };

type LabelledSelectProps = {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  errorMessage?: string;
  isLoading?: boolean;
  onValueChange: (value: string) => void;
};

const SELECT_CLASSES =
  "h-11 w-full rounded-lg border border-input bg-card px-2.5 text-base outline-none focus-visible:border-ring " +
  "focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 " +
  "aria-invalid:ring-destructive/20 md:text-sm";

export function LabelledSelect(props: LabelledSelectProps) {
  const { name, label, placeholder, options, errorMessage, isLoading = false, onValueChange, value } = props;
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name} className="text-xs font-semibold">{label}</Label>
      <select id={name} name={name} value={value} className={SELECT_CLASSES} aria-invalid={Boolean(errorMessage)}
        disabled={isLoading} aria-busy={isLoading || undefined}
        aria-describedby={errorMessage ? errorId : undefined} onChange={(event) => onValueChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {errorMessage && <p id={errorId} className="text-xs text-destructive">{errorMessage}</p>}
    </div>
  );
}
