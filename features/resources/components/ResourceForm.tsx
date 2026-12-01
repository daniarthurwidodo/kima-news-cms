import Image from "next/image";
import type { useResourceForm } from "@/features/resources/hooks/useResourceForm";
import { parseYoutubeVideoId, youtubeThumbnailUrl } from "@/features/resources/lib/youtube";
import { LabelledInput } from "@/shared/components/LabelledInput";

const PREVIEW_SIZE = { width: 160, height: 90 };

export function ResourceForm({ editor }: { editor: ReturnType<typeof useResourceForm> }) {
  const { form, fieldErrors, setField } = editor;
  const videoId = parseYoutubeVideoId(form.youtubeUrl);

  return (
    <>
      <LabelledInput name="judul" label="Judul" value={form.judul} errorMessage={fieldErrors.judul}
        onValueChange={(value) => setField("judul", value)} />
      <LabelledInput name="tanggal" label="Tanggal" type="date" value={form.tanggal} errorMessage={fieldErrors.tanggal}
        onValueChange={(value) => setField("tanggal", value)} />
      <LabelledInput name="youtubeUrl" label="Link YouTube" placeholder="https://youtu.be/…" value={form.youtubeUrl}
        errorMessage={fieldErrors.youtubeUrl} onValueChange={(value) => setField("youtubeUrl", value)} />
      {videoId && (
        <Image src={youtubeThumbnailUrl(videoId)} alt="Pratinjau thumbnail" unoptimized {...PREVIEW_SIZE}
          className="h-24 w-40 rounded-md border object-cover" />
      )}
    </>
  );
}
