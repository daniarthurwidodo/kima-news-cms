import { format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import { fetchMonth } from "@/features/renungan/data/renunganApiClient";
import type { Renungan } from "@/features/renungan/models/renungan";

type Loaded = { requestKey: string; items: Renungan[]; errorMessage: string | null };

const MONTH_FORMAT = "yyyy-MM";
const LOAD_FAILED_MESSAGE = "Gagal memuat renungan";

async function load(month: string, requestKey: string): Promise<Loaded> {
  try {
    return { requestKey, items: await fetchMonth(month), errorMessage: null };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : LOAD_FAILED_MESSAGE;
    return { requestKey, items: [], errorMessage };
  }
}

export function useRenunganMonth(today: string) {
  const [month, setMonth] = useState(() => parseISO(today));
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>();
  const monthKey = format(month, MONTH_FORMAT);
  const requestKey = `${monthKey}#${attempt}`;

  useEffect(() => {
    let isStale = false;
    async function run() {
      const result = await load(monthKey, requestKey);
      if (!isStale) setLoaded(result);
    }
    run();
    return () => {
      isStale = true;
    };
  }, [monthKey, requestKey]);

  const isLoading = loaded?.requestKey !== requestKey;
  return {
    month,
    setMonth,
    isLoading,
    items: isLoading ? [] : loaded.items,
    errorMessage: isLoading ? null : loaded.errorMessage,
    reload: () => setAttempt((count) => count + 1),
  };
}
