import { PRAYER_STATUS, PRAYER_STATUS_LABEL, PrayerStatus } from "@/features/prayerRequests/models/prayerRequest";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";

const ALL = "all";
const FILTERS = [
  { value: ALL, label: "Semua" },
  { value: PRAYER_STATUS.NEW, label: PRAYER_STATUS_LABEL.new },
  { value: PRAYER_STATUS.PRAYED, label: PRAYER_STATUS_LABEL.prayed },
];

type StatusFilterTabsProps = { value?: PrayerStatus; onChange: (status: PrayerStatus | undefined) => void };

export function StatusFilterTabs({ value, onChange }: StatusFilterTabsProps) {
  return (
    <Tabs value={value ?? ALL} onValueChange={(next) => onChange(next === ALL ? undefined : (next as PrayerStatus))}>
      <TabsList>
        {FILTERS.map((filter) => (
          <TabsTrigger key={filter.value} value={filter.value}>
            {filter.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
