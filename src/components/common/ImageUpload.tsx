"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/common/SafeImage";
import { Input } from "@/components/ui/input";
import { uploadService } from "@/services/upload.service";
import { getErrorMessage } from "@/utils/error";

interface Props {
  value?: string;
  onChange: (url: string) => void;
}

export function ImageUpload({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be smaller than 5MB");

    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      onChange(res.data.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      {value && (
        <div className="relative h-40 w-full max-w-xs overflow-hidden rounded-xl border bg-slate-100">
          <SafeImage src={value} alt="Preview" fill className="object-cover" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <Input type="file" accept="image/*" onChange={handleFile} disabled={uploading} />
        {uploading && <LoaderCircle className="h-5 w-5 animate-spin text-brand-orange" />}
      </div>
    </div>
  );
}