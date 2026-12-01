import type { PersembahanForm as PersembahanFormState, usePersembahanForm } from "@/features/persembahan/hooks/usePersembahanForm";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { LabelledSelect } from "@/shared/components/LabelledSelect";
import { useContactOptions } from "@/shared/hooks/useContactOptions";
import type { ContactOption } from "@/shared/models/contactOption";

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

const toPicOption = (contact: ContactOption) => ({ value: contact.id, label: `${contact.name} — ${contact.role}` });

function TextFields({ fields, editor }: { fields: TextField[]; editor: Editor }) {
  const { form, fieldErrors, setField } = editor;
  return fields.map(({ name, label, placeholder, type }) => (
    <LabelledInput key={name} name={name} label={label} placeholder={placeholder} type={type} value={form[name]}
      errorMessage={fieldErrors[name]} onValueChange={(value) => setField(name, value)} />
  ));
}

function PicSelect({ editor }: { editor: Editor }) {
  const { options, errorMessage } = useContactOptions();
  const { form, fieldErrors, setField } = editor;
  return (
    <LabelledSelect name={PIC_FIELD} label="PIC" placeholder="Pilih kontak" value={form.picContactId}
      options={options.map(toPicOption)} errorMessage={fieldErrors[PIC_FIELD] ?? errorMessage ?? undefined}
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
