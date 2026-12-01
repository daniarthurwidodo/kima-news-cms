import { useContactForm } from "@/features/contacts/hooks/useContactForm";
import type { Contact } from "@/features/contacts/models/contact";
import { EntitySheet } from "@/shared/components/EntitySheet";
import { ContactForm } from "./ContactForm";

type ContactSheetProps = { existing?: Contact; onClose: () => void; onSaved: () => void };

export function ContactSheet({ existing, onClose, onSaved }: ContactSheetProps) {
  const editor = useContactForm({ existing, onDone: onSaved });

  return (
    <EntitySheet isOpen title={existing ? "Ubah kontak" : "Tambah kontak"} isSaving={editor.isSaving}
      onClose={onClose} onSubmit={editor.save}>
      <ContactForm editor={editor} />
    </EntitySheet>
  );
}
