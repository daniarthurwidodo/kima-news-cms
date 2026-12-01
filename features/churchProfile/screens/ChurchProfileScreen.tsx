"use client";

import { ChurchIdentityCard } from "@/features/churchProfile/components/ChurchIdentityCard";
import { ChurchLinksCard } from "@/features/churchProfile/components/ChurchLinksCard";
import { useChurchProfileForm } from "@/features/churchProfile/hooks/useChurchProfileForm";
import { LoadError } from "@/shared/components/LoadError";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { formatDateTime } from "@/shared/lib/time";

function ProfileForm({ editor }: { editor: ReturnType<typeof useChurchProfileForm> }) {
  if (editor.isLoading) return <Skeleton aria-label="Memuat" className="h-96 w-full" />;
  if (editor.loadErrorMessage) return <LoadError message={editor.loadErrorMessage} onRetry={editor.reload} />;

  // noValidate: the server owns the rules and answers with field errors.
  return (
    <form noValidate className="flex max-w-3xl flex-col gap-4"
      onSubmit={(event) => { event.preventDefault(); editor.save(); }}>
      <ChurchIdentityCard editor={editor} />
      <ChurchLinksCard editor={editor} />
      <div className="flex flex-col items-start gap-1">
        <Button type="submit" disabled={editor.isSaving}>Simpan</Button>
        {editor.updatedAt && (
          <p className="text-xs font-semibold text-muted-foreground">Terakhir diubah {formatDateTime(editor.updatedAt)}</p>
        )}
      </div>
    </form>
  );
}

export function ChurchProfileScreen() {
  const editor = useChurchProfileForm();
  return (
    <>
      <PageHeader title="Profil Gereja" />
      <ProfileForm editor={editor} />
    </>
  );
}
