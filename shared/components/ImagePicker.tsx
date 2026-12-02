import { ImageUp } from "lucide-react";
import Image from "next/image";
import { useId, useRef } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { useImageUpload } from "@/shared/hooks/useImageUpload";

// The server checks the file itself; this only narrows the file dialog.
const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";
const PREVIEW_SIZE = { width: 320, height: 180 };
const DEFAULT_REMOVE_LABEL = "Hapus gambar";
const CHOOSE_LABEL = "Pilih gambar";
const REPLACE_LABEL = "Ganti gambar";
const UPLOADING_LABEL = "Mengunggah…";

type ImagePickerProps = {
  label: string;
  value: string | null;
  errorMessage?: string;
  removeLabel?: string;
  onChange: (url: string | null) => void;
};

export function ImagePicker({ label, value, errorMessage, removeLabel = DEFAULT_REMOVE_LABEL, onChange }: ImagePickerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { isUploading, errorMessage: uploadError, upload } = useImageUpload(onChange);
  const message = uploadError ?? errorMessage;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={inputId} className="text-xs font-semibold">{label}</Label>
      {value && (
        <Image src={value} alt="Pratinjau gambar" unoptimized {...PREVIEW_SIZE} className="h-auto w-full rounded-sm" />
      )}
      {/* The native input stays for the label and assistive tech; its own control renders as an unlabelled blank box. */}
      <Input ref={inputRef} id={inputId} type="file" accept={ACCEPTED_TYPES} disabled={isUploading} className="sr-only" tabIndex={-1}
        onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ""; }} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => inputRef.current?.click()}>
          <ImageUp aria-hidden />
          {isUploading ? UPLOADING_LABEL : value ? REPLACE_LABEL : CHOOSE_LABEL}
        </Button>
        {value && (
          <Button type="button" variant="outline" size="sm" onClick={() => onChange(null)}>
            {removeLabel}
          </Button>
        )}
      </div>
      {message && <p role="alert" className="text-xs text-destructive">{message}</p>}
    </div>
  );
}
