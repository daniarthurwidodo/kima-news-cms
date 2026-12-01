import { useState } from "react";
import { uploadImage } from "@/shared/data/uploadApiClient";

type UploadState = { isUploading: boolean; errorMessage: string | null };

const UPLOAD_FAILED_MESSAGE = "Gagal mengunggah gambar";
const IDLE: UploadState = { isUploading: false, errorMessage: null };

export function useImageUpload(onUploaded: (url: string) => void) {
  const [state, setState] = useState(IDLE);

  async function upload(file: File) {
    setState({ isUploading: true, errorMessage: null });
    try {
      onUploaded(await uploadImage(file));
      setState(IDLE);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : UPLOAD_FAILED_MESSAGE;
      setState({ isUploading: false, errorMessage });
    }
  }

  return { ...state, upload };
}
