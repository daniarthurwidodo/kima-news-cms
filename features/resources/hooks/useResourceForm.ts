import { useState } from "react";
import { toast } from "sonner";
import { createResource, deleteResource, updateResource } from "@/features/resources/data/resourceApiClient";
import type { Resource, ResourceInput, ResourceType } from "@/features/resources/models/resource";
import { ApiError } from "@/shared/data/apiClient";
import { todayInAppZone } from "@/shared/lib/time";

export type ResourceForm = Omit<ResourceInput, "type">;
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };
type FormOptions = { type: ResourceType; existing?: Resource; onDone: () => void };

const NOT_FOUND_STATUS = 404;
const SAVE_FAILED_MESSAGE = "Gagal menyimpan konten";
const IDLE: Submission = { isSaving: false, fieldErrors: {} };

export function buildResourcePayload(type: ResourceType, form: ResourceForm): ResourceInput {
  return {
    type,
    judul: form.judul.trim(),
    tanggal: form.tanggal,
    youtubeUrl: form.youtubeUrl.trim(),
  };
}

const toFormState = ({ judul, tanggal, youtubeUrl }: Resource): ResourceForm => ({ judul, tanggal, youtubeUrl });
const emptyForm = (): ResourceForm => ({ judul: "", tanggal: todayInAppZone(), youtubeUrl: "" });

export function useResourceForm({ type, existing, onDone }: FormOptions) {
  const [form, setForm] = useState<ResourceForm>(() => (existing ? toFormState(existing) : emptyForm()));
  const [submission, setSubmission] = useState(IDLE);

  // 400 shows under its fields; a missing row closes the form; the rest keeps it open.
  function showFailure(error: unknown) {
    const fieldErrors = error instanceof ApiError ? (error.fields ?? {}) : {};
    setSubmission({ isSaving: false, fieldErrors });
    if (Object.keys(fieldErrors).length > 0) return;
    toast.error(error instanceof Error ? error.message : SAVE_FAILED_MESSAGE);
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) onDone();
  }

  async function run(action: () => Promise<void>, successMessage: string) {
    setSubmission({ isSaving: true, fieldErrors: {} });
    try {
      await action();
      toast.success(successMessage);
      onDone();
    } catch (error) {
      showFailure(error);
    }
  }

  const save = () => {
    const payload = buildResourcePayload(type, form);
    const action = existing ? () => updateResource(existing.id, payload) : () => createResource(payload);
    return run(action, "Konten disimpan");
  };
  const remove = async () => {
    if (existing) await run(() => deleteResource(existing.id), "Konten dihapus");
  };
  const setField = <Field extends keyof ResourceForm>(field: Field, value: ResourceForm[Field]) =>
    setForm((current) => ({ ...current, [field]: value }));

  return { form, setField, save, remove, ...submission };
}
