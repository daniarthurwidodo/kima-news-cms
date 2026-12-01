import { useState } from "react";
import { toast } from "sonner";
import { deleteContact } from "@/features/contacts/data/contactApiClient";
import type { Contact } from "@/features/contacts/models/contact";

const DELETE_FAILED_MESSAGE = "Gagal menghapus kontak";

/** Holds the contact awaiting confirmation; `onFinished` runs after the delete, also when it fails. */
export function useContactDelete(onFinished: () => void) {
  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null);

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    try {
      await deleteContact(target.id);
      toast.success("Kontak dihapus");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : DELETE_FAILED_MESSAGE);
    } finally {
      onFinished();
    }
  }

  return { pendingDelete, askToDelete: setPendingDelete, cancelDelete: () => setPendingDelete(null), confirmDelete };
}
