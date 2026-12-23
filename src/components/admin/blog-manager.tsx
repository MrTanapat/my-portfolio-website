"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
      setError(res.error || "บันทึกบทความไม่สำเร็จ");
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
            บทความ & บันทึกนักพัฒนา (Blog / Dev Notes)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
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
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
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
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
              <button
                type="button"
                onClick={() => setLangTab("th")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  langTab === "th"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                🇹🇭 เนื้อหาภาษาไทย (หลัก *)
              </button>
              <button
                type="button"
                onClick={() => setLangTab("en")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  langTab === "en"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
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
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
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

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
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
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {post.titleTh}
                </h3>
                {post.titleEn && <Badge variant="outline">TH/EN</Badge>}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                /blog/{post.slug} · {post.readingTimeMin} นาที ·{" "}
                {post.viewCount} views · อัปเดต {formatDate(post.updatedAt)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/blog/${post.slug}`}
                target="_blank"
                className="p-1.5 text-slate-500 hover:text-blue-600"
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
                onClick={async () => {
                  if (!confirm(`ลบบทความ "${post.titleTh}"?`)) return;
                  await deleteBlogPostAction(post.id);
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
    </div>
  );
}
