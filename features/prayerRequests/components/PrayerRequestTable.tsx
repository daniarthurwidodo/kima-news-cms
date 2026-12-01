import { Trash } from "lucide-react";
import {
  PRAYER_STATUS,
  PRAYER_STATUS_LABEL,
  PrayerRequest,
} from "@/features/prayerRequests/models/prayerRequest";
import { DataTable, DataTableColumn } from "@/shared/components/DataTable";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import type { PageMeta } from "@/shared/lib/http";
import { formatDateTime } from "@/shared/lib/time";

type PrayerRequestTableProps = {
  requests: PrayerRequest[];
  meta?: PageMeta;
  onPageChange: (page: number) => void;
  onOpen: (request: PrayerRequest) => void;
  onToggleStatus: (request: PrayerRequest) => void;
  onDelete: (request: PrayerRequest) => void;
};

const toggleLabel = (request: PrayerRequest) =>
  request.status === PRAYER_STATUS.NEW ? "Tandai sudah didoakan" : "Tandai baru";

function buildColumns(props: PrayerRequestTableProps): DataTableColumn<PrayerRequest>[] {
  return [
    { header: "Tanggal", cell: (request) => <span className="whitespace-nowrap">{formatDateTime(request.createdAt)}</span> },
    { header: "Judul", cell: (request) => <span className="font-semibold">{request.judul}</span> },
    {
      header: "Deskripsi",
      cell: (request) => (
        <button type="button" className="line-clamp-2 max-w-md text-left whitespace-normal hover:underline"
          onClick={() => props.onOpen(request)}>
          {request.deskripsi}
        </button>
      ),
    },
    {
      header: "Status",
      cell: (request) => (
        <Badge variant={request.status === PRAYER_STATUS.NEW ? "default" : "secondary"}>
          {PRAYER_STATUS_LABEL[request.status]}
        </Badge>
      ),
    },
    {
      header: "Aksi",
      cell: (request) => (
        <div className="flex justify-end gap-1">
          <Button variant="outline" size="sm" aria-label={`${toggleLabel(request)}: ${request.judul}`}
            onClick={() => props.onToggleStatus(request)}>
            {toggleLabel(request)}
          </Button>
          <Button variant="ghost" size="icon" className="size-11 text-destructive" aria-label={`Hapus ${request.judul}`}
            onClick={() => props.onDelete(request)}>
            <Trash aria-hidden />
          </Button>
        </div>
      ),
    },
  ];
}

export function PrayerRequestTable(props: PrayerRequestTableProps) {
  const { requests, meta, onPageChange } = props;
  return (
    <DataTable columns={buildColumns(props)} rows={requests} getRowKey={(request) => request.id}
      emptyMessage="Belum ada prayer request" pagination={meta && { meta, onPageChange }} />
  );
}
