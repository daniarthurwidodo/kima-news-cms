import { useState } from "react";
import { RenunganFields } from "@/features/renungan/components/RenunganFields";
import { useRenunganForm } from "@/features/renungan/hooks/useRenunganForm";
import type { Renungan } from "@/features/renungan/models/renungan";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { EntitySheet } from "@/shared/components/EntitySheet";
import { Button } from "@/shared/components/ui/button";

type RenunganSheetProps = {
  date: string;
  dateLabel: string;
  existing?: Renungan;
  onClose: () => void;
  onSaved: () => void;
};

export function RenunganSheet({ date, dateLabel, existing, onClose, onSaved }: RenunganSheetProps) {
  const editor = useRenunganForm({ date, existing, onDone: onSaved });
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <>
      <EntitySheet isOpen title={dateLabel} isSaving={editor.isSaving} onClose={onClose} onSubmit={editor.save}>
        <RenunganFields editor={editor} />
        {existing && (
          <Button type="button" variant="destructive" disabled={editor.isSaving} onClick={() => setIsConfirming(true)}>
            Hapus
          </Button>
        )}
      </EntitySheet>
      <ConfirmDeleteDialog isOpen={isConfirming} description={`Hapus renungan ${dateLabel}?`}
        onClose={() => setIsConfirming(false)}
        onConfirm={() => { setIsConfirming(false); editor.remove(); }} />
    </>
  );
}
