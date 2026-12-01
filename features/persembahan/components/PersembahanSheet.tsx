import { usePersembahanForm } from "@/features/persembahan/hooks/usePersembahanForm";
import type { Persembahan } from "@/features/persembahan/models/persembahan";
import { EntitySheet } from "@/shared/components/EntitySheet";
import { PersembahanForm } from "./PersembahanForm";

type PersembahanSheetProps = { existing?: Persembahan; onClose: () => void; onSaved: () => void };

export function PersembahanSheet({ existing, onClose, onSaved }: PersembahanSheetProps) {
  const editor = usePersembahanForm({ existing, onDone: onSaved });

  return (
    <EntitySheet isOpen title={existing ? "Ubah persembahan" : "Tambah persembahan"} isSaving={editor.isSaving}
      onClose={onClose} onSubmit={editor.save}>
      <PersembahanForm editor={editor} />
    </EntitySheet>
  );
}
