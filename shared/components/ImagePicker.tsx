import Image from "next/image";
import { useId } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { useImageUpload } from "@/shared/hooks/useImageUpload";

// The server checks the file itself; this only narrows the file dialog.
const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";
const PREVIEW_SIZE = { width: 320, height: 180 };
const DEFAULT_REMOVE_LABEL = "Hapus gambar";

type ImagePickerProps = {
  label: string;
  value: string | null;
  errorMessage?: string;
  removeLabel?: string;
  onChange: (url: string | null) => void;
};

export function ImagePicker({ label, value, errorMessage, removeLabel = DEFAULT_REMOVE_LABEL, onChange }: ImagePickerProps) {
  const inputId = useId();
  const { isUploading, errorMessage: uploadError, upload } = useImageUpload(onChange);
  const message = uploadError ?? errorMessage;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={inputId} className="text-xs font-semibold">{label}</Label>
      {value && (
        <Image src={value} alt="Pratinjau gambar" unoptimized {...PREVIEW_SIZE} className="h-auto w-full rounded-sm" />
      )}
      <Input id={inputId} type="file" accept={ACCEPTED_TYPES} disabled={isUploading} className="bg-card"
        onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ""; }} />
      {isUploading && <p className="text-xs text-muted-foreground">Mengunggah…</p>}
      {value && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onChange(null)}>
          {removeLabel}
        </Button>
      )}
      {message && <p role="alert" className="text-xs text-destructive">{message}</p>}
    </div>
  );
}
