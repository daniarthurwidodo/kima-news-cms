import { id } from "date-fns/locale/id";
import { Calendar } from "@/shared/components/ui/calendar";

type MonthCalendarProps = {
  todayDate: Date;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
};

const CALENDAR_LABELS = {
  labelPrevious: () => "Bulan sebelumnya",
  labelNext: () => "Bulan berikutnya",
};

const CALENDAR_CLASSES = {
  root: "w-full",
  day: "group/day relative h-20 flex-1 p-0.5 text-center select-none",
  today: "[&>button]:ring-2 [&>button]:ring-inset [&>button]:ring-brand-strong",
};

const CALENDAR_STYLE = [
  "w-full rounded-lg border bg-card p-4 shadow-xs [--cell-size:--spacing(10)]",
  "[&_button[data-day]]:aspect-auto [&_button[data-day]]:h-full",
  "[&_button[data-selected-single=true]]:bg-brand [&_button[data-selected-single=true]]:text-foreground",
].join(" ");

export function MonthCalendar({ todayDate, selectedDate, onSelectDate }: MonthCalendarProps) {
  return (
    <Calendar
      mode="single"
      required
      locale={id}
      labels={CALENDAR_LABELS}
      today={todayDate}
      defaultMonth={selectedDate}
      selected={selectedDate}
      onSelect={onSelectDate}
      classNames={CALENDAR_CLASSES}
      className={CALENDAR_STYLE}
    />
  );
}
