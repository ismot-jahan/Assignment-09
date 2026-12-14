import { api } from "@/lib/api";
import { fileToBase64 } from "@/utils/file";

export const uploadService = {
  uploadImage: async (file: File) => {
    const image = await fileToBase64(file);
    return api.post<{ url: string }>("/api/upload", { image });
  },
};