import { useEffect, useRef, useState } from "react";
import { ImageIcon, LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

const bucket = "coffee-bet-media";

export function ImageUpload({ value, onChange, folder, label = "Image" }: { value: string | null; onChange: (value: string) => void; folder: string; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(value || "");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!value) {
      setPreview("");
      return;
    }
    if (!value.startsWith("storage://")) {
      setPreview(value);
      return;
    }
    const path = value.slice(`storage://${bucket}/`.length);
    supabase.storage.from(bucket).createSignedUrl(path, 3600).then(({ data, error }) => {
      if (active) setPreview(error ? "" : data.signedUrl);
    });
    return () => { active = false; };
  }, [value]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      toast.error("Choose a JPEG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Images must be smaller than 8 MB.");
      return;
    }
    setUploading(true);
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    setUploading(false);
    if (error) {
      toast.error("The image could not be uploaded. Please try again.");
      return;
    }
    onChange(`storage://${bucket}/${path}`);
    toast.success("Image uploaded.");
  };

  return (
    <div>
      <span className="mb-2 block text-xs font-medium">{label}</span>
      <div className="flex items-center gap-4 rounded-xl border bg-secondary/35 p-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
          {preview ? <img src={preview} alt="Current upload preview" className="size-full object-cover" /> : <ImageIcon className="size-5 text-muted-foreground" />}
        </div>
        <div className="min-w-0">
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} />
          <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground disabled:opacity-50">
            {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}{uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
          </button>
          <p className="mt-2 text-[0.65rem] text-muted-foreground">JPEG, PNG, WebP or AVIF · max 8 MB</p>
        </div>
      </div>
    </div>
  );
}
