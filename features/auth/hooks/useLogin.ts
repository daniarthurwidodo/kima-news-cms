import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, apiRequest, jsonRequest } from "@/shared/data/apiClient";
import { safeAdminPath } from "@/shared/models/navigation";

export type LoginForm = { email: string; password: string };
type Submission = { isSubmitting: boolean; errorMessage: string | null; fieldErrors: Record<string, string> };

const LOGIN_ENDPOINT = "/api/v1/auth/login";
const LOGIN_FAILED_MESSAGE = "Gagal login. Coba lagi.";
const EMPTY_FORM: LoginForm = { email: "", password: "" };
const IDLE: Submission = { isSubmitting: false, errorMessage: null, fieldErrors: {} };

export function buildLoginPayload(form: LoginForm): LoginForm {
  return { email: form.email.trim().toLowerCase(), password: form.password };
}

function toFailure(error: unknown): Submission {
  if (!(error instanceof ApiError)) return { ...IDLE, errorMessage: LOGIN_FAILED_MESSAGE };
  return { ...IDLE, errorMessage: error.message, fieldErrors: error.fields ?? {} };
}

export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submission, setSubmission] = useState(IDLE);

  async function submit() {
    if (submission.isSubmitting) return;
    setSubmission({ ...IDLE, isSubmitting: true });
    try {
      await apiRequest(LOGIN_ENDPOINT, jsonRequest("POST", buildLoginPayload(form)));
      router.replace(safeAdminPath(searchParams.get("next")));
    } catch (error) {
      setSubmission(toFailure(error));
    }
  }

  const setField = (field: keyof LoginForm, value: string) => setForm((current) => ({ ...current, [field]: value }));
  return { form, setField, submit, ...submission };
}
