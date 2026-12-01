import { useState } from "react";
import { toast } from "sonner";
import {
  PRAYER_REQUESTS_ENDPOINT,
  removePrayerRequest,
  updatePrayerRequestStatus,
} from "@/features/prayerRequests/data/prayerRequestsApiClient";
import { PRAYER_STATUS, PrayerRequest, PrayerStatus } from "@/features/prayerRequests/models/prayerRequest";
import { ApiError } from "@/shared/data/apiClient";
import { usePagedList } from "@/shared/hooks/usePagedList";

const NOT_FOUND_STATUS = 404;
const NOT_FOUND_MESSAGE = "Data tidak ditemukan";
const ACTION_FAILED_MESSAGE = "Gagal menyimpan perubahan";

function errorMessageOf(error: unknown): string {
  if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) return NOT_FOUND_MESSAGE;
  return error instanceof Error ? error.message : ACTION_FAILED_MESSAGE;
}

const otherStatus = (status: PrayerStatus) =>
  status === PRAYER_STATUS.NEW ? PRAYER_STATUS.PRAYED : PRAYER_STATUS.NEW;

export function usePrayerRequests() {
  const [statusFilter, setStatusFilter] = useState<PrayerStatus | undefined>();
  const list = usePagedList<PrayerRequest>(PRAYER_REQUESTS_ENDPOINT, { status: statusFilter });
  const [selected, setSelected] = useState<PrayerRequest | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PrayerRequest | null>(null);

  // Every action reloads, so a row someone else changed or deleted is shown as it is now.
  async function runAction(action: () => Promise<unknown>, successMessage: string) {
    try {
      await action();
      toast.success(successMessage);
    } catch (error) {
      toast.error(errorMessageOf(error));
    } finally {
      list.reload();
    }
  }

  const changeFilter = (status: PrayerStatus | undefined) => {
    setStatusFilter(status);
    list.setPage(1);
  };
  const toggleStatus = (request: PrayerRequest) =>
    runAction(() => updatePrayerRequestStatus(request.id, otherStatus(request.status)), "Status diperbarui");
  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setPendingDelete(null);
    await runAction(() => removePrayerRequest(id), "Prayer request dihapus");
  };

  return {
    list, statusFilter, changeFilter, toggleStatus,
    selected, select: setSelected,
    pendingDelete, askDelete: setPendingDelete, confirmDelete,
  };
}
