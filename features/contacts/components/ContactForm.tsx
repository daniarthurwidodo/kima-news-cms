import type { useContactForm } from "@/features/contacts/hooks/useContactForm";
import { MAX_SORT_ORDER, MIN_SORT_ORDER } from "@/features/contacts/models/contact";
import { ImagePicker } from "@/shared/components/ImagePicker";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";

export function ContactForm({ editor }: { editor: ReturnType<typeof useContactForm> }) {
  const { form, fieldErrors, setField } = editor;

  return (
    <>
      <LabelledInput name="name" label="Nama" value={form.name} errorMessage={fieldErrors.name}
        onValueChange={(value) => setField("name", value)} />
      <LabelledInput name="role" label="Peran" placeholder="Gembala, Sekretariat…" value={form.role}
        errorMessage={fieldErrors.role} onValueChange={(value) => setField("role", value)} />
      <LabelledInput name="mobileNumber" label="No HP" type="tel" placeholder="0812-3456-7890" value={form.mobileNumber}
        errorMessage={fieldErrors.mobileNumber} onValueChange={(value) => setField("mobileNumber", value)} />
      <LabelledInput name="sortOrder" label="Urutan" type="number" inputMode="numeric" min={MIN_SORT_ORDER}
        max={MAX_SORT_ORDER} value={form.sortOrder} errorMessage={fieldErrors.sortOrder}
        onValueChange={(value) => setField("sortOrder", value)} />
      <ImagePicker label="Foto" value={form.photoUrl} errorMessage={fieldErrors.photoUrl} removeLabel="Hapus foto"
        onChange={(url) => setField("photoUrl", url)} />
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="isListed" className="text-xs font-semibold">Tampilkan di tab Kontak</Label>
        <Switch id="isListed" checked={form.isListed} onCheckedChange={(checked) => setField("isListed", checked)} />
      </div>
    </>
  );
}
