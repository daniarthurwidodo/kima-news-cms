import { useState } from "react";
import { toast } from "sonner";
import { createPersembahan, updatePersembahan } from "@/features/persembahan/data/persembahanApiClient";
import { DEFAULT_SORT_ORDER, Persembahan, PersembahanInput } from "@/features/persembahan/models/persembahan";
import { ApiError } from "@/shared/data/apiClient";
import { formatPhone } from "@/shared/lib/phone";

export type PersembahanForm = Record<keyof PersembahanInput, string>;
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };
type FormOptions = { existing?: Persembahan; onDone: () => void };

const NOT_FOUND_STATUS = 404;
const SAVE_FAILED_MESSAGE = "Gagal menyimpan persembahan";
const IDLE: Submission = { isSaving: false, fieldErrors: {} };
const EMPTY_FORM: PersembahanForm = {
  jenis: "", pic: "", picPhone: "", accountNumber: "", bankName: "", accountHolder: "", sortOrder: String(DEFAULT_SORT_ORDER),
};

// A non-numeric value becomes NaN, which JSON sends as null, so the server answers with a field error.
function toSortOrder(value: string): number {
  const trimmed = value.trim();
  return trimmed === "" ? DEFAULT_SORT_ORDER : Number(trimmed);
}

export function buildPersembahanPayload(form: PersembahanForm): PersembahanInput {
  return {
    jenis: form.jenis.trim(),
    pic: form.pic.trim(),
    picPhone: form.picPhone.trim(),
    accountNumber: form.accountNumber.trim(),
    bankName: form.bankName.trim(),
    accountHolder: form.accountHolder.trim(),
    sortOrder: toSortOrder(form.sortOrder),
  };
}

const toFormState = (existing: Persembahan): PersembahanForm => ({
  jenis: existing.jenis,
  pic: existing.pic,
  picPhone: formatPhone(existing.picPhone),
  accountNumber: existing.accountNumber,
  bankName: existing.bankName,
  accountHolder: existing.accountHolder,
  sortOrder: String(existing.sortOrder),
});

export function usePersembahanForm({ existing, onDone }: FormOptions) {
  const [form, setForm] = useState<PersembahanForm>(() => (existing ? toFormState(existing) : EMPTY_FORM));
  const [submission, setSubmission] = useState(IDLE);

  // 400 shows under its fields; a missing row closes the form; the rest keeps it open.
  function showFailure(error: unknown) {
    const fieldErrors = error instanceof ApiError ? (error.fields ?? {}) : {};
    setSubmission({ isSaving: false, fieldErrors });
    if (Object.keys(fieldErrors).length > 0) return;
    toast.error(error instanceof Error ? error.message : SAVE_FAILED_MESSAGE);
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) onDone();
  }

  async function save() {
    setSubmission({ isSaving: true, fieldErrors: {} });
    const payload = buildPersembahanPayload(form);
    try {
      await (existing ? updatePersembahan(existing.id, payload) : createPersembahan(payload));
      toast.success("Persembahan disimpan");
      onDone();
    } catch (error) {
      showFailure(error);
    }
  }

  const setField = (field: keyof PersembahanForm, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return { form, setField, save, ...submission };
}
