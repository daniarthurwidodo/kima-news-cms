import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchChurchProfile, saveChurchProfile } from "@/features/churchProfile/data/churchProfileApiClient";
import type { AdminChurchProfile, ChurchProfileInput } from "@/features/churchProfile/models/churchProfile";
import { ApiError } from "@/shared/data/apiClient";

export type ChurchProfileForm = {
  name: string;
  logoUrl: string | null;
  address: string;
  mapsUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  websiteUrl: string;
  whatsappNumber: string;
};
type ProfileState = {
  form: ChurchProfileForm;
  updatedAt: string | null;
  isLoading: boolean;
  loadErrorMessage: string | null;
};
type Submission = { isSaving: boolean; fieldErrors: Record<string, string> };

const LOAD_FAILED_MESSAGE = "Gagal memuat profil gereja";
const SAVE_FAILED_MESSAGE = "Gagal menyimpan profil gereja";
const SAVED_MESSAGE = "Profil gereja disimpan";
const IDLE: Submission = { isSaving: false, fieldErrors: {} };
const EMPTY_FORM: ChurchProfileForm = {
  name: "", logoUrl: null, address: "", mapsUrl: "", youtubeUrl: "", instagramUrl: "",
  facebookUrl: "", websiteUrl: "", whatsappNumber: "",
};
const LOADING: ProfileState = { form: EMPTY_FORM, updatedAt: null, isLoading: true, loadErrorMessage: null };

// The API takes null for "not set", never "".
const toNullable = (text: string) => text.trim() || null;

export function buildChurchProfilePayload(form: ChurchProfileForm): ChurchProfileInput {
  return {
    name: form.name.trim(),
    logoUrl: form.logoUrl,
    address: toNullable(form.address),
    mapsUrl: toNullable(form.mapsUrl),
    youtubeUrl: toNullable(form.youtubeUrl),
    instagramUrl: toNullable(form.instagramUrl),
    facebookUrl: toNullable(form.facebookUrl),
    websiteUrl: toNullable(form.websiteUrl),
    whatsappNumber: toNullable(form.whatsappNumber),
  };
}

function toProfileState({ updatedAt, ...profile }: AdminChurchProfile): ProfileState {
  const form: ChurchProfileForm = {
    ...profile,
    address: profile.address ?? "",
    mapsUrl: profile.mapsUrl ?? "",
    youtubeUrl: profile.youtubeUrl ?? "",
    instagramUrl: profile.instagramUrl ?? "",
    facebookUrl: profile.facebookUrl ?? "",
    websiteUrl: profile.websiteUrl ?? "",
    whatsappNumber: profile.whatsappNumber ?? "",
  };
  return { form, updatedAt, isLoading: false, loadErrorMessage: null };
}

const messageOf = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

async function loadProfileState(): Promise<ProfileState> {
  try {
    return toProfileState(await fetchChurchProfile());
  } catch (error) {
    return { ...LOADING, isLoading: false, loadErrorMessage: messageOf(error, LOAD_FAILED_MESSAGE) };
  }
}

function useProfileState() {
  const [profile, setProfile] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isStale = false;
    async function load() {
      const loaded = await loadProfileState();
      if (!isStale) setProfile(loaded);
    }
    load();
    return () => {
      isStale = true;
    };
  }, [attempt]);

  const reload = () => {
    setProfile(LOADING);
    setAttempt((current) => current + 1);
  };
  return { profile, setProfile, reload };
}

export function useChurchProfileForm() {
  const { profile, setProfile, reload } = useProfileState();
  const [submission, setSubmission] = useState(IDLE);

  async function save() {
    setSubmission({ isSaving: true, fieldErrors: {} });
    try {
      setProfile(toProfileState(await saveChurchProfile(buildChurchProfilePayload(profile.form))));
      setSubmission(IDLE);
      toast.success(SAVED_MESSAGE);
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? (error.fields ?? {}) : {};
      setSubmission({ isSaving: false, fieldErrors });
      if (Object.keys(fieldErrors).length === 0) toast.error(messageOf(error, SAVE_FAILED_MESSAGE));
    }
  }

  const setField = <Field extends keyof ChurchProfileForm>(field: Field, value: ChurchProfileForm[Field]) =>
    setProfile((current) => ({ ...current, form: { ...current.form, [field]: value } }));

  return { ...profile, ...submission, setField, save, reload };
}
