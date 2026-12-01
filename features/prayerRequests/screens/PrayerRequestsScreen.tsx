"use client";

import { PrayerRequestDetailDialog } from "@/features/prayerRequests/components/PrayerRequestDetailDialog";
import { PrayerRequestTable } from "@/features/prayerRequests/components/PrayerRequestTable";
import { StatusFilterTabs } from "@/features/prayerRequests/components/StatusFilterTabs";
import { usePrayerRequests } from "@/features/prayerRequests/hooks/usePrayerRequests";
import { ConfirmDeleteDialog } from "@/shared/components/ConfirmDeleteDialog";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { Skeleton } from "@/shared/components/ui/skeleton";

function RequestList({ state }: { state: ReturnType<typeof usePrayerRequests> }) {
  const { list, select, toggleStatus, askDelete } = state;
  if (list.errorMessage) return <LoadError message={list.errorMessage} onRetry={list.reload} />;
  if (list.isLoading && list.items.length === 0) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
  return (
    <PrayerRequestTable requests={list.items} meta={list.meta} onPageChange={list.setPage}
      onOpen={select} onToggleStatus={toggleStatus} onDelete={askDelete} />
  );
}

export function PrayerRequestsScreen() {
  const state = usePrayerRequests();
  const { statusFilter, changeFilter, selected, select, pendingDelete, askDelete, confirmDelete } = state;
  return (
    <>
      <PageHeader title="Prayer Requests" />
      <div className="flex flex-col gap-3">
        <StatusFilterTabs value={statusFilter} onChange={changeFilter} />
        <RequestList state={state} />
      </div>
      <PrayerRequestDetailDialog request={selected} onClose={() => select(null)} />
      <ConfirmDeleteDialog isOpen={Boolean(pendingDelete)} title="Hapus prayer request?"
        description={`"${pendingDelete?.judul ?? ""}" akan dihapus dari daftar.`}
        onClose={() => askDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
