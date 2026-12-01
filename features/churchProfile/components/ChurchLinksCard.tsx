import { Camera, CirclePlay, Globe, MessageCircle, ThumbsUp, type LucideIcon } from "lucide-react";
import type { ChurchProfileForm, useChurchProfileForm } from "@/features/churchProfile/hooks/useChurchProfileForm";
import { LabelledInput } from "@/shared/components/LabelledInput";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

type LinkField = keyof Pick<
  ChurchProfileForm,
  "youtubeUrl" | "instagramUrl" | "facebookUrl" | "websiteUrl" | "whatsappNumber"
>;
type LinkInputConfig = { field: LinkField; label: string; icon: LucideIcon; placeholder: string; type: "url" | "tel" };
type Editor = ReturnType<typeof useChurchProfileForm>;

// lucide has no brand logos, so each network gets the closest generic icon.
const LINK_INPUTS: LinkInputConfig[] = [
  { field: "youtubeUrl", label: "YouTube", icon: CirclePlay, placeholder: "https://www.youtube.com/@…", type: "url" },
  { field: "instagramUrl", label: "Instagram", icon: Camera, placeholder: "https://www.instagram.com/…", type: "url" },
  { field: "facebookUrl", label: "Facebook", icon: ThumbsUp, placeholder: "https://www.facebook.com/…", type: "url" },
  { field: "websiteUrl", label: "Website", icon: Globe, placeholder: "https://…", type: "url" },
  { field: "whatsappNumber", label: "WhatsApp", icon: MessageCircle, placeholder: "0812-3456-7890", type: "tel" },
];

function LinkInput({ config, editor }: { config: LinkInputConfig; editor: Editor }) {
  const { field, label, icon: LinkIcon, placeholder, type } = config;
  return (
    <div className="flex items-start gap-2">
      <LinkIcon aria-hidden className="mt-8.5 size-5 shrink-0 text-muted-foreground" />
      <div className="flex-1">
        <LabelledInput name={field} label={label} type={type} placeholder={placeholder} value={editor.form[field]}
          errorMessage={editor.fieldErrors[field]} onValueChange={(value) => editor.setField(field, value)} />
      </div>
    </div>
  );
}

export function ChurchLinksCard({ editor }: { editor: Editor }) {
  return (
    <Card>
      <CardHeader><CardTitle className="font-bold">Tautan</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        {LINK_INPUTS.map((config) => <LinkInput key={config.field} config={config} editor={editor} />)}
      </CardContent>
    </Card>
  );
}
