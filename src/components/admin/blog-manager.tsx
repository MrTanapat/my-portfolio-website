"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import type { BlogPost } from "@prisma/client";
import {
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { deleteBlogPostAction, upsertBlogPostAction } from "@/actions/admin";
import { MediaUploader } from "@/components/admin/media-uploader";
import { MarkdownSplitEditor } from "@/components/admin/markdown-split-editor";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/primitives";
import { formatDate, slugify } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const EMPTY_POST = {
  id: "",
  slug: "",
  titleTh: "",
  titleEn: "",
  excerptTh: "",
  excerptEn: "",
  contentMdTh: "",
  contentMdEn: "",
  coverImageUrl: "",
  tagsText: "",
  status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  featured: false,
};

export function BlogManager({ initialPosts }: { initialPosts: BlogPost[] }) {
  const router = useRouter();
  const [confirmTarget, setConfirmTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [langTab, setLangTab] = React.useState<"th" | "en">("th");
  const [form, setForm] = React.useState(EMPTY_POST);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_POST);
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const openEdit = (p: BlogPost) => {
    setForm({
      id: p.id,
      slug: p.slug,
      titleTh: p.titleTh,
      titleEn: p.titleEn || "",
      excerptTh: p.excerptTh,
      excerptEn: p.excerptEn || "",
      contentMdTh: p.contentMdTh,
      contentMdEn: p.contentMdEn || "",
      coverImageUrl: p.coverImageUrl || "",
      tagsText: p.tags.join(", "),
      status: p.status,
      featured: p.featured,
    });
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await upsertBlogPostAction(form.id || null, {
      slug: form.slug || slugify(form.titleEn || form.titleTh),
      titleTh: form.titleTh,
      titleEn: form.titleEn || null,
      excerptTh: form.excerptTh,
      excerptEn: form.excerptEn || null,
      contentMdTh: form.contentMdTh,
      contentMdEn: form.contentMdEn || null,
      coverImageUrl: form.coverImageUrl || null,
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
      featured: form.featured,
    });

    setSaving(false);
    if (!res.ok) {
      const msg = res.error || "บันทึกบทความไม่สำเร็จ";
      setError(msg);
      toast.error(msg);
      return;
    }
    toast.success("บันทึกบทความเรียบร้อยแล้ว");
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">
            บทความ & บันทึกนักพัฒนา (Blog / Dev Notes)
          </h1>
          <p className="text-sm text-fg-muted">
            เขียนสรุปความรู้ด้วย Markdown (ก๊อปปี้จาก Notion มาวางได้ทันที) พร้อมคำนวณเวลาอ่านอัตโนมัติ
          </p>
        </div>
        {!editing && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            เขียนบทความใหม่
          </Button>
        )}
      </div>

      {editing && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-fg">
              {form.id ? `แก้ไขบทความ: ${form.titleTh}` : "เขียนบทความใหม่"}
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
            <div className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-2">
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
                🇬🇧 English (Optional)
              </button>
            </div>

            {langTab === "th" ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>หัวข้อบทความ (TH) *</Label>
                    <Input
                      required
                      value={form.titleTh}
                      onChange={(e) => {
                        const titleTh = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          titleTh,
                          slug: prev.id
                            ? prev.slug
                            : slugify(prev.titleEn || titleTh),
                        }));
                      }}
                    />
                  </div>
                  <div>
                    <Label>URL Slug *</Label>
                    <Input
                      required
                      value={form.slug}
                      onChange={(e) =>
                        setForm({ ...form, slug: slugify(e.target.value) })
                      }
                      placeholder="prisma-postgresql-tips"
                    />
                  </div>
                </div>
                <div>
                  <Label>คำโปรยย่อ Excerpt (TH) *</Label>
                  <Textarea
                    rows={2}
                    required
                    value={form.excerptTh}
                    onChange={(e) =>
                      setForm({ ...form, excerptTh: e.target.value })
                    }
                  />
                </div>
                <MarkdownSplitEditor
                  label="เนื้อหาบทความ Markdown (TH) *"
                  folder="blog"
                  rows={14}
                  value={form.contentMdTh}
                  onChange={(val) => setForm({ ...form, contentMdTh: val })}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label>Article Title (EN — Optional)</Label>
                  <Input
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm({ ...form, titleEn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Excerpt (EN — Optional)</Label>
                  <Textarea
                    rows={2}
                    value={form.excerptEn}
                    onChange={(e) =>
                      setForm({ ...form, excerptEn: e.target.value })
                    }
                  />
                </div>
                <MarkdownSplitEditor
                  label="Article Content Markdown (EN — Optional)"
                  folder="blog"
                  rows={14}
                  value={form.contentMdEn}
                  onChange={(val) => setForm({ ...form, contentMdEn: val })}
                />
              </div>
            )}

            <MediaUploader
              label="รูปปกบทความ (Cover Image — Optional)"
              folder="blog"
              accept="image/jpeg,image/png,image/webp"
              value={form.coverImageUrl}
              onChange={(url) => setForm({ ...form, coverImageUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <Label>Tags (คั่นด้วย ,)</Label>
                <Input
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm({ ...form, tagsText: e.target.value })
                  }
                  placeholder="TypeScript, Prisma, AI"
                />
              </div>
              <div>
                <Label>สถานะ</Label>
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
                  <option value="DRAFT">ฉบับร่าง (DRAFT)</option>
                </select>
              </div>
              <div className="pt-4">
                <ToggleSwitch
                  checked={form.featured}
                  onChange={(next) => setForm({ ...form, featured: next })}
                  label="แสดงหน้าแรก"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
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
                บันทึกบทความ
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {initialPosts.map((post) => (
          <Card
            key={post.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant={post.status === "PUBLISHED" ? "success" : "warning"}
                >
                  {post.status}
                </Badge>
                <h3 className="text-base font-bold text-fg truncate">
                  {post.titleTh}
                </h3>
                {post.titleEn && <Badge variant="outline">TH/EN</Badge>}
              </div>
              <p className="text-xs text-fg-muted">
                /blog/{post.slug} · {post.readingTimeMin} นาที ·{" "}
                {post.viewCount} views · อัปเดต {formatDate(post.updatedAt)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/blog/${post.slug}`}
                target="_blank"
                aria-label={`เปิดดูบทความ ${post.titleTh}`}
                className="p-1.5 text-fg-muted hover:text-primary"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => openEdit(post)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                แก้ไข
              </Button>
              <button
                type="button"
                aria-label={`ลบบทความ ${post.titleTh}`}
                onClick={() =>
                  setConfirmTarget({ id: post.id, label: post.titleTh })
                }
                className="p-1.5 text-fg-muted hover:text-danger cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="ยืนยันการลบบทความ"
        description={
          confirmTarget
            ? `ต้องการลบบทความ "${confirmTarget.label}" ใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบบทความ"
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setDeleting(true);
          try {
            await deleteBlogPostAction(confirmTarget.id);
            toast.success("ลบบทความแล้ว");
            setConfirmTarget(null);
            router.refresh();
          } catch {
            toast.error("ลบบทความไม่สำเร็จ");
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
