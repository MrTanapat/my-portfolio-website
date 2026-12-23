"use client";

import * as React from "react";
import {
  Bold,
  Code,
  FileCode2,
  Heading2,
  ImagePlus,
  Link as LinkIcon,
  List,
  Loader2,
} from "lucide-react";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { Label, Textarea } from "@/components/ui/primitives";
import type { MediaFolder } from "@/lib/storage/folders";
import { cn } from "@/lib/utils";

export function MarkdownSplitEditor({
  label,
  value,
  onChange,
  folder = "media",
  placeholder = "เขียนเนื้อหาด้วย Markdown... (ลากรูปภาพมาวางในช่องนี้เพื่ออัปโหลดเข้า Google Drive / Server ได้ทันที)",
  rows = 12,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  folder?: MediaFolder;
  placeholder?: string;
  rows?: number;
}) {
  const [mode, setMode] = React.useState<"split" | "write" | "preview">("split");
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const insertSnippet = (before: string, after = "") => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const replacement = `${before}${selected || "ข้อความ"}${after}`;
    const next = value.slice(0, start) + replacement + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + (selected || "ข้อความ").length);
    });
  };

  const uploadAndEmbedImage = async (file: File) => {
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        asset?: { url: string; originalName: string };
      };

      if (!json.ok || !json.asset) {
        setUploadError(json.error || "อัปโหลดรูปไม่สำเร็จ");
        return;
      }

      const mdTag = `\n![${json.asset.originalName}](${json.asset.url})\n`;
      const el = textareaRef.current;
      if (el) {
        const pos = el.selectionStart;
        onChange(value.slice(0, pos) + mdTag + value.slice(pos));
      } else {
        onChange(value + mdTag);
      }
    } catch {
      setUploadError("เกิดข้อผิดพลาดระหว่างอัปโหลดรูป");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLTextAreaElement>) => {
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      e.preventDefault();
      uploadAndEmbedImage(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="mb-0">{label}</Label>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-0.5 text-xs">
          {(["split", "write", "preview"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition cursor-pointer",
                mode === m
                  ? "bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400"
              )}
            >
              {m === "split" ? "Split View" : m === "write" ? "Write" : "Preview"}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-300 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900/90">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2 py-1.5">
          <button
            type="button"
            title="Heading 2"
            onClick={() => insertSnippet("\n## ", "\n")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Bold"
            onClick={() => insertSnippet("**", "**")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Bullet List"
            onClick={() => insertSnippet("\n- ", "")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Inline Code"
            onClick={() => insertSnippet("`", "`")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Code Block (TypeScript)"
            onClick={() => insertSnippet("\n```ts\n", "\n```\n")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileCode2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Link"
            onClick={() => insertSnippet("[", "](https://)")}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <LinkIcon className="h-4 w-4" />
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadAndEmbedImage(file);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            {uploading ? "กำลังอัปโหลดรูป..." : "แทรกรูปภาพ (Google Drive / Local)"}
          </button>
        </div>

        <div
          className={cn(
            "grid",
            mode === "split" ? "grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800" : "grid-cols-1"
          )}
        >
          {(mode === "write" || mode === "split") && (
            <Textarea
              ref={textareaRef}
              rows={rows}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onDrop={handleDrop}
              placeholder={placeholder}
              className="rounded-none border-0 font-mono text-xs sm:text-sm focus-visible:ring-0 resize-y min-h-[260px]"
            />
          )}

          {(mode === "preview" || mode === "split") && (
            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 overflow-y-auto max-h-[520px] min-h-[260px]">
              {value.trim() ? (
                <MarkdownRenderer content={value} />
              ) : (
                <p className="text-sm text-slate-400 italic">
                  ตัวอย่างการแสดงผล Markdown จะปรากฏที่นี่...
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}
    </div>
  );
}
