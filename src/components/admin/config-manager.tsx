"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { SiteConfig } from "@prisma/client";
import {
  BellRing,
  CheckCircle2,
  KeyRound,
  Loader2,
  Save,
  Send,
} from "lucide-react";
import {
  changeAdminPasswordAction,
  testNotificationAction,
  updateSiteConfigAction,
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

export function ConfigManager({
  initialConfig,
  githubOAuthReady,
  googleDriveReady,
}: {
  initialConfig: SiteConfig | null;
  githubOAuthReady: boolean;
  googleDriveReady: boolean;
}) {
  const router = useRouter();
  const vis = (initialConfig?.sectionVisibility ?? {}) as Record<
    string,
    boolean
  >;
  const seo = (initialConfig?.seoDefaults ?? {}) as Record<string, string>;

  const [form, setForm] = React.useState({
    maintenanceMode: initialConfig?.maintenanceMode ?? false,
    maintenanceMessageTh:
      initialConfig?.maintenanceMessageTh ||
      "กำลังปรับปรุงระบบชั่วคราว กรุณากลับมาใหม่อีกครั้งครับ",
    maintenanceMessageEn:
      initialConfig?.maintenanceMessageEn ||
      "Scheduled maintenance in progress. Please check back soon.",
    allowPasswordLogin: initialConfig?.allowPasswordLogin ?? true,
    defaultLocale: (initialConfig?.defaultLocale as "th" | "en") || "th",
    defaultTheme:
      (initialConfig?.defaultTheme as "light" | "dark" | "system") || "dark",
    enableVisitorTracking: initialConfig?.enableVisitorTracking ?? true,
    logRetentionDays: initialConfig?.logRetentionDays ?? 90,
    discordWebhookUrl: initialConfig?.discordWebhookUrl || "",
    notifyEmail: initialConfig?.notifyEmail || "",
    resendFromEmail:
      initialConfig?.resendFromEmail || "Portfolio <onboarding@resend.dev>",
    sectionVisibility: {
      skills: vis.skills ?? true,
      experience: vis.experience ?? true,
      projects: vis.projects ?? true,
      certificates: vis.certificates ?? true,
      blog: vis.blog ?? true,
      contact: vis.contact ?? true,
    },
    seoDefaults: {
      siteTitleTh:
        seo.siteTitleTh || "ธนภัทร นุกูล — Software Engineer Portfolio",
      siteTitleEn:
        seo.siteTitleEn || "Tanapat Nukool — Software Engineer Portfolio",
      descriptionTh: seo.descriptionTh || "",
      descriptionEn: seo.descriptionEn || "",
      keywords: seo.keywords || "",
      ogImageUrl: seo.ogImageUrl || "/images/legacy/Profile.jpg",
    },
  });

  const [saving, setSaving] = React.useState(false);
  const [testingNotify, setTestingNotify] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Password Change State
  const [pwForm, setPwForm] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = React.useState(false);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.allowPasswordLogin && !githubOAuthReady) {
      setError(
        "ไม่สามารถปิด Password Login ได้ขณะที่ยังไม่ได้ตั้งค่า GitHub OAuth ใน .env (ป้องกันเจ้านายล็อกตัวเองออกจากระบบครับ)"
      );
      return;
    }

    setSaving(true);
    setFeedback(null);
    setError(null);

    const res = await updateSiteConfigAction(form);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "บันทึกไม่สำเร็จ");
      return;
    }
    setFeedback("บันทึกการตั้งค่าเว็บไซต์ (Site Config) เรียบร้อยแล้ว!");
    router.refresh();
  };

  const handleTestNotify = async () => {
    setTestingNotify(true);
    setFeedback(null);
    setError(null);
    const res = await testNotificationAction();
    setTestingNotify(false);
    if (!res.ok) {
      setError(res.error || "ส่งข้อความทดสอบไม่สำเร็จ");
      return;
    }
    setFeedback("ส่งข้อความทดสอบแจ้งเตือนสำเร็จแล้ว!");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    setFeedback(null);
    setError(null);
    const res = await changeAdminPasswordAction(pwForm);
    setSavingPw(false);
    if (!res.ok) {
      setError(res.error || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
      return;
    }
    setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setFeedback("เปลี่ยนรหัสผ่านผู้ดูแลระบบใหม่ (Argon2id) สำเร็จแล้ว!");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ตั้งค่าเว็บไซต์ & Feature Toggles (Site Config)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            ควบคุมการเปิด-ปิดแต่ละ Section, SEO, ระบบแจ้งเตือน และความปลอดภัยโดยไม่ต้องแก้โค้ด
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={googleDriveReady ? "success" : "outline"}>
            Google Drive 4TB: {googleDriveReady ? "Connected" : "Local Fallback"}
          </Badge>
          <Badge variant={githubOAuthReady ? "success" : "outline"}>
            GitHub OAuth: {githubOAuthReady ? "Ready" : "Not Set"}
          </Badge>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveConfig} className="space-y-6">
        {/* 1. Section Feature Toggles */}
        <Card className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
            1. เปิด / ปิดการแสดงผลแต่ละ Section หน้าบ้าน (Feature Flags)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                ["skills", "ส่วนทักษะและเครื่องมือ (Skills & Tech Stack)"],
                ["experience", "ส่วนประสบการณ์ทำงานและการศึกษา (Timeline)"],
                ["projects", "ส่วนผลงานโปรเจกต์ (Projects)"],
                ["certificates", "ส่วนใบรับรองและรางวัล (Certificates)"],
                ["blog", "ส่วนบทความและบันทึกนักพัฒนา (Blog / Dev Notes)"],
                ["contact", "ส่วนฟอร์มติดต่อ (Contact Form)"],
              ] as const
            ).map(([key, label]) => (
              <ToggleSwitch
                key={key}
                checked={form.sectionVisibility[key]}
                onChange={(next) =>
                  setForm({
                    ...form,
                    sectionVisibility: {
                      ...form.sectionVisibility,
                      [key]: next,
                    },
                  })
                }
                label={label}
              />
            ))}
          </div>
        </Card>

        {/* 2. General, Maintenance & Log Retention */}
        <Card className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
            2. โหมดเว็บไซต์, ภาษา/ธีมเริ่มต้น และนโยบายเก็บ Logs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>ภาษาเริ่มต้นของผู้เข้าชมใหม่</Label>
              <select
                value={form.defaultLocale}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultLocale: e.target.value as "th" | "en",
                  })
                }
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="th">ภาษาไทย (TH)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>

            <div>
              <Label>ธีมเริ่มต้น (Default Theme)</Label>
              <select
                value={form.defaultTheme}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultTheme: e.target.value as "light" | "dark" | "system",
                  })
                }
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
                <option value="system">ตามอุปกรณ์ผู้ใช้ (System)</option>
              </select>
            </div>

            <div>
              <Label>เก็บข้อมูล Log ย้อนหลัง (วัน)</Label>
              <Input
                type="number"
                min={7}
                max={3650}
                value={form.logRetentionDays}
                onChange={(e) =>
                  setForm({
                    ...form,
                    logRetentionDays: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <ToggleSwitch
              checked={form.enableVisitorTracking}
              onChange={(next) =>
                setForm({ ...form, enableVisitorTracking: next })
              }
              label="เปิดเก็บสถิติผู้เข้าชม (Visitor & Click Analytics)"
              description="คัดกรอง Bot/Crawler ออกอัตโนมัติ และเข้ารหัส IP เป็น Hash เพื่อความเป็นส่วนตัว"
            />

            <ToggleSwitch
              checked={form.maintenanceMode}
              onChange={(next) => setForm({ ...form, maintenanceMode: next })}
              label="เปิดโหมดปิดปรับปรุงชั่วคราว (Maintenance Mode)"
              description="ผู้ชมทั่วไปจะเห็นหน้าแจ้งปรับปรุง แต่เจ้านายยังเปิดเข้า /admin ได้ตามปกติ"
            />

            {form.maintenanceMode && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <Label>ข้อความแจ้งปิดปรับปรุง (TH)</Label>
                  <Input
                    value={form.maintenanceMessageTh}
                    onChange={(e) =>
                      setForm({ ...form, maintenanceMessageTh: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Maintenance Message (EN)</Label>
                  <Input
                    value={form.maintenanceMessageEn}
                    onChange={(e) =>
                      setForm({ ...form, maintenanceMessageEn: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <ToggleSwitch
              checked={form.allowPasswordLogin}
              onChange={(next) =>
                setForm({ ...form, allowPasswordLogin: next })
              }
              label="อนุญาตให้ Login หลังบ้านด้วยรหัสผ่าน (Password Login)"
              description="หากผูก GitHub OAuth เรียบร้อยแล้ว สามารถปิดสวิตช์นี้บน Production เพื่อบังคับเข้าผ่าน GitHub 2FA อย่างเดียวได้"
            />
          </div>
        </Card>

        {/* 3. Notifications (Discord Webhook & Resend Email) */}
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                3. ระบบแจ้งเตือนเมื่อมีข้อความติดต่อใหม่
              </h2>
            </div>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={testingNotify}
              onClick={handleTestNotify}
            >
              {testingNotify ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              ส่งข้อความทดสอบ (ต้องกดบันทึกก่อน)
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Discord Webhook URL (แนะนำ — ฟรีและเด้งเข้ามือถือทันที)</Label>
              <Input
                type="url"
                placeholder="https://discord.com/api/webhooks/..."
                value={form.discordWebhookUrl}
                onChange={(e) =>
                  setForm({ ...form, discordWebhookUrl: e.target.value })
                }
              />
            </div>
            <div>
              <Label>อีเมลรับแจ้งเตือน (ผ่าน Resend เมื่อใส่ RESEND_API_KEY ใน .env)</Label>
              <Input
                type="email"
                value={form.notifyEmail}
                onChange={(e) =>
                  setForm({ ...form, notifyEmail: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Resend From Email</Label>
              <Input
                value={form.resendFromEmail}
                onChange={(e) =>
                  setForm({ ...form, resendFromEmail: e.target.value })
                }
              />
            </div>
          </div>
        </Card>

        {/* 4. SEO & OpenGraph */}
        <Card className="p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
            4. ตั้งค่า SEO & OpenGraph เวลาแชร์ลิงก์สมัครงาน
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Site Title (TH)</Label>
              <Input
                value={form.seoDefaults.siteTitleTh}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: {
                      ...form.seoDefaults,
                      siteTitleTh: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label>Site Title (EN)</Label>
              <Input
                value={form.seoDefaults.siteTitleEn}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: {
                      ...form.seoDefaults,
                      siteTitleEn: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label>Meta Description (TH)</Label>
              <Textarea
                rows={2}
                value={form.seoDefaults.descriptionTh}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: {
                      ...form.seoDefaults,
                      descriptionTh: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label>Meta Description (EN)</Label>
              <Textarea
                rows={2}
                value={form.seoDefaults.descriptionEn}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: {
                      ...form.seoDefaults,
                      descriptionEn: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>SEO Keywords</Label>
              <Input
                value={form.seoDefaults.keywords}
                onChange={(e) =>
                  setForm({
                    ...form,
                    seoDefaults: {
                      ...form.seoDefaults,
                      keywords: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <MediaUploader
            label="รูปภาพพรีวิวเวลาแชร์ลิงก์ (OpenGraph Image)"
            folder="profile"
            accept="image/jpeg,image/png,image/webp"
            value={form.seoDefaults.ogImageUrl}
            onChange={(url) =>
              setForm({
                ...form,
                seoDefaults: { ...form.seoDefaults, ogImageUrl: url },
              })
            }
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              บันทึกการตั้งค่าทั้งหมด
            </Button>
          </div>
        </Card>
      </form>

      {/* 5. Change Admin Password */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <KeyRound className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            5. เปลี่ยนรหัสผ่านผู้ดูแลระบบ (Argon2id Hashing)
          </h2>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>รหัสผ่านปัจจุบัน *</Label>
              <Input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, currentPassword: e.target.value })
                }
              />
            </div>
            <div>
              <Label>รหัสผ่านใหม่ (อย่างน้อย 10 ตัวอักษร) *</Label>
              <Input
                type="password"
                required
                minLength={10}
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, newPassword: e.target.value })
                }
              />
            </div>
            <div>
              <Label>ยืนยันรหัสผ่านใหม่ *</Label>
              <Input
                type="password"
                required
                minLength={10}
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, confirmPassword: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="secondary" disabled={savingPw}>
              {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
              เปลี่ยนรหัสผ่านใหม่
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
