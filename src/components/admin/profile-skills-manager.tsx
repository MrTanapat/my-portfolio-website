"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Profile, Skill, SkillCategory } from "@prisma/client";
import { Plus, Save, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import {
  deleteSkillAction,
  deleteSkillCategoryAction,
  updateProfileAction,
  upsertSkillAction,
  upsertSkillCategoryAction,
} from "@/actions/admin";
import { MediaUploader } from "@/components/admin/media-uploader";
import { RoleMultiSelect } from "@/components/admin/role-multi-select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  CATEGORY_COLOR_LABELS,
  getCategoryColorClass,
  HIRING_ROLE_LABELS,
  isHiringRole,
  normalizeCategoryColor,
  SKILL_CATEGORY_COLORS,
  type HiringRole,
  type SkillCategoryColor,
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

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

export function ProfileSkillsManager({
  initialProfile,
  initialCategories,
}: {
  initialProfile: Profile | null;
  initialCategories: CategoryWithSkills[];
}) {
  const [confirmCat, setConfirmCat] = React.useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deletingCat, setDeletingCat] = React.useState(false);
  const router = useRouter();
  const social = (initialProfile?.socialLinks ?? {}) as Record<string, string>;

  const [form, setForm] = React.useState({
    fullNameTh: initialProfile?.fullNameTh || "",
    fullNameEn: initialProfile?.fullNameEn || "",
    headlineTh: initialProfile?.headlineTh || "",
    headlineEn: initialProfile?.headlineEn || "",
    subheadlineTh: initialProfile?.subheadlineTh || "",
    subheadlineEn: initialProfile?.subheadlineEn || "",
    bioTh: initialProfile?.bioTh || "",
    bioEn: initialProfile?.bioEn || "",
    locationTh: initialProfile?.locationTh || "",
    locationEn: initialProfile?.locationEn || "",
    email: initialProfile?.email || "",
    phone: initialProfile?.phone || "",
    avatarUrl: initialProfile?.avatarUrl || "",
    resumeUrl: initialProfile?.resumeUrl || "",
    openToWork: initialProfile?.openToWork ?? true,
    openToWorkTextTh: initialProfile?.openToWorkTextTh || "",
    openToWorkTextEn: initialProfile?.openToWorkTextEn || "",
    yearsExperience: initialProfile?.yearsExperience || "1+",
    focusStackText: (initialProfile?.focusStack || []).join(", "),
    github: social.github || "",
    linkedin: social.linkedin || "",
    twitter: social.twitter || "",
    website: social.website || "",
  });

  const [savingProfile, setSavingProfile] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Skill Category Form
  const [catForm, setCatForm] = React.useState({
    id: "" as string,
    nameTh: "",
    nameEn: "",
    icon: "Code",
    color: "lens" as SkillCategoryColor,
    sortOrder: 0,
  });

  // Skill Form (create & edit)
  const [skillForm, setSkillForm] = React.useState({
    id: "" as string,
    categoryId: initialCategories[0]?.id || "",
    name: "",
    level: 85,
    badge: "Core",
    roles: [] as HiringRole[],
    sortOrder: 0,
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setFeedback(null);
    setError(null);

    const res = await updateProfileAction({
      fullNameTh: form.fullNameTh,
      fullNameEn: form.fullNameEn,
      headlineTh: form.headlineTh,
      headlineEn: form.headlineEn,
      subheadlineTh: form.subheadlineTh,
      subheadlineEn: form.subheadlineEn,
      bioTh: form.bioTh,
      bioEn: form.bioEn,
      locationTh: form.locationTh,
      locationEn: form.locationEn,
      email: form.email,
      phone: form.phone,
      avatarUrl: form.avatarUrl,
      resumeUrl: form.resumeUrl,
      openToWork: form.openToWork,
      openToWorkTextTh: form.openToWorkTextTh,
      openToWorkTextEn: form.openToWorkTextEn,
      yearsExperience: form.yearsExperience,
      focusStack: form.focusStackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      socialLinks: {
        github: form.github,
        linkedin: form.linkedin,
        twitter: form.twitter,
        website: form.website,
      },
    });

    setSavingProfile(false);
    if (!res.ok) {
      setError(res.error || "บันทึกไม่สำเร็จ");
      return;
    }
    setFeedback("บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว!");
    router.refresh();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await upsertSkillCategoryAction(catForm.id || null, {
      nameTh: catForm.nameTh,
      nameEn: catForm.nameEn || catForm.nameTh,
      icon: catForm.icon,
      color: catForm.color,
      sortOrder: catForm.sortOrder,
      visible: true,
    });
    if (!res.ok) {
      setError(res.error || "บันทึกหมวดหมู่ไม่สำเร็จ");
      return;
    }
    setCatForm({
      id: "",
      nameTh: "",
      nameEn: "",
      icon: "Code",
      color: "lens",
      sortOrder: 0,
    });
    router.refresh();
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!skillForm.categoryId) {
      setError("กรุณาเลือกหมวดหมู่ทักษะก่อน");
      return;
    }
    const res = await upsertSkillAction(skillForm.id || null, {
      categoryId: skillForm.categoryId,
      name: skillForm.name,
      level: skillForm.level,
      badge: skillForm.badge,
      roles: skillForm.roles,
      sortOrder: skillForm.sortOrder,
      visible: true,
    });
    if (!res.ok) {
      setError(res.error || "บันทึกทักษะไม่สำเร็จ");
      return;
    }
    setSkillForm((prev) => ({ ...prev, id: "", name: "", roles: [] }));
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-fg">
          จัดการโปรไฟล์, Resume และทักษะ (Skills)
        </h1>
        <p className="text-sm text-fg-muted">
          รองรับข้อมูล 2 ภาษา (TH / EN) พร้อมอัปโหลดรูปโปรไฟล์และไฟล์ PDF Resume เข้า Google Drive 4TB หรือ Server
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <h2 className="text-lg font-semibold text-fg">
              ข้อมูลส่วนตัว & ป้ายสถานะรับงาน
            </h2>
            <ToggleSwitch
              checked={form.openToWork}
              onChange={(next) => setForm({ ...form, openToWork: next })}
              label="แสดงป้าย Open to Work หน้าแรก"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>ชื่อ-นามสกุล (ภาษาไทย) *</Label>
              <Input
                required
                value={form.fullNameTh}
                onChange={(e) => setForm({ ...form, fullNameTh: e.target.value })}
              />
            </div>
            <div>
              <Label>Full Name (English) *</Label>
              <Input
                required
                value={form.fullNameEn}
                onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })}
              />
            </div>

            <div>
              <Label>Headline (TH) *</Label>
              <Input
                required
                value={form.headlineTh}
                onChange={(e) => setForm({ ...form, headlineTh: e.target.value })}
              />
            </div>
            <div>
              <Label>Headline (EN) *</Label>
              <Input
                required
                value={form.headlineEn}
                onChange={(e) => setForm({ ...form, headlineEn: e.target.value })}
              />
            </div>

            <div>
              <Label>คำโปรยรอง Subheadline (TH)</Label>
              <Input
                value={form.subheadlineTh}
                onChange={(e) =>
                  setForm({ ...form, subheadlineTh: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Subheadline (EN)</Label>
              <Input
                value={form.subheadlineEn}
                onChange={(e) =>
                  setForm({ ...form, subheadlineEn: e.target.value })
                }
              />
            </div>

            <div>
              <Label>ข้อความป้าย Open to Work (TH)</Label>
              <Input
                value={form.openToWorkTextTh}
                onChange={(e) =>
                  setForm({ ...form, openToWorkTextTh: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Open to Work Badge Text (EN)</Label>
              <Input
                value={form.openToWorkTextEn}
                onChange={(e) =>
                  setForm({ ...form, openToWorkTextEn: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>ประวัติเกี่ยวกับผม Bio (TH) *</Label>
              <Textarea
                rows={5}
                required
                value={form.bioTh}
                onChange={(e) => setForm({ ...form, bioTh: e.target.value })}
              />
            </div>
            <div>
              <Label>About Bio (EN) *</Label>
              <Textarea
                rows={5}
                required
                value={form.bioEn}
                onChange={(e) => setForm({ ...form, bioEn: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MediaUploader
              label="รูปโปรไฟล์ (Avatar Image)"
              folder="profile"
              accept="image/jpeg,image/png,image/webp"
              value={form.avatarUrl}
              onChange={(url) => setForm({ ...form, avatarUrl: url })}
            />
            <MediaUploader
              label="ไฟล์เรซูเม่ (Resume PDF หรือลิงก์)"
              folder="resume"
              accept="application/pdf"
              value={form.resumeUrl}
              onChange={(url) => setForm({ ...form, resumeUrl: url })}
              placeholder="อัปโหลดไฟล์ .pdf (<= 4.5MB) หรือวางลิงก์ภายนอก"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label>อีเมลติดต่อ *</Label>
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <Label>เบอร์โทรศัพท์</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>ที่อยู่ (TH)</Label>
              <Input
                value={form.locationTh}
                onChange={(e) => setForm({ ...form, locationTh: e.target.value })}
              />
            </div>
            <div>
              <Label>Location (EN)</Label>
              <Input
                value={form.locationEn}
                onChange={(e) => setForm({ ...form, locationEn: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>จำนวนปีประสบการณ์ (เช่น 2+)</Label>
              <Input
                value={form.yearsExperience}
                onChange={(e) =>
                  setForm({ ...form, yearsExperience: e.target.value })
                }
              />
            </div>
            <div className="md:col-span-3">
              <Label>Focus Tech Stack (คั่นด้วยเครื่องหมายจุลภาค ,)</Label>
              <Input
                value={form.focusStackText}
                onChange={(e) =>
                  setForm({ ...form, focusStackText: e.target.value })
                }
                placeholder="TypeScript, React, Next.js, Node.js, Prisma, PostgreSQL"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label>GitHub URL</Label>
              <Input
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />
            </div>
            <div>
              <Label>LinkedIn URL</Label>
              <Input
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              />
            </div>
            <div>
              <Label>X / Twitter URL</Label>
              <Input
                value={form.twitter}
                onChange={(e) => setForm({ ...form, twitter: e.target.value })}
              />
            </div>
            <div>
              <Label>Website อื่นๆ</Label>
              <Input
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              บันทึกข้อมูลโปรไฟล์
            </Button>
          </div>
        </Card>
      </form>

      {/* Skills & Categories Management */}
      <Card className="p-6 space-y-6">
        <h2 className="text-lg font-semibold text-fg">
          จัดการหมวดหมู่ทักษะ & รายการ Tech Stack
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Create Category */}
          <form
            onSubmit={handleSaveCategory}
            className="rounded-xl border border-border p-4 space-y-3"
          >
            <p className="text-sm font-semibold text-fg">
              {catForm.id ? "แก้ไขหมวดหมู่ทักษะ" : "+ เพิ่มหมวดหมู่ทักษะใหม่"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>ชื่อหมวด (TH) *</Label>
                <Input
                  required
                  value={catForm.nameTh}
                  onChange={(e) =>
                    setCatForm({ ...catForm, nameTh: e.target.value })
                  }
                  placeholder="เช่น Frontend & Mobile"
                />
              </div>
              <div>
                <Label>Category Name (EN) *</Label>
                <Input
                  required
                  value={catForm.nameEn}
                  onChange={(e) =>
                    setCatForm({ ...catForm, nameEn: e.target.value })
                  }
                  placeholder="Frontend & Mobile"
                />
              </div>
              <div>
                <Label htmlFor="skill-cat-color">สีประจำหมวด (Design Token)</Label>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-4 w-4 shrink-0 rounded-pill ${getCategoryColorClass(catForm.color)}`}
                    aria-hidden="true"
                  />
                  <select
                    id="skill-cat-color"
                    value={catForm.color}
                    onChange={(e) =>
                      setCatForm({
                        ...catForm,
                        color: normalizeCategoryColor(e.target.value),
                      })
                    }
                    className="flex h-(--field-height) w-full rounded-control border border-border-strong bg-surface px-3 text-small text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {SKILL_CATEGORY_COLORS.map((colorKey) => (
                      <option key={colorKey} value={colorKey}>
                        {CATEGORY_COLOR_LABELS[colorKey]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <Label>ลำดับแสดงผล</Label>
                <Input
                  type="number"
                  value={catForm.sortOrder}
                  onChange={(e) =>
                    setCatForm({
                      ...catForm,
                      sortOrder: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                {catForm.id ? "อัปเดตหมวดหมู่" : "สร้างหมวดหมู่"}
              </Button>
              {catForm.id && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setCatForm({
                      id: "",
                      nameTh: "",
                      nameEn: "",
                      icon: "Code",
                      color: "lens",
                      sortOrder: 0,
                    })
                  }
                >
                  ยกเลิก
                </Button>
              )}
            </div>
          </form>

          {/* Create / Edit Skill */}
          <form
            onSubmit={handleSaveSkill}
            className="rounded-xl border border-border p-4 space-y-3"
          >
            <p className="text-sm font-semibold text-fg">
              {skillForm.id ? `แก้ไขทักษะ: ${skillForm.name}` : "+ เพิ่มทักษะในหมวดหมู่"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label>เลือกหมวดหมู่ *</Label>
                <select
                  value={skillForm.categoryId}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, categoryId: e.target.value })
                  }
                  className="flex h-10 w-full rounded-control border border-border-strong bg-surface px-3 text-small text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <option value="">-- เลือกหมวดหมู่ --</option>
                  {initialCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameTh}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>ชื่อทักษะ *</Label>
                <Input
                  required
                  value={skillForm.name}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, name: e.target.value })
                  }
                  placeholder="เช่น Prisma ORM"
                />
              </div>
              <div>
                <Label>ป้ายระดับ (Badge)</Label>
                <Input
                  value={skillForm.badge}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, badge: e.target.value })
                  }
                  placeholder="Core / Advanced"
                />
              </div>
              <div className="sm:col-span-2">
                <RoleMultiSelect
                  value={skillForm.roles}
                  onChange={(roles) => setSkillForm({ ...skillForm, roles })}
                  label="ตำแหน่งที่ใช้ทักษะนี้ (Hiring Lens)"
                  hint="เลือกได้หลายตำแหน่ง"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                {skillForm.id ? "อัปเดตทักษะ" : "เพิ่มทักษะ"}
              </Button>
              {skillForm.id && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setSkillForm({
                      id: "",
                      categoryId: initialCategories[0]?.id || "",
                      name: "",
                      level: 85,
                      badge: "Core",
                      roles: [],
                      sortOrder: 0,
                    })
                  }
                >
                  ยกเลิก
                </Button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Categories List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {initialCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-border p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-3 w-3 shrink-0 rounded-pill ${getCategoryColorClass(cat.color)}`}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-fg">
                    {cat.nameTh}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCatForm({
                        id: cat.id,
                        nameTh: cat.nameTh,
                        nameEn: cat.nameEn,
                        icon: cat.icon,
                        color: normalizeCategoryColor(cat.color),
                        sortOrder: cat.sortOrder,
                      })
                    }
                    className="text-xs text-primary hover:underline px-1 cursor-pointer"
                  >
                    แก้
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmCat({ id: cat.id, label: cat.nameTh })
                    }
                    className="text-fg-muted hover:text-danger p-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {cat.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="font-medium text-fg">
                        {sk.name}
                      </span>
                      {sk.roles.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {sk.roles.filter(isHiringRole).map((r) => (
                            <Tag key={r} variant="match" size="sm">
                              {HIRING_ROLE_LABELS[r].th}
                            </Tag>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {sk.badge && <Badge variant="outline">{sk.badge}</Badge>}
                      <button
                        type="button"
                        onClick={() =>
                          setSkillForm({
                            id: sk.id,
                            categoryId: sk.categoryId,
                            name: sk.name,
                            level: sk.level,
                            badge: sk.badge || "",
                            roles: sk.roles.filter(isHiringRole),
                            sortOrder: sk.sortOrder,
                          })
                        }
                        className="text-xs text-primary hover:underline px-1 cursor-pointer"
                      >
                        แก้
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteSkillAction(sk.id);
                          router.refresh();
                        }}
                        className="text-fg-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {cat.skills.length === 0 && (
                  <p className="text-xs text-fg-muted italic">ยังไม่มีทักษะ</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmCat)}
        title="ยืนยันการลบหมวดหมู่ทักษะ"
        description={
          confirmCat
            ? `ต้องการลบหมวดหมู่ "${confirmCat.label}" และทักษะข้างในทั้งหมดใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบหมวดหมู่"
        loading={deletingCat}
        onCancel={() => setConfirmCat(null)}
        onConfirm={async () => {
          if (!confirmCat) return;
          setDeletingCat(true);
          try {
            await deleteSkillCategoryAction(confirmCat.id);
            toast.success("ลบหมวดหมู่แล้ว");
            setConfirmCat(null);
            router.refresh();
          } catch {
            toast.error("ลบหมวดหมู่ไม่สำเร็จ");
          } finally {
            setDeletingCat(false);
          }
        }}
      />
    </div>
  );
}
