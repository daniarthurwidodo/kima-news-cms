import type { KomselForm as KomselFormState, useKomselForm } from "@/features/komsel/hooks/useKomselForm";
import {
  MAX_CODE_LENGTH, MAX_LOCATION_LENGTH, MAX_NAME_LENGTH, MAX_PIC_LENGTH,
} from "@/features/komsel/models/komsel";
import { LabelledInput } from "@/shared/components/LabelledInput";

const FIELDS: { name: keyof KomselFormState; label: string; maxLength: number; placeholder?: string }[] = [
  { name: "code", label: "Kode", maxLength: MAX_CODE_LENGTH, placeholder: "KS-01" },
  { name: "name", label: "Nama", maxLength: MAX_NAME_LENGTH },
  { name: "pic", label: "PIC", maxLength: MAX_PIC_LENGTH },
  { name: "location", label: "Lokasi", maxLength: MAX_LOCATION_LENGTH },
];

export function KomselForm({ editor }: { editor: ReturnType<typeof useKomselForm> }) {
  const { form, fieldErrors, setField } = editor;

  return FIELDS.map(({ name, ...inputProps }) => (
    <LabelledInput key={name} name={name} {...inputProps} value={form[name]} errorMessage={fieldErrors[name]}
      onValueChange={(value) => setField(name, value)} />
  ));
}
