import { useState } from "react";
import { toast } from "sonner";
import { updateAdminFlag } from "@/features/featureFlags/data/featureFlagsApiClient";
import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";
import { useFlagList } from "./useFlagList";

const SAVE_FAILED_MESSAGE = "Gagal menyimpan perubahan";

export function useFeatureFlags() {
  const { replaceFlag, ...list } = useFlagList();
  const [savingKeys, setSavingKeys] = useState<string[]>([]);
  const [pendingDisable, setPendingDisable] = useState<FeatureFlag | null>(null);

  async function save(flag: FeatureFlag, isEnabled: boolean) {
    setSavingKeys((keys) => [...keys, flag.key]);
    replaceFlag({ ...flag, isEnabled });
    try {
      replaceFlag(await updateAdminFlag(flag.key, isEnabled));
      toast.success(`${flag.label} ${isEnabled ? "dinyalakan" : "dimatikan"}`);
    } catch (error) {
      replaceFlag(flag);
      toast.error(error instanceof Error ? error.message : SAVE_FAILED_MESSAGE);
    } finally {
      setSavingKeys((keys) => keys.filter((key) => key !== flag.key));
    }
  }

  async function requestChange(flag: FeatureFlag, isEnabled: boolean) {
    if (!isEnabled) return setPendingDisable(flag);
    await save(flag, isEnabled);
  }

  async function confirmDisable() {
    if (!pendingDisable) return;
    setPendingDisable(null);
    await save(pendingDisable, false);
  }

  const cancelDisable = () => setPendingDisable(null);
  return { ...list, savingKeys, pendingDisable, requestChange, confirmDisable, cancelDisable };
}
