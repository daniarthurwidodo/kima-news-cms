import { useResourceForm } from "@/features/resources/hooks/useResourceForm";
import type { Resource, ResourceType } from "@/features/resources/models/resource";
import { EntitySheet } from "@/shared/components/EntitySheet";
import { ResourceForm } from "./ResourceForm";

type ResourceSheetProps = {
  type: ResourceType;
  existing?: Resource;
  onClose: () => void;
  onSaved: () => void;
};

export function ResourceSheet({ type, existing, onClose, onSaved }: ResourceSheetProps) {
  const editor = useResourceForm({ type, existing, onDone: onSaved });

  return (
    <EntitySheet isOpen title={existing ? "Ubah konten" : "Tambah konten"} isSaving={editor.isSaving}
      onClose={onClose} onSubmit={editor.save}>
      <ResourceForm editor={editor} />
    </EntitySheet>
  );
}
