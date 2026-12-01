import { useEffect, useState } from "react";
import { fetchContactOptions } from "@/shared/data/contactOptionsApiClient";
import type { ContactOption } from "@/shared/models/contactOption";

type ContactOptionList = { options: ContactOption[]; errorMessage: string | null; isLoading: boolean };

const LOAD_FAILED_MESSAGE = "Gagal memuat daftar kontak";
const LOADING: ContactOptionList = { options: [], errorMessage: null, isLoading: true };

async function loadContactOptions(): Promise<ContactOptionList> {
  try {
    return { options: await fetchContactOptions(), errorMessage: null, isLoading: false };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : LOAD_FAILED_MESSAGE;
    return { options: [], errorMessage, isLoading: false };
  }
}

/** Every live contact, listed or not, for a PIC picker (07 §6). */
export function useContactOptions(): ContactOptionList {
  const [list, setList] = useState(LOADING);

  useEffect(() => {
    let isStale = false;
    async function load() {
      const loaded = await loadContactOptions();
      if (!isStale) setList(loaded);
    }
    load();
    return () => {
      isStale = true;
    };
  }, []);

  return list;
}
