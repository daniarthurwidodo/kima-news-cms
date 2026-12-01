"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { KomselSheet } from "@/features/komsel/components/KomselSheet";
import { deleteKomsel, KOMSELS_ENDPOINT } from "@/features/komsel/data/komselApiClient";
import type { Komsel } from "@/features/komsel/models/komsel";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { DataTable, DataTableColumn } from "@/shared/components/DataTable";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { RowActions } from "@/shared/components/RowActions";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { usePagedList } from "@/shared/hooks/usePagedList";

const DELETE_FAILED_MESSAGE = "Gagal menghapus komsel";
const NO_PIC = "—";

type SheetState = { existing?: Komsel } | null;
type RowHandlers = { onEdit: (komsel: Komsel) => void; onDelete: (komsel: Komsel) => void };

function buildColumns({ onEdit, onDelete }: RowHandlers): DataTableColumn<Komsel>[] {
  return [
    { header: "Kode", cell: (komsel) => <span className="whitespace-nowrap font-mono">{komsel.code}</span> },
    { header: "Nama", cell: (komsel) => <span className="font-semibold">{komsel.name}</span> },
    { header: "PIC", cell: (komsel) => komsel.pic?.name ?? NO_PIC },
    { header: "Lokasi", cell: (komsel) => komsel.location },
    {
      header: "Aksi",
      cell: (komsel) => (
        <RowActions itemName={komsel.name} onEdit={() => onEdit(komsel)} onDelete={() => onDelete(komsel)} />
      ),
    },
  ];
}

export function KomselListScreen() {
  const list = usePagedList<Komsel>(KOMSELS_ENDPOINT);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [pendingDelete, setPendingDelete] = useState<Komsel | null>(null);
  const columns = buildColumns({ onEdit: (existing) => setSheet({ existing }), onDelete: setPendingDelete });

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    try {
      await deleteKomsel(target.id);
      toast.success("Komsel dihapus");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : DELETE_FAILED_MESSAGE);
    } finally {
      list.reload();
    }
  }

  function renderList() {
    if (list.errorMessage) return <LoadError message={list.errorMessage} onRetry={list.reload} />;
    if (list.isLoading && list.items.length === 0) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
    return (
      <DataTable columns={columns} rows={list.items} getRowKey={(komsel) => komsel.id} emptyMessage="Belum ada komsel"
        search={{ value: list.search, onSearch: list.setSearch }}
        pagination={list.meta && { meta: list.meta, onPageChange: list.setPage }} />
    );
  }

  return (
    <>
      <PageHeader title="Komsel" action={<Button onClick={() => setSheet({})}><Plus />Tambah</Button>} />
      {renderList()}
      {sheet && (
        <KomselSheet existing={sheet.existing} onClose={() => setSheet(null)}
          onSaved={() => { setSheet(null); list.reload(); }} />
      )}
      <ConfirmDeleteDialog isOpen={Boolean(pendingDelete)} description={`"${pendingDelete?.name ?? ""}" akan dihapus dari daftar.`}
        onClose={() => setPendingDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
