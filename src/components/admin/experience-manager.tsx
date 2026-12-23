"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Experience } from "@prisma/client";
import { Edit3, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import {
  deleteExperienceAction,
  upsertExperienceAction,
} from "@/actions/admin";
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
  ToggleSwitch,
} from "@/components/ui/primitives";
import { formatMonthYear } from "@/lib/utils";

const EMPTY_EXP = {
  id: "",
  type: "WORK" as "WORK" | "INTERNSHIP" | "EDUCATION",
  orgNameTh: "",
  orgNameEn: "",
  roleTh: "",
  roleEn: "",
  locationTh: "",
  locationEn: "",
  descriptionMdTh: "",
  descriptionMdEn: "",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: "",
  isCurrent: false,
  technologiesText: "",
  roles: [] as HiringRole[],
  companyUrl: "",
  sortOrder: 0,
  visible: true,
};

export function ExperienceManager({
  initialItems,
}: {
  initialItems: Experience[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [langTab, setLangTab] = React.useState<"th" | "en">("th");
  const [form, setForm] = React.useState(EMPTY_EXP);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const openCreate = () => {
    setForm({ ...EMPTY_EXP, sortOrder: initialItems.length + 1 });
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const openEdit = (item: Experience) => {
    setForm({
      id: item.id,
      type: item.type,
      orgNameTh: item.orgNameTh,
      orgNameEn: item.orgNameEn || "",
      roleTh: item.roleTh,
      roleEn: item.roleEn || "",
      locationTh: item.locationTh || "",
      locationEn: item.locationEn || "",
      descriptionMdTh: item.descriptionMdTh,
      descriptionMdEn: item.descriptionMdEn || "",
      startDate: new Date(item.startDate).toISOString().slice(0, 10),
      endDate: item.endDate
        ? new Date(item.endDate).toISOString().slice(0, 10)
        : "",
      isCurrent: item.isCurrent,
      technologiesText: item.technologies.join(", "),
      roles: item.roles.filter(isHiringRole),
      companyUrl: item.companyUrl || "",
      sortOrder: item.sortOrder,
      visible: item.visible,
    });
    setLangTab("th");
    setError(null);
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await upsertExperienceAction(form.id || null, {
      type: form.type,
      orgNameTh: form.orgNameTh,
      orgNameEn: form.orgNameEn || null,
      roleTh: form.roleTh,
      roleEn: form.roleEn || null,
      locationTh: form.locationTh || null,
      locationEn: form.locationEn || null,
      descriptionMdTh: form.descriptionMdTh,
      descriptionMdEn: form.descriptionMdEn || null,
      startDate: form.startDate,
      endDate: form.isCurrent ? null : form.endDate || null,
      isCurrent: form.isCurrent,
      technologies: form.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      roles: form.roles,
      companyUrl: form.companyUrl || null,
      sortOrder: form.sortOrder,
      visible: form.visible,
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
            ประสบการณ์ทำงาน, ฝึกงาน และการศึกษา
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            แสดงเป็น Timeline บนหน้าเว็บ (รองรับ WORK, INTERNSHIP, EDUCATION)
          </p>
        </div>
        {!editing && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            เพิ่มรายการใหม่
          </Button>
        )}
      </div>

      {editing && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {form.id ? "แก้ไขรายการ" : "เพิ่มประสบการณ์ / การศึกษา"}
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label>ประเภท *</Label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as
                        | "WORK"
                        | "INTERNSHIP"
                        | "EDUCATION",
                    })
                  }
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="WORK">ทำงานประจำ / ฟรีแลนซ์ (WORK)</option>
                  <option value="INTERNSHIP">ฝึกงาน / สหกิจ (INTERNSHIP)</option>
                  <option value="EDUCATION">การศึกษา (EDUCATION)</option>
                </select>
              </div>
              <div>
                <Label>วันที่เริ่มต้น *</Label>
                <Input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>วันที่สิ้นสุด</Label>
                <Input
                  type="date"
                  disabled={form.isCurrent}
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 py-1">
              <ToggleSwitch
                checked={form.isCurrent}
                onChange={(next) => setForm({ ...form, isCurrent: next })}
                label="ยังทำอยู่ถึงปัจจุบัน (Present)"
              />
              <ToggleSwitch
                checked={form.visible}
                onChange={(next) => setForm({ ...form, visible: next })}
                label="แสดงบนหน้าเว็บ"
              />
            </div>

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
                🇹🇭 ภาษาไทย (หลัก *)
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>ตำแหน่ง / วุฒิการศึกษา (TH) *</Label>
                    <Input
                      required
                      value={form.roleTh}
                      onChange={(e) =>
                        setForm({ ...form, roleTh: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>ชื่อบริษัท / มหาวิทยาลัย (TH) *</Label>
                    <Input
                      required
                      value={form.orgNameTh}
                      onChange={(e) =>
                        setForm({ ...form, orgNameTh: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>สถานที่ (TH)</Label>
                    <Input
                      value={form.locationTh}
                      onChange={(e) =>
                        setForm({ ...form, locationTh: e.target.value })
                      }
                    />
                  </div>
                </div>
                <MarkdownSplitEditor
                  label="รายละเอียดผลงาน / หน้าที่รับผิดชอบ Markdown (TH) *"
                  folder="media"
                  rows={8}
                  value={form.descriptionMdTh}
                  onChange={(val) => setForm({ ...form, descriptionMdTh: val })}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Role / Degree (EN)</Label>
                    <Input
                      value={form.roleEn}
                      onChange={(e) =>
                        setForm({ ...form, roleEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Company / Institution (EN)</Label>
                    <Input
                      value={form.orgNameEn}
                      onChange={(e) =>
                        setForm({ ...form, orgNameEn: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label>Location (EN)</Label>
                    <Input
                      value={form.locationEn}
                      onChange={(e) =>
                        setForm({ ...form, locationEn: e.target.value })
                      }
                    />
                  </div>
                </div>
                <MarkdownSplitEditor
                  label="Highlights Markdown (EN — Optional)"
                  folder="media"
                  rows={8}
                  value={form.descriptionMdEn}
                  onChange={(val) => setForm({ ...form, descriptionMdEn: val })}
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label>Technologies / Skills ที่ใช้ (คั่นด้วย ,)</Label>
                <Input
                  value={form.technologiesText}
                  onChange={(e) =>
                    setForm({ ...form, technologiesText: e.target.value })
                  }
                  placeholder="TypeScript, React Native, Node.js, Prisma, PostgreSQL"
                />
              </div>
              <div>
                <Label>ลำดับแสดงผล</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <RoleMultiSelect
              value={form.roles}
              onChange={(roles) => setForm({ ...form, roles })}
            />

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
                บันทึกรายการ
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {initialItems.map((item) => (
          <Card
            key={item.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant={
                    item.type === "EDUCATION"
                      ? "warning"
                      : item.type === "INTERNSHIP"
                        ? "default"
                        : "success"
                  }
                >
                  {item.type}
                </Badge>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.roleTh} — {item.orgNameTh}
                </h3>
                {!item.visible && <Badge variant="danger">ซ่อนอยู่</Badge>}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMonthYear(item.startDate, "th")} –{" "}
                {item.isCurrent
                  ? "ปัจจุบัน"
                  : formatMonthYear(item.endDate, "th")}
              </p>
              {item.roles.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.roles.filter(isHiringRole).map((r) => (
                    <Tag key={r} variant="match" size="sm">
                      {HIRING_ROLE_LABELS[r].th}
                    </Tag>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => openEdit(item)}
              >
                <Edit3 className="h-3.5 w-3.5" />
                แก้ไข
              </Button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm(`ลบรายการ "${item.roleTh}"?`)) return;
                  await deleteExperienceAction(item.id);
                  router.refresh();
                }}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 cursor-pointer"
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
