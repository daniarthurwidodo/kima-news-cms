import { Pencil, Trash } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

type RowActionsProps = { itemName: string; onEdit: () => void; onDelete: () => void };

export function RowActions({ itemName, onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" className="size-11" aria-label={`Ubah ${itemName}`} onClick={onEdit}>
        <Pencil aria-hidden />
      </Button>
      <Button variant="ghost" size="icon" className="size-11 text-destructive" aria-label={`Hapus ${itemName}`}
        onClick={onDelete}>
        <Trash aria-hidden />
      </Button>
    </div>
  );
}
