import { useEffect, useState } from "react";
import { fetchAdminFlags } from "@/features/featureFlags/data/featureFlagsApiClient";
import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";

type FlagList = { flags: FeatureFlag[]; isLoading: boolean; errorMessage: string | null };

const LOAD_FAILED_MESSAGE = "Gagal memuat feature flags";
const LOADING: FlagList = { flags: [], isLoading: true, errorMessage: null };

async function loadFlags(): Promise<FlagList> {
  try {
    return { flags: await fetchAdminFlags(), isLoading: false, errorMessage: null };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : LOAD_FAILED_MESSAGE;
    return { flags: [], isLoading: false, errorMessage };
  }
}

export function useFlagList() {
  const [list, setList] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isStale = false;
    async function load() {
      const loaded = await loadFlags();
      if (!isStale) setList(loaded);
    }
    load();
    return () => {
      isStale = true;
    };
  }, [attempt]);

  const reload = () => {
    setList(LOADING);
    setAttempt((current) => current + 1);
  };
  const replaceFlag = (flag: FeatureFlag) =>
    setList((current) => ({ ...current, flags: current.flags.map((item) => (item.key === flag.key ? flag : item)) }));

  return { ...list, reload, replaceFlag };
}
