"use client";

import { format } from "date-fns";
import { id } from "date-fns/locale/id";
import { MonthCalendar } from "@/features/renungan/components/MonthCalendar";
import { PageHeader } from "@/shared/components/PageHeader";
import { useRenunganCalendar } from "@/features/renungan/hooks/useRenunganCalendar";

const SELECTED_DATE_FORMAT = "EEEE, d MMMM yyyy";

export function RenunganCalendarScreen({ today }: { today: string }) {
  const { todayDate, selectedDate, selectDate } = useRenunganCalendar(today);

  return (
    <>
      <PageHeader title="Renungan" />
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="flex-1">
          <MonthCalendar todayDate={todayDate} selectedDate={selectedDate} onSelectDate={selectDate} />
        </div>
        <section aria-live="polite" className="rounded-lg border bg-card p-4 shadow-xs xl:w-80">
          <h2 className="text-lg font-bold">{format(selectedDate, SELECTED_DATE_FORMAT, { locale: id })}</h2>
          <p className="mt-2 text-muted-foreground">Form renungan segera hadir.</p>
        </section>
      </div>
    </>
  );
}
