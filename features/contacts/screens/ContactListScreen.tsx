"use client";

import { useState } from "react";
import { ContactSheet } from "@/features/contacts/components/ContactSheet";
import { ContactThumbnail } from "@/features/contacts/components/ContactThumbnail";
import { CONTACTS_ENDPOINT } from "@/features/contacts/data/contactApiClient";
import { useContactDelete } from "@/features/contacts/hooks/useContactDelete";
import type { Contact } from "@/features/contacts/models/contact";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { DataTable, DataTableColumn } from "@/shared/components/DataTable";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { RowActions } from "@/shared/components/RowActions";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { usePagedList } from "@/shared/hooks/usePagedList";
import { formatPhone } from "@/shared/lib/phone";

type SheetState = { existing?: Contact } | null;
const LISTED_LABEL = "Ya";
const HIDDEN_LABEL = "Tidak";

type RowHandlers = { onEdit: (contact: Contact) => void; onDelete: (contact: Contact) => void };

function contactColumns({ onEdit, onDelete }: RowHandlers): DataTableColumn<Contact>[] {
  return [
    { header: "Foto", cell: (contact) => <ContactThumbnail contact={contact} /> },
    { header: "Nama", cell: (contact) => <span className="font-semibold">{contact.name}</span> },
    { header: "Peran", cell: (contact) => contact.role },
    { header: "No HP", cell: (contact) => <span className="whitespace-nowrap">{formatPhone(contact.mobileNumber)}</span> },
    { header: "Urutan", cell: (contact) => contact.sortOrder },
    {
      header: "Tampil",
      cell: (contact) => (
        <Badge variant={contact.isListed ? "default" : "secondary"}>{contact.isListed ? LISTED_LABEL : HIDDEN_LABEL}</Badge>
      ),
    },
    {
      header: "Aksi",
      cell: (contact) => (
        <RowActions itemName={contact.name} onEdit={() => onEdit(contact)} onDelete={() => onDelete(contact)} />
      ),
    },
  ];
}

export function ContactListScreen() {
  const list = usePagedList<Contact>(CONTACTS_ENDPOINT);
  const [sheet, setSheet] = useState<SheetState>(null);
  const deletion = useContactDelete(list.reload);
  const columns = contactColumns({ onEdit: (existing) => setSheet({ existing }), onDelete: deletion.askToDelete });

  function renderList() {
    if (list.errorMessage) return <LoadError message={list.errorMessage} onRetry={list.reload} />;
    if (list.isLoading && list.items.length === 0) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
    return (
      <DataTable columns={columns} rows={list.items} getRowKey={(contact) => contact.id}
        emptyMessage="Belum ada kontak" search={{ value: list.search, onSearch: list.setSearch }}
        pagination={list.meta && { meta: list.meta, onPageChange: list.setPage }} />
    );
  }

  return (
    <>
      <PageHeader title="Contacts" action={<Button onClick={() => setSheet({})}>Tambah</Button>} />
      {renderList()}
      {sheet && (
        <ContactSheet existing={sheet.existing} onClose={() => setSheet(null)}
          onSaved={() => { setSheet(null); list.reload(); }} />
      )}
      <ConfirmDeleteDialog isOpen={Boolean(deletion.pendingDelete)}
        description={`"${deletion.pendingDelete?.name ?? ""}" akan dihapus dari daftar.`}
        onClose={deletion.cancelDelete} onConfirm={deletion.confirmDelete} />
    </>
  );
}
