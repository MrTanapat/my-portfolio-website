"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Certificate } from "@prisma/client";
import { Award, Edit3, ExternalLink, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import {
  deleteCertificateAction,
  upsertCertificateAction,
} from "@/actions/admin";
import { MediaUploader } from "@/components/admin/media-uploader";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/primitives";
import { formatMonthYear } from "@/lib/utils";

const EMPTY_CERT = {
  id: "",
  titleTh: "",
  titleEn: "",
  issuer: "",
  issueDate: new Date().toISOString().slice(0, 10),
  credentialId: "",
  credentialUrl: "",
  imageUrl: "",
  descriptionTh: "",
  descriptionEn: "",
  sortOrder: 0,
  visible: true,
};

export function CertificatesManager({
  initialItems,
}: {
  initialItems: Certificate[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState(EMPTY_CERT);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const openCreate = () => {
    setForm({ ...EMPTY_CERT, sortOrder: initialItems.length + 1 });
    setError(null);
    setEditing(true);
  };

  const openEdit = (c: Certificate) => {
    setForm({
      id: c.id,
      titleTh: c.titleTh,
      titleEn: c.titleEn || "",
      issuer: c.issuer,
      issueDate: new Date(c.issueDate).toISOString().slice(0, 10),
      credentialId: c.credentialId || "",
      credentialUrl: c.credentialUrl || "",
      imageUrl: c.imageUrl || "",
      descriptionTh: c.descriptionTh || "",
      descriptionEn: c.descriptionEn || "",
      sortOrder: c.sortOrder,
      visible: c.visible,
    });
    setError(null);
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await upsertCertificateAction(form.id || null, {
      ...form,
      titleEn: form.titleEn || null,
      credentialId: form.credentialId || null,
      credentialUrl: form.credentialUrl || null,
      imageUrl: form.imageUrl || null,
      descriptionTh: form.descriptionTh || null,
      descriptionEn: form.descriptionEn || null,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "บันทึกไม่สำเร็จ");
      return;
    }
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            จัดการใบรับรอง, รางวัล และกิจกรรม (Certificates)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            อัปโหลดรูปใบเซอร์เข้า Google Drive 4TB พร้อมแนบลิงก์ตรวจสอบ Credential
          </p>
        </div>
        {!editing && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            เพิ่มใบรับรองใหม่
          </Button>
        )}
      </div>

      {editing && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {form.id ? "แก้ไขใบรับรอง" : "เพิ่มใบรับรองใหม่"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(false)}
            >
              <X className="h-4 w-4" />
              ปิด
            </Button>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>ชื่อใบรับรอง / รางวัล (TH) *</Label>
                <Input
                  required
                  value={form.titleTh}
                  onChange={(e) =>
                    setForm({ ...form, titleTh: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Certificate Title (EN — Optional)</Label>
                <Input
                  value={form.titleEn}
                  onChange={(e) =>
                    setForm({ ...form, titleEn: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>สถาบันผู้ออก (Issuer) *</Label>
                <Input
                  required
                  value={form.issuer}
                  onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                  placeholder="เช่น Microsoft, Coursera, Udemy"
                />
              </div>
              <div>
                <Label>วันที่ได้รับ *</Label>
                <Input
                  type="date"
                  required
                  value={form.issueDate}
                  onChange={(e) =>
                    setForm({ ...form, issueDate: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Credential ID</Label>
                <Input
                  value={form.credentialId}
                  onChange={(e) =>
                    setForm({ ...form, credentialId: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Credential Verification URL</Label>
                <Input
                  value={form.credentialUrl}
                  onChange={(e) =>
                    setForm({ ...form, credentialUrl: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>
            </div>

            <MediaUploader
              label="รูปภาพใบรับรอง (Certificate Image)"
              folder="certificates"
              accept="image/jpeg,image/png,image/webp"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>คำอธิบายเพิ่มเติม (TH)</Label>
                <Textarea
                  rows={2}
                  value={form.descriptionTh}
                  onChange={(e) =>
                    setForm({ ...form, descriptionTh: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Description (EN — Optional)</Label>
                <Textarea
                  rows={2}
                  value={form.descriptionEn}
                  onChange={(e) =>
                    setForm({ ...form, descriptionEn: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <ToggleSwitch
                checked={form.visible}
                onChange={(next) => setForm({ ...form, visible: next })}
                label="แสดงบนหน้าเว็บ"
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(false)}
                >
                  ยกเลิก
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  บันทึกใบรับรอง
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {initialItems.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          <Award className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          ยังไม่มีข้อมูลใบรับรอง กดปุ่ม &ldquo;เพิ่มใบรับรองใหม่&rdquo; เพื่อเริ่มต้นได้เลยครับ
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {initialItems.map((cert) => (
            <Card key={cert.id} className="p-5 flex items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {cert.titleTh}
                  </h3>
                  {!cert.visible && <Badge variant="warning">ซ่อน</Badge>}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cert.issuer} · {formatMonthYear(cert.issueDate, "th")}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-slate-500 hover:text-blue-600"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => openEdit(cert)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  แก้ไข
                </Button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`ลบใบรับรอง "${cert.titleTh}"?`)) return;
                    await deleteCertificateAction(cert.id);
                    router.refresh();
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
