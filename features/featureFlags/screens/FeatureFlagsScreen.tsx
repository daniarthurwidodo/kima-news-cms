"use client";

import { FeatureFlagRow } from "@/features/featureFlags/components/FeatureFlagRow";
import { useFeatureFlags } from "@/features/featureFlags/hooks/useFeatureFlags";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { Skeleton } from "@/shared/components/ui/skeleton";

const DISABLE_WARNING = "Fitur ini akan disembunyikan dari aplikasi dalam beberapa menit.";

function FlagList({ state }: { state: ReturnType<typeof useFeatureFlags> }) {
  const { flags, isLoading, errorMessage, savingKeys, reload, requestChange } = state;
  if (isLoading) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
  if (errorMessage) return <LoadError message={errorMessage} onRetry={reload} />;
  return (
    <div className="flex max-w-3xl flex-col gap-3">
      {flags.map((flag) => (
        <FeatureFlagRow key={flag.key} flag={flag} isSaving={savingKeys.includes(flag.key)}
          onChange={(isEnabled) => requestChange(flag, isEnabled)} />
      ))}
    </div>
  );
}

export function FeatureFlagsScreen() {
  const state = useFeatureFlags();
  const { pendingDisable, confirmDisable, cancelDisable } = state;
  return (
    <>
      <PageHeader title="Feature Flags" />
      <FlagList state={state} />
      <ConfirmDialog isOpen={Boolean(pendingDisable)} title={`Matikan ${pendingDisable?.label ?? ""}?`}
        description={DISABLE_WARNING} confirmLabel="Matikan" onClose={cancelDisable} onConfirm={confirmDisable} />
    </>
  );
}
