import { useState } from "react";
import { toast } from "sonner";
import { createContact, updateContact } from "@/features/contacts/data/contactApiClient";
import {
  Contact,
  ContactInput,
  DEFAULT_IS_LISTED,
  DEFAULT_SORT_ORDER,
  SORT_ORDER_MESSAGE,
} from "@/features/contacts/models/contact";
import { ApiError } from "@/shared/data/apiClient";
import { ValidationError } from "@/shared/lib/errors";

export type ContactForm = {
  name: string; role: string; mobileNumber: string; sortOrder: string; isListed: boolean; photoUrl: string | null;
};
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };
type FormOptions = { existing?: Contact; onDone: () => void };

const NOT_FOUND_STATUS = 404;
const SAVE_FAILED_MESSAGE = "Gagal menyimpan kontak";
const IDLE: Submission = { isSaving: false, fieldErrors: {} };
const EMPTY_FORM: ContactForm = {
  name: "", role: "", mobileNumber: "", sortOrder: String(DEFAULT_SORT_ORDER), isListed: DEFAULT_IS_LISTED,
  photoUrl: null,
};

// Integer and range checks stay on the server; only text that is no number at all is stopped here.
function toSortOrder(text: string): number {
  if (!text.trim()) return DEFAULT_SORT_ORDER;
  const sortOrder = Number(text);
  if (!Number.isFinite(sortOrder)) throw new ValidationError(undefined, { sortOrder: SORT_ORDER_MESSAGE });
  return sortOrder;
}

export function buildContactPayload(form: ContactForm): ContactInput {
  return {
    name: form.name.trim(),
    role: form.role.trim(),
    mobileNumber: form.mobileNumber.trim(),
    sortOrder: toSortOrder(form.sortOrder),
    isListed: form.isListed,
    photoUrl: form.photoUrl,
  };
}

const toFormState = ({ name, role, mobileNumber, sortOrder, isListed, photoUrl }: Contact): ContactForm => ({
  name, role, mobileNumber, sortOrder: String(sortOrder), isListed, photoUrl,
});

function fieldErrorsOf(error: unknown): Record<string, string> {
  return error instanceof ApiError || error instanceof ValidationError ? (error.fields ?? {}) : {};
}

export function useContactForm({ existing, onDone }: FormOptions) {
  const [form, setForm] = useState<ContactForm>(() => (existing ? toFormState(existing) : EMPTY_FORM));
  const [submission, setSubmission] = useState(IDLE);

  // 400 shows under its fields; a missing row closes the form; the rest keeps it open.
  function showFailure(error: unknown) {
    const fieldErrors = fieldErrorsOf(error);
    setSubmission({ isSaving: false, fieldErrors });
    if (Object.keys(fieldErrors).length > 0) return;
    toast.error(error instanceof Error ? error.message : SAVE_FAILED_MESSAGE);
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) onDone();
  }

  async function save() {
    setSubmission({ isSaving: true, fieldErrors: {} });
    try {
      const payload = buildContactPayload(form);
      await (existing ? updateContact(existing.id, payload) : createContact(payload));
      toast.success("Kontak disimpan");
      onDone();
    } catch (error) {
      showFailure(error);
    }
  }

  const setField = <Field extends keyof ContactForm>(field: Field, value: ContactForm[Field]) =>
    setForm((current) => ({ ...current, [field]: value }));

  return { form, setField, save, ...submission };
}
