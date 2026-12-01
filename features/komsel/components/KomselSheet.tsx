import { useKomselForm } from "@/features/komsel/hooks/useKomselForm";
import type { Komsel } from "@/features/komsel/models/komsel";
import { EntitySheet } from "@/shared/components/EntitySheet";
import { KomselForm } from "./KomselForm";

type KomselSheetProps = { existing?: Komsel; onClose: () => void; onSaved: () => void };

export function KomselSheet({ existing, onClose, onSaved }: KomselSheetProps) {
  const editor = useKomselForm({ existing, onDone: onSaved });

  return (
    <EntitySheet isOpen title={existing ? "Ubah komsel" : "Tambah komsel"} isSaving={editor.isSaving}
      onClose={onClose} onSubmit={editor.save}>
      <KomselForm editor={editor} />
    </EntitySheet>
  );
}
