import type { useChurchProfileForm } from "@/features/churchProfile/hooks/useChurchProfileForm";
import { ImagePicker } from "@/shared/components/ImagePicker";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { LabelledTextarea } from "@/shared/components/LabelledTextarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

const ADDRESS_ROWS = 3;

export function ChurchIdentityCard({ editor }: { editor: ReturnType<typeof useChurchProfileForm> }) {
  const { form, fieldErrors, setField } = editor;
  return (
    <Card>
      <CardHeader><CardTitle className="font-bold">Identitas</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <LabelledInput name="name" label="Nama" value={form.name} errorMessage={fieldErrors.name}
          onValueChange={(value) => setField("name", value)} />
        <ImagePicker label="Logo" value={form.logoUrl} errorMessage={fieldErrors.logoUrl}
          onChange={(url) => setField("logoUrl", url)} />
        <LabelledTextarea name="address" label="Alamat" rows={ADDRESS_ROWS} value={form.address}
          errorMessage={fieldErrors.address} onValueChange={(value) => setField("address", value)} />
        <LabelledInput name="mapsUrl" label="Link Google Maps" type="url" placeholder="https://maps.app.goo.gl/…"
          value={form.mapsUrl} errorMessage={fieldErrors.mapsUrl} onValueChange={(value) => setField("mapsUrl", value)} />
      </CardContent>
    </Card>
  );
}
