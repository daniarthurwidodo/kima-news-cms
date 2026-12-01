"use client";

import { useState } from "react";
import { toast } from "sonner";
import { deleteResource, RESOURCES_ENDPOINT } from "@/features/resources/data/resourceApiClient";
import { RESOURCE_TYPE, Resource, ResourceType } from "@/features/resources/models/resource";
import { ResourceSheet } from "@/features/resources/components/ResourceSheet";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { DataTable, DataTableColumn } from "@/shared/components/DataTable";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { RowActions } from "@/shared/components/RowActions";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { usePagedList } from "@/shared/hooks/usePagedList";
import { formatDate } from "@/shared/lib/time";

const TITLES: Record<ResourceType, string> = {
  [RESOURCE_TYPE.WARTA]: "Warta",
  [RESOURCE_TYPE.KOTBAH]: "Kotbah",
};
const DELETE_FAILED_MESSAGE = "Gagal menghapus konten";

type SheetState = { existing?: Resource } | null;

export function ResourceListScreen({ type }: { type: ResourceType }) {
  const list = usePagedList<Resource>(RESOURCES_ENDPOINT, { type });
  const [sheet, setSheet] = useState<SheetState>(null);
  const [pendingDelete, setPendingDelete] = useState<Resource | null>(null);
  const title = TITLES[type];

  async function confirmDelete() {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    try {
      await deleteResource(target.id);
      toast.success("Konten dihapus");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : DELETE_FAILED_MESSAGE);
    } finally {
      list.reload();
    }
  }

  const columns: DataTableColumn<Resource>[] = [
    { header: "Tanggal", cell: (resource) => <span className="whitespace-nowrap">{formatDate(resource.tanggal)}</span> },
    { header: "Judul", cell: (resource) => <span className="font-semibold">{resource.judul}</span> },
    {
      header: "YouTube",
      cell: (resource) => (
        <a href={resource.youtubeUrl} target="_blank" rel="noreferrer" className="underline">
          Tonton
        </a>
      ),
    },
    {
      header: "Aksi",
      cell: (resource) => (
        <RowActions itemName={resource.judul} onEdit={() => setSheet({ existing: resource })}
          onDelete={() => setPendingDelete(resource)} />
      ),
    },
  ];

  function renderList() {
    if (list.errorMessage) return <LoadError message={list.errorMessage} onRetry={list.reload} />;
    if (list.isLoading && list.items.length === 0) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
    return (
      <DataTable columns={columns} rows={list.items} getRowKey={(resource) => resource.id}
        emptyMessage={`Belum ada ${title.toLowerCase()}`}
        search={{ value: list.search, onSearch: list.setSearch }}
        pagination={list.meta && { meta: list.meta, onPageChange: list.setPage }} />
    );
  }

  return (
    <>
      <PageHeader title={title} action={<Button onClick={() => setSheet({})}>Tambah</Button>} />
      {renderList()}
      {sheet && (
        <ResourceSheet type={type} existing={sheet.existing} onClose={() => setSheet(null)}
          onSaved={() => { setSheet(null); list.reload(); }} />
      )}
      <ConfirmDeleteDialog isOpen={Boolean(pendingDelete)} description={`"${pendingDelete?.judul ?? ""}" akan dihapus dari daftar.`}
        onClose={() => setPendingDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
