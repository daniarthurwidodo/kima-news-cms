"use client";

import { useState } from "react";
import { toast } from "sonner";
import { persembahanColumns } from "@/features/persembahan/components/persembahanColumns";
import { PersembahanSheet } from "@/features/persembahan/components/PersembahanSheet";
import { deletePersembahan, PERSEMBAHANS_ENDPOINT } from "@/features/persembahan/data/persembahanApiClient";
import type { Persembahan } from "@/features/persembahan/models/persembahan";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { DataTable } from "@/shared/components/DataTable";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { usePagedList } from "@/shared/hooks/usePagedList";

const DELETE_FAILED_MESSAGE = "Gagal menghapus persembahan";

type SheetState = { existing?: Persembahan } | null;

async function removePersembahan(target: Persembahan) {
  try {
    await deletePersembahan(target.id);
    toast.success("Persembahan dihapus");
  } catch (error) {
    toast.error(error instanceof Error ? error.message : DELETE_FAILED_MESSAGE);
  }
}

export function PersembahanListScreen() {
  const list = usePagedList<Persembahan>(PERSEMBAHANS_ENDPOINT);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [pendingDelete, setPendingDelete] = useState<Persembahan | null>(null);
  const columns = persembahanColumns({ onEdit: (existing) => setSheet({ existing }), onDelete: setPendingDelete });

  async function confirmDelete() {
    if (!pendingDelete) return;
    setPendingDelete(null);
    await removePersembahan(pendingDelete);
    list.reload();
  }

  function renderList() {
    if (list.errorMessage) return <LoadError message={list.errorMessage} onRetry={list.reload} />;
    if (list.isLoading && list.items.length === 0) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
    return (
      <DataTable columns={columns} rows={list.items} getRowKey={(item) => item.id} emptyMessage="Belum ada persembahan"
        pagination={list.meta && { meta: list.meta, onPageChange: list.setPage }} />
    );
  }

  return (
    <>
      <PageHeader title="Persembahan" action={<Button onClick={() => setSheet({})}>Tambah</Button>} />
      {renderList()}
      {sheet && (
        <PersembahanSheet existing={sheet.existing} onClose={() => setSheet(null)}
          onSaved={() => { setSheet(null); list.reload(); }} />
      )}
      <ConfirmDeleteDialog isOpen={Boolean(pendingDelete)} description={`"${pendingDelete?.jenis ?? ""}" akan dihapus dari daftar.`}
        onClose={() => setPendingDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
