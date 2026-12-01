import { ConfirmDialog, ConfirmDialogProps } from "./ConfirmDialog";

type ConfirmDeleteDialogProps = Omit<ConfirmDialogProps, "title" | "confirmLabel"> & { title?: string };

export function ConfirmDeleteDialog({ title = "Hapus data", ...props }: ConfirmDeleteDialogProps) {
  return <ConfirmDialog {...props} title={title} confirmLabel="Hapus" />;
}
