import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { todayInAppZone } from "@/shared/lib/time";
import { RenunganCalendarScreen } from "@/features/renungan/screens/RenunganCalendarScreen";

async function TodayRenunganCalendar() {
  // "Today" must be computed per request, not frozen at build time.
  await connection();
  return <RenunganCalendarScreen today={todayInAppZone()} />;
}

export default function RenunganPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <TodayRenunganCalendar />
    </Suspense>
  );
}
