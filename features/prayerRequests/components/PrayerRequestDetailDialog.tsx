import type { PrayerRequest } from "@/features/prayerRequests/models/prayerRequest";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { formatDateTime } from "@/shared/lib/time";

type PrayerRequestDetailDialogProps = { request: PrayerRequest | null; onClose: () => void };

export function PrayerRequestDetailDialog({ request, onClose }: PrayerRequestDetailDialogProps) {
  return (
    <Dialog open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{request?.judul}</DialogTitle>
          <DialogDescription>{request && formatDateTime(request.createdAt)}</DialogDescription>
        </DialogHeader>
        <p className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap">{request?.deskripsi}</p>
      </DialogContent>
    </Dialog>
  );
}
