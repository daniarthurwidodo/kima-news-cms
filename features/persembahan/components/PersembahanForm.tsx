import type { PersembahanForm as PersembahanFormState, usePersembahanForm } from "@/features/persembahan/hooks/usePersembahanForm";
import { LabelledInput } from "@/shared/components/LabelledInput";

type FormField = { name: keyof PersembahanFormState; label: string; placeholder?: string; type?: string };

const FIELDS: FormField[] = [
  { name: "jenis", label: "Jenis persembahan", placeholder: "Persepuluhan" },
  { name: "bankName", label: "Nama bank", placeholder: "BCA" },
  { name: "accountNumber", label: "Nomor rekening", placeholder: "1234567890" },
  { name: "accountHolder", label: "Atas nama" },
  { name: "pic", label: "PIC" },
  { name: "picPhone", label: "No HP PIC", placeholder: "0812-3456-7890", type: "tel" },
  { name: "sortOrder", label: "Urutan", type: "number" },
];

export function PersembahanForm({ editor }: { editor: ReturnType<typeof usePersembahanForm> }) {
  const { form, fieldErrors, setField } = editor;

  return FIELDS.map(({ name, label, placeholder, type }) => (
    <LabelledInput key={name} name={name} label={label} placeholder={placeholder} type={type} value={form[name]}
      errorMessage={fieldErrors[name]} onValueChange={(value) => setField(name, value)} />
  ));
}
