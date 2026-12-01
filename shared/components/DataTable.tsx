import type { ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import type { PageMeta } from "@/shared/lib/http";

export type DataTableColumn<Row> = { header: string; cell: (row: Row) => ReactNode };

type DataTableProps<Row> = {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  emptyMessage?: string;
  search?: { value: string; onSearch: (value: string) => void };
  pagination?: { meta: PageMeta; onPageChange: (page: number) => void };
};

function Pagination({ meta, onPageChange }: NonNullable<DataTableProps<unknown>["pagination"]>) {
  const pageCount = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  return (
    <div className="flex items-center justify-end gap-3 text-xs font-semibold text-muted-foreground">
      <span>
        Halaman {meta.page} dari {pageCount}
      </span>
      <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>
        Sebelumnya
      </Button>
      <Button variant="outline" size="sm" disabled={meta.page >= pageCount} onClick={() => onPageChange(meta.page + 1)}>
        Berikutnya
      </Button>
    </div>
  );
}

function DataRows<Row>({ columns, rows, getRowKey, emptyMessage = "Belum ada data" }: DataTableProps<Row>) {
  if (rows.length === 0) {
    return (
      <TableRow>
        <TableCell colSpan={columns.length} className="py-8 text-center text-muted-foreground">
          {emptyMessage}
        </TableCell>
      </TableRow>
    );
  }
  return rows.map((row) => (
    <TableRow key={getRowKey(row)}>
      {columns.map((column) => (
        <TableCell key={column.header}>{column.cell(row)}</TableCell>
      ))}
    </TableRow>
  ));
}

export function DataTable<Row>(props: DataTableProps<Row>) {
  const { columns, search, pagination } = props;
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-xs">
      {search && (
        <Input type="search" aria-label="Cari" placeholder="Cari…" className="max-w-xs" value={search.value}
          onChange={(event) => search.onSearch(event.target.value)} />
      )}
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <DataRows {...props} />
        </TableBody>
      </Table>
      {pagination && <Pagination {...pagination} />}
    </div>
  );
}
