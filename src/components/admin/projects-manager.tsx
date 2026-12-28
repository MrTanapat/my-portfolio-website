"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import type { Project } from "@prisma/client";
import {
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  upsertProjectAction,
} from "@/actions/admin";
import { MediaUploader } from "@/components/admin/media-uploader";
import { MarkdownSplitEditor } from "@/components/admin/markdown-split-editor";
import { RoleMultiSelect } from "@/components/admin/role-multi-select";
import {
  HIRING_ROLE_LABELS,
  isHiringRole,
  type HiringRole,
} from "@/lib/hiring-lens";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Tag,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const EMPTY_FORM = {
  id: "",
  slug: "",
  titleTh: "",
  titleEn: "",
  summaryTh: "",
  summaryEn: "",
  contentMdTh: "",
  contentMdEn: "",
  coverImageUrl: "",
  technologiesText: "",
  roles: [] as HiringRole[],
  demoUrl: "",
  githubUrl: "",
  featured: false,
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  sortOrder: 0,
};

export function ProjectsManager({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [langTab, setLangTab] = React.useState<"th" | "en">("th");
  const [form, setForm] = React.useState(EMPTY_FORM);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, sortOrder: initialProjects.length + 1 });
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const openEdit = (p: Project) => {
    setForm({
      id: p.id,
      slug: p.slug,
      titleTh: p.titleTh,
      titleEn: p.titleEn || "",
      summaryTh: p.summaryTh,
      summaryEn: p.summaryEn || "",
      contentMdTh: p.contentMdTh,
      contentMdEn: p.contentMdEn || "",
      coverImageUrl: p.coverImageUrl || "",
      technologiesText: p.technologies.join(", "),
      roles: p.roles.filter(isHiringRole),
      demoUrl: p.demoUrl || "",
      githubUrl: p.githubUrl || "",
      featured: p.featured,
      status: p.status,
      sortOrder: p.sortOrder,
    });
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await upsertProjectAction(form.id || null, {
      slug: form.slug || slugify(form.titleEn || form.titleTh),
      titleTh: form.titleTh,
      titleEn: form.titleEn || null,
      summaryTh: form.summaryTh,
      summaryEn: form.summaryEn || null,
      contentMdTh: form.contentMdTh,
      contentMdEn: form.contentMdEn || null,
      coverImageUrl: form.coverImageUrl || null,
      galleryUrls: [],
      technologies: form.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      roles: form.roles,
      demoUrl: form.demoUrl || null,
      githubUrl: form.githubUrl || null,
      featured: form.featured,
      status: form.status,
      sortOrder: form.sortOrder,
    });

    setSaving(false);
    if (!res.ok) {
      const msg = res.error || "บันทึกไม่สำเร็จ";
      setError(msg);
      toast.error(msg);
      return;
    }
    toast.success("บันทึกโปรเจกต์เรียบร้อยแล้ว");
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">
            จัดการผลงานโปรเจกต์ (Projects & Case Studies)
          </h1>
          <p className="text-sm text-fg-muted">
            สร้างหรืออัปเดตผลงานพร้อมเขียนเจาะลึกด้วย Markdown (Smart Fallback 2 ภาษา)
          </p>
        </div>

        {!editing && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            เพิ่มโปรเจกต์ใหม่
          </Button>
        )}
      </div>

      {editing && (
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-lg font-bold text-fg">
              {form.id ? `แก้ไขโปรเจกต์: ${form.titleTh}` : "สร้างโปรเจกต์ใหม่"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(false)}
            >
              <X className="h-4 w-4" />
              ปิดหน้าต่าง
            </Button>
          </div>

          {error && (
            <div className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Language Switch Tabs */}
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <button
                type="button"
                onClick={() => setLangTab("th")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  langTab === "th"
                    ? "bg-primary-solid text-primary-solid-fg"
                    : "bg-surface-muted text-fg-muted  "
                }`}
              >
                🇹🇭 เนื้อหาภาษาไทย (หลัก *)
              </button>
              <button
                type="button"
                onClick={() => setLangTab("en")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  langTab === "en"
                    ? "bg-primary-solid text-primary-solid-fg"
                    : "bg-surface-muted text-fg-muted  "
                }`}
              >
                🇬🇧 English (Optional — ถ้าว่างดึงภาษาไทยอัตโนมัติ)
              </button>
            </div>

            {langTab === "th" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>ชื่อโปรเจกต์ (TH) *</Label>
                    <Input
                      required
                      value={form.titleTh}
                      onChange={(e) => {
                        const titleTh = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          titleTh,
                          slug: prev.id ? prev.slug : slugify(prev.titleEn || titleTh),
                        }));
                      }}
                      placeholder="เช่น ระบบจัดการคลังสินค้าอัจฉริยะ"
                    />
                  </div>
                  <div>
                    <Label>URL Slug (ภาษาอังกฤษตัวเล็กและขีดกลาง) *</Label>
                    <Input
                      required
                      value={form.slug}
                      onChange={(e) =>
                        setForm({ ...form, slug: slugify(e.target.value) })
                      }
                      placeholder="smart-inventory-system"
                    />
                  </div>
                </div>

                <div>
                  <Label>คำอธิบายสั้นหน้าการ์ด Summary (TH) *</Label>
                  <Textarea
                    rows={2}
                    required
                    value={form.summaryTh}
                    onChange={(e) =>
                      setForm({ ...form, summaryTh: e.target.value })
                    }
                  />
                </div>

                <MarkdownSplitEditor
                  label="รายละเอียดเชิงลึก Case Study Markdown (TH) *"
                  folder="projects"
                  value={form.contentMdTh}
                  onChange={(val) => setForm({ ...form, contentMdTh: val })}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label>Project Title (EN — Optional)</Label>
                  <Input
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm({ ...form, titleEn: e.target.value })
                    }
                    placeholder="Leave blank to fallback to Thai title"
                  />
                </div>
                <div>
                  <Label>Short Summary (EN — Optional)</Label>
                  <Textarea
                    rows={2}
                    value={form.summaryEn}
                    onChange={(e) =>
                      setForm({ ...form, summaryEn: e.target.value })
                    }
                  />
                </div>
                <MarkdownSplitEditor
                  label="Case Study Markdown (EN — Optional)"
                  folder="projects"
                  value={form.contentMdEn}
                  onChange={(val) => setForm({ ...form, contentMdEn: val })}
                />
              </div>
            )}

            <MediaUploader
              label="รูปปกโปรเจกต์ (Cover Image)"
              folder="projects"
              accept="image/jpeg,image/png,image/webp,image/gif"
              value={form.coverImageUrl}
              onChange={(url) => setForm({ ...form, coverImageUrl: url })}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Technologies (คั่นด้วย ,)</Label>
                <Input
                  value={form.technologiesText}
                  onChange={(e) =>
                    setForm({ ...form, technologiesText: e.target.value })
                  }
                  placeholder="Next.js, TypeScript, Prisma, PostgreSQL"
                />
              </div>
              <div>
                <Label>Live Demo URL</Label>
                <Input
                  value={form.demoUrl}
                  onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <Label>GitHub Repository URL</Label>
                <Input
                  value={form.githubUrl}
                  onChange={(e) =>
                    setForm({ ...form, githubUrl: e.target.value })
                  }
                  placeholder="https://github.com/MrTanapat/..."
                />
              </div>
            </div>

            <RoleMultiSelect
              value={form.roles}
              onChange={(roles) => setForm({ ...form, roles })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 items-center">
              <div>
                <Label>สถานะการแสดงผล</Label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "PUBLISHED" | "DRAFT",
                    })
                  }
                  className="flex h-10 w-full rounded-control border border-border-strong bg-surface px-3 text-small text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <option value="PUBLISHED">เผยแพร่ (PUBLISHED)</option>
                  <option value="DRAFT">ฉบับร่าง (DRAFT - ซ่อนไว้ก่อน)</option>
                </select>
              </div>
              <div>
                <Label>ลำดับแสดงผล (เลขน้อยขึ้นก่อน)</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                />
              </div>
              <div className="pt-4">
                <ToggleSwitch
                  checked={form.featured}
                  onChange={(next) => setForm({ ...form, featured: next })}
                  label="ปักหมุดหน้าแรก (Featured)"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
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
                บันทึกผลงาน
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Projects Table / Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialProjects.map((proj) => (
          <Card key={proj.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex gap-4">
              {proj.coverImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={proj.coverImageUrl}
                  alt={proj.titleTh}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover border border-border"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-fg truncate">
                    {proj.titleTh}
                  </h3>
                  <Badge
                    variant={proj.status === "PUBLISHED" ? "success" : "warning"}
                  >
                    {proj.status}
                  </Badge>
                  {proj.titleEn && <Badge variant="outline">TH/EN</Badge>}
                </div>
                <p className="text-xs text-fg-muted line-clamp-2">
                  {proj.summaryTh}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {proj.roles.filter(isHiringRole).map((r) => (
                    <Tag key={r} variant="match" size="sm">
                      {HIRING_ROLE_LABELS[r].th}
                    </Tag>
                  ))}
                  {proj.technologies.slice(0, 5).map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] text-fg-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const nextFeatured = !proj.featured;
                    await toggleProjectFeaturedAction(proj.id, nextFeatured);
                    toast.success(
                      nextFeatured
                        ? `ปักหมุด "${proj.titleTh}" แล้ว`
                        : `นำ "${proj.titleTh}" ออกจากการปักหมุดแล้ว`
                    );
                    router.refresh();
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    proj.featured
                      ? "bg-warning-soft text-warning"
                      : "bg-surface-muted text-fg-muted"
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${proj.featured ? "fill-current" : ""}`}
                  />
                  Featured
                </button>
                <span className="text-xs text-fg-muted">
                  {proj.viewCount} views
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/projects/${proj.slug}`}
                  target="_blank"
                  className="rounded-lg p-1.5 text-fg-muted hover:bg-surface-muted"
                  title="เปิดหน้า Case Study"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => openEdit(proj)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  แก้ไข
                </Button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmTarget({ id: proj.id, label: proj.titleTh })
                  }
                  className="rounded-lg p-1.5 text-fg-muted hover:bg-danger-soft hover:text-danger cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="ยืนยันการลบโปรเจกต์"
        description={
          confirmTarget
            ? `ต้องการลบโปรเจกต์ "${confirmTarget.label}" ใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบโปรเจกต์"
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setDeleting(true);
          try {
            await deleteProjectAction(confirmTarget.id);
            toast.success("ลบโปรเจกต์แล้ว");
            setConfirmTarget(null);
            router.refresh();
          } catch {
            toast.error("ลบโปรเจกต์ไม่สำเร็จ");
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
