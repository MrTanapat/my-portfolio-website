"use client";

import * as React from "react";
import { toast } from "sonner";
import { UploadCloud, Link2, Loader2, ExternalLink, X } from "lucide-react";
import { Button, Input, Label } from "@/components/ui/primitives";
import type { MediaFolder } from "@/lib/storage/folders";

export function MediaUploader({
  label,
  value,
  onChange,
  folder = "media",
  accept = "image/jpeg,image/png,image/webp,image/gif,application/pdf",
  placeholder = "วางลิงก์ URL หรือกดอัปโหลดไฟล์ (<= 4.5MB)",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: MediaFolder;
  accept?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        asset?: { url: string; provider: string };
      };

      if (!json.ok || !json.asset) {
        const msg = json.error || "อัปโหลดไฟล์ไม่สำเร็จ";
        setError(msg);
        toast.error(msg);
        return;
      }

      onChange(json.asset.url);
      toast.success(`อัปโหลด "${file.name}" เรียบร้อยแล้ว`);
    } catch {
      const msg = "เชื่อมต่อระบบอัปโหลดไม่ได้";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const isImage =
    value &&
    !value.toLowerCase().endsWith(".pdf") &&
    (value.startsWith("/") || value.startsWith("http"));

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-fg-muted" />
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="pl-9 pr-8"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-2.5 top-2.5 text-fg-muted hover:text-fg cursor-pointer"
              title="ล้างค่า"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        <Button
          type="button"
          variant="secondary"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="h-4 w-4" />
          )}
          {uploading ? "กำลังอัปโหลด..." : "อัปโหลดไฟล์"}
        </Button>
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      {value && (
        <div className="flex items-center gap-3 pt-1">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              className="h-16 w-24 rounded-lg border border-border object-cover bg-surface-muted"
            />
          ) : null}
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline truncate max-w-md"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            เปิดดูไฟล์ ({value})
          </a>
        </div>
      )}
    </div>
  );
}
