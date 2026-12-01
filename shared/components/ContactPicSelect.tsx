import { LabelledSelect } from "@/shared/components/LabelledSelect";
import { useContactOptions } from "@/shared/hooks/useContactOptions";
import type { ContactOption } from "@/shared/models/contactOption";

const PIC_LABEL = "PIC";
const PIC_PLACEHOLDER = "Pilih PIC";
const LOADING_PLACEHOLDER = "Memuat kontak…";
const MESSAGE_SEPARATOR = ". ";

type ContactPicSelectProps = {
  name: string;
  value: string;
  fieldError?: string;
  onValueChange: (value: string) => void;
};

const toPicOption = (contact: ContactOption) => ({ value: contact.id, label: `${contact.name} — ${contact.role}` });

/** PIC picker for komsel (04 §6) and persembahan (05 §6): every live contact, listed or not. */
export function ContactPicSelect({ name, value, fieldError, onValueChange }: ContactPicSelectProps) {
  const { options, errorMessage, isLoading } = useContactOptions();
  const messages = [errorMessage, fieldError].filter(Boolean);
  return (
    <LabelledSelect name={name} label={PIC_LABEL} value={value} options={options.map(toPicOption)}
      placeholder={isLoading ? LOADING_PLACEHOLDER : PIC_PLACEHOLDER} isLoading={isLoading}
      errorMessage={messages.length > 0 ? messages.join(MESSAGE_SEPARATOR) : undefined} onValueChange={onValueChange} />
  );
}
