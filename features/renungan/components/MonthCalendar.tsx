import { id } from "date-fns/locale/id";
import { labelDayButton } from "react-day-picker";
import { Calendar } from "@/shared/components/ui/calendar";

type MonthCalendarProps = {
  todayDate: Date;
  month: Date;
  selectedDate: Date;
  markedDates: Date[];
  isLoading: boolean;
  onMonthChange: (month: Date) => void;
  onSelectDate: (date: Date) => void;
};

const MARKED_LABEL = "sudah ada renungan";

const CALENDAR_LABELS = {
  labelPrevious: () => "Bulan sebelumnya",
  labelNext: () => "Bulan berikutnya",
  labelDayButton: (...args: Parameters<typeof labelDayButton>) => {
    const label = labelDayButton(...args);
    return args[1].hasRenungan ? `${label}, ${MARKED_LABEL}` : label;
  },
};

const CALENDAR_CLASSES = {
  root: "w-full",
  day: "group/day relative h-20 flex-1 p-0.5 text-center select-none",
  today: "[&>button]:ring-2 [&>button]:ring-inset [&>button]:ring-brand-strong",
};

// Green dot under the day number.
const MARKED_CLASS = [
  "[&>button]:after:absolute [&>button]:after:bottom-2 [&>button]:after:left-1/2 [&>button]:after:size-2",
  "[&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-brand-strong",
].join(" ");

const CALENDAR_STYLE = [
  "w-full rounded-lg border bg-card p-4 shadow-xs [--cell-size:--spacing(10)]",
  "[&_button[data-day]]:aspect-auto [&_button[data-day]]:h-full",
  "[&_button[data-selected-single=true]]:bg-brand [&_button[data-selected-single=true]]:text-foreground",
].join(" ");

export function MonthCalendar(props: MonthCalendarProps) {
  return (
    <Calendar
      mode="single"
      required
      locale={id}
      labels={CALENDAR_LABELS}
      today={props.todayDate}
      month={props.month}
      onMonthChange={props.onMonthChange}
      selected={props.selectedDate}
      onSelect={props.onSelectDate}
      disabled={props.isLoading}
      modifiers={{ hasRenungan: props.markedDates }}
      modifiersClassNames={{ hasRenungan: MARKED_CLASS }}
      classNames={CALENDAR_CLASSES}
      className={CALENDAR_STYLE}
    />
  );
}
