import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { todayInAppZone } from "@/lib/time";
import { RenunganCalendarScreen } from "@/screens/RenunganCalendarScreen";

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
