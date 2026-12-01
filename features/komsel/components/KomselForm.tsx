import type { KomselForm as KomselFormState, useKomselForm } from "@/features/komsel/hooks/useKomselForm";
import { MAX_CODE_LENGTH, MAX_LOCATION_LENGTH, MAX_NAME_LENGTH } from "@/features/komsel/models/komsel";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { ContactPicSelect } from "@/shared/components/ContactPicSelect";

type TextField = { name: Exclude<keyof KomselFormState, "picContactId">; label: string; maxLength: number; placeholder?: string };

const IDENTITY_FIELDS: TextField[] = [
  { name: "code", label: "Kode", maxLength: MAX_CODE_LENGTH, placeholder: "KS-01" },
  { name: "name", label: "Nama", maxLength: MAX_NAME_LENGTH },
];
const LOCATION_FIELD: TextField = { name: "location", label: "Lokasi", maxLength: MAX_LOCATION_LENGTH };

export function KomselForm({ editor }: { editor: ReturnType<typeof useKomselForm> }) {
  const { form, fieldErrors, setField } = editor;
  const renderInput = ({ name, ...inputProps }: TextField) => (
    <LabelledInput key={name} name={name} {...inputProps} value={form[name]} errorMessage={fieldErrors[name]}
      onValueChange={(value) => setField(name, value)} />
  );

  return (
    <>
      {IDENTITY_FIELDS.map(renderInput)}
      <ContactPicSelect name="picContactId" value={form.picContactId} fieldError={fieldErrors.picContactId}
        onValueChange={(value) => setField("picContactId", value)} />
      {renderInput(LOCATION_FIELD)}
    </>
  );
}
