"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { MediaAsset } from "@prisma/client";
import {
  Check,
  Copy,
  FileText,
  HardDrive,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { deleteMediaAssetAction } from "@/actions/admin";
import { Badge, Button, Card } from "@/components/ui/primitives";
import {
  MEDIA_FOLDER_LABELS,
  MEDIA_FOLDERS,
  resolveMediaFolder,
  type MediaFolder,
} from "@/lib/storage/folders";
import { formatBytes, formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function MediaLibraryManager({
  initialAssets,
  googleDriveEnabled,
}: {
  initialAssets: MediaAsset[];
  googleDriveEnabled: boolean;
}) {
  const router = useRouter();
  const [uploading, setUploading] = React.useState(false);
  const [targetFolder, setTargetFolder] = React.useState<MediaFolder>("media");
  const [error, setError] = React.useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const totalBytes = initialAssets.reduce((sum, a) => sum + a.sizeBytes, 0);

  const handleUpload = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", targetFolder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) {
        setError(json.error || "อัปโหลดไม่สำเร็จ");
        return;
      }
      router.refresh();
    } catch {
      setError("เชื่อมต่อระบบอัปโหลดไม่ได้");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const copyUrl = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">
            คลังไฟล์มีเดีย (Media Library)
          </h1>
          <p className="text-sm text-fg-muted">
            โหมดปัจจุบัน:{" "}
            <strong>
              {googleDriveEnabled
                ? "Google Drive 4TB (ผ่าน /api/media/[id] CDN Proxy)"
                : "Local Disk (public/uploads — พร้อมสลับเป็น Google Drive 4TB ทันทีเมื่อใส่ .env)"}
            </strong>{" "}
            · ทั้งหมด {initialAssets.length} ไฟล์ ({formatBytes(totalBytes)})
          </p>
          <p className="mt-1 text-xs text-fg-muted">
            โครงสร้างโฟลเดอร์: <code className="font-mono">Portfolio-CMS-Uploads/&#123;profile, resume, projects, certificates, blog, media&#125;/</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="เลือกโฟลเดอร์ปลายทาง"
            value={targetFolder}
            onChange={(e) => setTargetFolder(resolveMediaFolder(e.target.value))}
            className="h-(--button-height-md) rounded-control border border-border-strong bg-surface px-3 text-small text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {MEDIA_FOLDERS.map((folderKey) => (
              <option key={folderKey} value={folderKey}>
                {MEDIA_FOLDER_LABELS[folderKey]}
              </option>
            ))}
          </select>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
          <Button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            {uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูปภาพ / PDF (<= 4.5MB)"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {initialAssets.length === 0 ? (
        <Card className="p-10 text-center text-sm text-fg-muted">
          <HardDrive className="mx-auto mb-2 h-8 w-8 text-fg-muted" />
          ยังไม่มีไฟล์ที่อัปโหลดใหม่ผ่านระบบหลังบ้าน
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {initialAssets.map((asset) => {
            const isPdf = asset.mimeType === "application/pdf";
            return (
              <Card key={asset.id} className="overflow-hidden flex flex-col">
                <div className="h-40 bg-surface-muted flex items-center justify-center overflow-hidden">
                  {isPdf ? (
                    <div className="flex flex-col items-center gap-1 text-fg-muted">
                      <FileText className="h-10 w-10 text-danger" />
                      <span className="text-xs font-semibold">PDF Document</span>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.originalName}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          asset.provider === "GOOGLE_DRIVE"
                            ? "success"
                            : "default"
                        }
                      >
                        {asset.provider}
                      </Badge>
                      <span className="text-[11px] text-fg-muted">
                        {formatBytes(asset.sizeBytes)}
                      </span>
                    </div>
                    <p
                      className="text-xs font-semibold text-fg truncate"
                      title={asset.originalName}
                    >
                      {asset.originalName}
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      {formatDate(asset.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => copyUrl(asset)}
                    >
                      {copiedId === asset.id ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === asset.id ? "คัดลอกแล้ว" : "คัดลอก URL"}
                    </Button>

                    <button
                      type="button"
                      aria-label={`ลบไฟล์ ${asset.originalName}`}
                      onClick={() =>
                        setConfirmTarget({
                          id: asset.id,
                          label: asset.originalName,
                        })
                      }
                      className="p-1.5 text-fg-muted hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="ยืนยันการลบไฟล์ถาวร"
        description={
          confirmTarget
            ? `ต้องการลบไฟล์ "${confirmTarget.label}" ถาวรใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบไฟล์ถาวร"
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setDeleting(true);
          try {
            await deleteMediaAssetAction(confirmTarget.id);
            toast.success("ลบไฟล์แล้ว");
            setConfirmTarget(null);
            router.refresh();
          } catch {
            toast.error("ลบไฟล์ไม่สำเร็จ");
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
