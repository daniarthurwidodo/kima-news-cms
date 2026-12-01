import type { Persembahan } from "@/features/persembahan/models/persembahan";
import type { DataTableColumn } from "@/shared/components/DataTable";
import { RowActions } from "@/shared/components/RowActions";
import { formatPhone } from "@/shared/lib/phone";

type RowHandlers = { onEdit: (item: Persembahan) => void; onDelete: (item: Persembahan) => void };

export function persembahanColumns({ onEdit, onDelete }: RowHandlers): DataTableColumn<Persembahan>[] {
  return [
    { header: "Jenis", cell: (item) => <span className="font-semibold">{item.jenis}</span> },
    { header: "Bank", cell: (item) => item.bankName },
    { header: "No Rek", cell: (item) => <span className="font-mono">{item.accountNumber}</span> },
    { header: "Atas Nama", cell: (item) => item.accountHolder },
    { header: "PIC", cell: (item) => item.pic },
    { header: "No PIC", cell: (item) => <span className="whitespace-nowrap">{formatPhone(item.picPhone)}</span> },
    { header: "Urutan", cell: (item) => item.sortOrder },
    {
      header: "Aksi",
      cell: (item) => <RowActions itemName={item.jenis} onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />,
    },
  ];
}
