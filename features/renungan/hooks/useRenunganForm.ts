import { useState } from "react";
import { toast } from "sonner";
import { createRenungan, deleteRenungan, updateRenungan } from "@/features/renungan/data/renunganApiClient";
import type { Renungan, RenunganInput } from "@/features/renungan/models/renungan";
import { ApiError } from "@/shared/data/apiClient";

export type RenunganForm = Omit<RenunganInput, "date">;
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };
type FormOptions = { date: string; existing?: Renungan; onDone: () => void };

const NOT_FOUND_STATUS = 404;
const SAVE_FAILED_MESSAGE = "Gagal menyimpan renungan";
const EMPTY_FORM: RenunganForm = { judul: "", ayat: "", isiAyat: "", deskripsi: "", imageUrl: null };
const IDLE: Submission = { isSaving: false, fieldErrors: {} };

export function buildRenunganPayload(date: string, form: RenunganForm): RenunganInput {
  return {
    date,
    judul: form.judul.trim(),
    ayat: form.ayat.trim(),
    isiAyat: form.isiAyat.trim(),
    deskripsi: form.deskripsi.trim(),
    imageUrl: form.imageUrl,
  };
}

function toFormState({ judul, ayat, isiAyat, deskripsi, imageUrl }: RenunganForm): RenunganForm {
  return { judul, ayat, isiAyat, deskripsi, imageUrl };
}

export function useRenunganForm({ date, existing, onDone }: FormOptions) {
  const [form, setForm] = useState(() => (existing ? toFormState(existing) : EMPTY_FORM));
  const [submission, setSubmission] = useState(IDLE);

  // 400 and 409 show under their fields; a missing row closes the form; the rest keeps it open.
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
    const payload = buildRenunganPayload(date, form);
    const action = existing ? () => updateRenungan(existing.id, payload) : () => createRenungan(payload);
    return run(action, "Renungan disimpan");
  };
  const remove = async () => {
    if (existing) await run(() => deleteRenungan(existing.id), "Renungan dihapus");
  };
  const setField = <Field extends keyof RenunganForm>(field: Field, value: RenunganForm[Field]) =>
    setForm((current) => ({ ...current, [field]: value }));

  return { form, setField, save, remove, ...submission };
}
