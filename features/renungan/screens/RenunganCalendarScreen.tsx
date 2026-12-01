"use client";

import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale/id";
import { useState } from "react";
import { MonthCalendar } from "@/features/renungan/components/MonthCalendar";
import { RenunganSheet } from "@/features/renungan/components/RenunganSheet";
import { useRenunganMonth } from "@/features/renungan/hooks/useRenunganMonth";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";

const ISO_DATE_FORMAT = "yyyy-MM-dd";
const DATE_LABEL_FORMAT = "EEEE, d MMMM yyyy";

export function RenunganCalendarScreen({ today }: { today: string }) {
  const { month, setMonth, items, isLoading, errorMessage, reload } = useRenunganMonth(today);
  const [selectedDate, setSelectedDate] = useState(() => parseISO(today));
  const [openDate, setOpenDate] = useState<string | null>(null);

  const open = (date: Date) => {
    setSelectedDate(date);
    setOpenDate(format(date, ISO_DATE_FORMAT));
  };

  return (
    <>
      <PageHeader title="Renungan" />
      {errorMessage && <LoadError message={errorMessage} onRetry={reload} />}
      <MonthCalendar todayDate={parseISO(today)} month={month} onMonthChange={setMonth} selectedDate={selectedDate}
        markedDates={items.map((item) => parseISO(item.date))} isLoading={isLoading || Boolean(errorMessage)}
        onSelectDate={open} />
      {openDate && (
        <RenunganSheet key={openDate} date={openDate}
          dateLabel={format(parseISO(openDate), DATE_LABEL_FORMAT, { locale: id })}
          existing={items.find((item) => item.date === openDate)} onClose={() => setOpenDate(null)}
          onSaved={() => { setOpenDate(null); reload(); }} />
      )}
    </>
  );
}
