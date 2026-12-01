import { useState } from "react";
import { toast } from "sonner";
import { createKomsel, updateKomsel } from "@/features/komsel/data/komselApiClient";
import type { Komsel, KomselInput } from "@/features/komsel/models/komsel";
import { ApiError } from "@/shared/data/apiClient";

export type KomselForm = KomselInput;
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };
type FormOptions = { existing?: Komsel; onDone: () => void };

const NOT_FOUND_STATUS = 404;
const SAVE_FAILED_MESSAGE = "Gagal menyimpan komsel";
const IDLE: Submission = { isSaving: false, fieldErrors: {} };
const EMPTY_FORM: KomselForm = { code: "", name: "", picContactId: "", location: "" };

export function buildKomselPayload(form: KomselForm): KomselInput {
  return {
    code: form.code.trim().toUpperCase(),
    name: form.name.trim(),
    picContactId: form.picContactId,
    location: form.location.trim(),
  };
}

// A deleted PIC contact comes back as null, so the admin has to pick a new one.
const toFormState = ({ code, name, picContactId, location }: Komsel): KomselForm => ({
  code, name, picContactId: picContactId ?? "", location,
});

export function useKomselForm({ existing, onDone }: FormOptions) {
  const [form, setForm] = useState<KomselForm>(() => (existing ? toFormState(existing) : EMPTY_FORM));
  const [submission, setSubmission] = useState(IDLE);

  // 400 and 409 show under their fields; a missing row closes the form; the rest keeps it open.
  function showFailure(error: unknown) {
    const fieldErrors = error instanceof ApiError ? (error.fields ?? {}) : {};
    setSubmission({ isSaving: false, fieldErrors });
    if (Object.keys(fieldErrors).length > 0) return;
    toast.error(error instanceof Error ? error.message : SAVE_FAILED_MESSAGE);
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) onDone();
  }

  async function save() {
    const payload = buildKomselPayload(form);
    setSubmission({ isSaving: true, fieldErrors: {} });
    try {
      await (existing ? updateKomsel(existing.id, payload) : createKomsel(payload));
      toast.success("Komsel disimpan");
      onDone();
    } catch (error) {
      showFailure(error);
    }
  }

  const setField = (field: keyof KomselForm, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return { form, setField, save, ...submission };
}
