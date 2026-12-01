import type { useRenunganForm } from "@/features/renungan/hooks/useRenunganForm";
import { ImagePicker } from "@/shared/components/ImagePicker";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { LabelledTextarea } from "@/shared/components/LabelledTextarea";

export function RenunganFields({ editor }: { editor: ReturnType<typeof useRenunganForm> }) {
  const { form, fieldErrors, setField } = editor;
  return (
    <>
      {fieldErrors.date && <p role="alert" className="text-sm text-destructive">{fieldErrors.date}</p>}
      <LabelledInput name="judul" label="Judul" value={form.judul} errorMessage={fieldErrors.judul}
        onValueChange={(value) => setField("judul", value)} />
      <LabelledInput name="ayat" label="Ayat" placeholder="Yohanes 3:16" value={form.ayat} errorMessage={fieldErrors.ayat}
        onValueChange={(value) => setField("ayat", value)} />
      <LabelledTextarea name="isiAyat" label="Isi ayat" rows={4} value={form.isiAyat} errorMessage={fieldErrors.isiAyat}
        onValueChange={(value) => setField("isiAyat", value)} />
      <LabelledTextarea name="deskripsi" label="Deskripsi" rows={10} value={form.deskripsi}
        errorMessage={fieldErrors.deskripsi} onValueChange={(value) => setField("deskripsi", value)} />
      <ImagePicker label="Gambar" value={form.imageUrl} errorMessage={fieldErrors.imageUrl}
        onChange={(url) => setField("imageUrl", url)} />
    </>
  );
}
