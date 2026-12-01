import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Switch } from "@/shared/components/ui/switch";
import { formatDateTime } from "@/shared/lib/time";

type FeatureFlagRowProps = {
  flag: FeatureFlag;
  isSaving: boolean;
  onChange: (isEnabled: boolean) => void;
};

function lastChange({ updatedAt, updatedBy }: FeatureFlag): string {
  if (!updatedBy) return "Belum pernah diubah";
  return `Terakhir diubah ${formatDateTime(updatedAt)} oleh ${updatedBy}`;
}

export function FeatureFlagRow({ flag, isSaving, onChange }: FeatureFlagRowProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-bold">{flag.label}</h2>
          <p className="text-muted-foreground">{flag.description}</p>
          <p className="text-xs font-semibold text-muted-foreground">{lastChange(flag)}</p>
        </div>
        <Switch aria-label={flag.label} checked={flag.isEnabled} disabled={isSaving} onCheckedChange={onChange} />
      </CardContent>
    </Card>
  );
}
