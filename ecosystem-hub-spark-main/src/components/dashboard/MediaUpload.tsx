import { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const MAX_IMAGE_MB = 8;
const MAX_VIDEO_MB = 50;

type Props = {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
  accept?: "image" | "video" | "both";
  helperText?: string;
};

const isVideo = (url: string) => /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url);

export default function MediaUpload({
  value, onChange, folder = "media", label = "Media", accept = "both", helperText,
}: Props) {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const acceptAttr =
    accept === "image" ? "image/*" : accept === "video" ? "video/*" : "image/*,video/*";

  const upload = async (file: File) => {
    if (!user) { toast.error("Please sign in to upload"); return; }
    const isVid = file.type.startsWith("video/");
    const isImg = file.type.startsWith("image/");
    if (accept === "image" && !isImg) { toast.error("Only images allowed"); return; }
    if (accept === "video" && !isVid) { toast.error("Only videos allowed"); return; }
    if (!isVid && !isImg) { toast.error("Unsupported file type"); return; }

    const limitMb = isVid ? MAX_VIDEO_MB : MAX_IMAGE_MB;
    if (file.size > limitMb * 1024 * 1024) {
      toast.error(`File too large. Max ${limitMb}MB`);
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${user.id}/${folder}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("startup-assets").upload(path, file, {
      cacheControl: "3600", upsert: true,
    });
    if (error) {
      toast.error(error.message || "Upload failed");
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("startup-assets").getPublicUrl(path);
    onChange(data.publicUrl);
    toast.success("Media uploaded");
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) upload(file);
  };

  const showVideoPreview = value && isVideo(value);

  return (
    <div className="space-y-1.5">
      {label && <Label className="text-xs">{label}</Label>}

      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-border/40 bg-muted/30 group animate-in fade-in zoom-in-95 duration-300">
          {showVideoPreview ? (
            <video src={value} controls className="w-full max-h-64 object-cover bg-black" />
          ) : (
            <img src={value} alt="Preview" className="w-full max-h-64 object-cover" />
          )}
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-foreground/70 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Remove media"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-1 rounded-full bg-foreground/60 text-background text-[10px]">
            {showVideoPreview ? <Video className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
            {showVideoPreview ? "Video" : "Image"}
          </div>
        </div>
      ) : (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all
            ${dragOver ? "border-primary bg-primary/5 scale-[1.01]" : "border-border/50 bg-muted/20 hover:bg-muted/30"}`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
              <p className="text-xs text-muted-foreground">Uploading...</p>
            </>
          ) : (
            <>
              <Upload className="w-6 h-6 text-muted-foreground" />
              <p className="text-xs font-medium text-foreground">Drag & drop or click to upload</p>
              <p className="text-[10px] text-muted-foreground">
                {accept === "image" ? `Images up to ${MAX_IMAGE_MB}MB` :
                 accept === "video" ? `Videos up to ${MAX_VIDEO_MB}MB` :
                 `Images (≤${MAX_IMAGE_MB}MB) or videos (≤${MAX_VIDEO_MB}MB)`}
              </p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={acceptAttr}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
          />
        </label>
      )}

      {helperText && <p className="text-[10px] text-muted-foreground">{helperText}</p>}
    </div>
  );
}

export { isVideo };
