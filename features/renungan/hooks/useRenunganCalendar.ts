import { parseISO } from "date-fns";
import { useState } from "react";

export function useRenunganCalendar(today: string) {
  const todayDate = parseISO(today);
  const [selectedDate, setSelectedDate] = useState(todayDate);
  return { todayDate, selectedDate, selectDate: setSelectedDate };
}
