import type { PersembahanForm as PersembahanFormState, usePersembahanForm } from "@/features/persembahan/hooks/usePersembahanForm";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { ContactPicSelect } from "@/shared/components/ContactPicSelect";

type Editor = ReturnType<typeof usePersembahanForm>;
type TextField = { name: Exclude<keyof PersembahanFormState, "picContactId">; label: string; placeholder?: string; type?: string };

const PIC_FIELD = "picContactId";
const DETAIL_FIELDS: TextField[] = [
  { name: "jenis", label: "Jenis persembahan", placeholder: "Persepuluhan" },
  { name: "bankName", label: "Nama bank", placeholder: "BCA" },
  { name: "accountNumber", label: "Nomor rekening", placeholder: "1234567890" },
  { name: "accountHolder", label: "Atas nama" },
];
const ORDER_FIELDS: TextField[] = [{ name: "sortOrder", label: "Urutan", type: "number" }];

function TextFields({ fields, editor }: { fields: TextField[]; editor: Editor }) {
  const { form, fieldErrors, setField } = editor;
  return fields.map(({ name, label, placeholder, type }) => (
    <LabelledInput key={name} name={name} label={label} placeholder={placeholder} type={type} value={form[name]}
      errorMessage={fieldErrors[name]} onValueChange={(value) => setField(name, value)} />
  ));
}

function PicSelect({ editor }: { editor: Editor }) {
  const { form, fieldErrors, setField } = editor;
  return (
    <ContactPicSelect name={PIC_FIELD} value={form.picContactId} fieldError={fieldErrors[PIC_FIELD]}
      onValueChange={(value) => setField(PIC_FIELD, value)} />
  );
}

export function PersembahanForm({ editor }: { editor: Editor }) {
  return (
    <>
      <TextFields fields={DETAIL_FIELDS} editor={editor} />
      <PicSelect editor={editor} />
      <TextFields fields={ORDER_FIELDS} editor={editor} />
    </>
  );
}
