import { z } from "zod";
import { HIRING_ROLES, SKILL_CATEGORY_COLORS } from "@/lib/hiring-lens";

const rolesSchema = z.array(z.enum(HIRING_ROLES)).default([]);

export function isSafeUrlOrRelative(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidDiscordWebhookUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    const allowedHosts = new Set([
      "discord.com",
      "ptb.discord.com",
      "canary.discord.com",
      "discordapp.com",
    ]);
    return (
      parsed.protocol === "https:" &&
      allowedHosts.has(parsed.hostname.toLowerCase()) &&
      parsed.pathname.startsWith("/api/webhooks/")
    );
  } catch {
    return false;
  }
}

const safeUrl = (max = 1000) =>
  z
    .string()
    .max(max)
    .refine(isSafeUrlOrRelative, "URL ต้องขึ้นต้นด้วย https://, http:// หรือ /")
    .optional()
    .nullable();

const safeUrlDefaultEmpty = (max = 500) =>
  z
    .string()
    .max(max)
    .refine(isSafeUrlOrRelative, "URL ต้องขึ้นต้นด้วย https://, http:// หรือ /")
    .optional()
    .default("");

export const loginSchema = z.object({
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง").max(160),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร").max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "กรุณากรอกรหัสผ่านปัจจุบัน"),
    newPassword: z
      .string()
      .min(10, "รหัสผ่านใหม่ต้องมีอย่างน้อย 10 ตัวอักษร")
      .max(200),
    confirmPassword: z.string().min(10),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "รหัสผ่านยืนยันไม่ตรงกัน",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  fullNameTh: z.string().min(1, "กรุณาระบุชื่อภาษาไทย").max(120),
  fullNameEn: z.string().min(1, "กรุณาระบุชื่อภาษาอังกฤษ").max(120),
  headlineTh: z.string().min(1, "กรุณาระบุ Headline (TH)").max(220),
  headlineEn: z.string().min(1, "กรุณาระบุ Headline (EN)").max(220),
  subheadlineTh: z.string().max(400).optional().nullable(),
  subheadlineEn: z.string().max(400).optional().nullable(),
  bioTh: z.string().min(1, "กรุณาระบุประวัติย่อ (TH)"),
  bioEn: z.string().min(1, "กรุณาระบุประวัติย่อ (EN)"),
  locationTh: z.string().max(120).optional().nullable(),
  locationEn: z.string().max(120).optional().nullable(),
  email: z.string().email("อีเมลไม่ถูกต้อง"),
  phone: z.string().max(60).optional().nullable(),
  avatarUrl: safeUrl(1000),
  resumeUrl: safeUrl(1000),
  openToWork: z.boolean().default(true),
  openToWorkTextTh: z.string().max(160).optional().nullable(),
  openToWorkTextEn: z.string().max(160).optional().nullable(),
  yearsExperience: z.string().max(20).optional().nullable(),
  focusStack: z.array(z.string().min(1).max(60)).default([]),
  socialLinks: z.object({
    github: safeUrlDefaultEmpty(500),
    linkedin: safeUrlDefaultEmpty(500),
    twitter: safeUrlDefaultEmpty(500),
    website: safeUrlDefaultEmpty(500),
  }),
});

export const skillCategorySchema = z.object({
  nameTh: z.string().min(1, "กรุณาระบุชื่อหมวดหมู่ (TH)").max(100),
  nameEn: z.string().min(1, "กรุณาระบุชื่อหมวดหมู่ (EN)").max(100),
  icon: z.string().max(50).default("Code"),
  color: z.enum(SKILL_CATEGORY_COLORS).default("lens"),
  sortOrder: z.coerce.number().int().default(0),
  visible: z.boolean().default(true),
});

export const skillSchema = z.object({
  categoryId: z.string().min(1, "กรุณาเลือกหมวดหมู่"),
  name: z.string().min(1, "กรุณาระบุชื่อทักษะ").max(100),
  level: z.coerce.number().int().min(0).max(100).default(85),
  badge: z.string().max(40).optional().nullable(),
  roles: rolesSchema,
  sortOrder: z.coerce.number().int().default(0),
  visible: z.boolean().default(true),
});

export const projectSchema = z.object({
  slug: z
    .string()
    .min(2, "Slug ต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug ใช้ได้เฉพาะตัวพิมพ์เล็ก ตัวเลข และขีดกลาง (-)"),
  titleTh: z.string().min(1, "กรุณาระบุชื่อโปรเจกต์หลัก (TH)").max(160),
  titleEn: z.string().max(160).optional().nullable(),
  summaryTh: z.string().min(1, "กรุณาระบุคำอธิบายสั้น (TH)").max(1000),
  summaryEn: z.string().max(1000).optional().nullable(),
  contentMdTh: z.string().min(1, "กรุณาระบุเนื้อหา Case Study (TH)"),
  contentMdEn: z.string().optional().nullable(),
  coverImageUrl: safeUrl(1000),
  galleryUrls: z
    .array(
      z
        .string()
        .max(1000)
        .refine(
          isSafeUrlOrRelative,
          "URL ต้องขึ้นต้นด้วย https://, http:// หรือ /"
        )
    )
    .default([]),
  technologies: z.array(z.string().min(1).max(60)).default([]),
  roles: rolesSchema,
  demoUrl: safeUrl(500),
  githubUrl: safeUrl(500),
  featured: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("PUBLISHED"),
  sortOrder: z.coerce.number().int().default(0),
  completedAt: z.string().optional().nullable(),
});

export const experienceSchema = z.object({
  type: z.enum(["WORK", "INTERNSHIP", "EDUCATION"]).default("WORK"),
  orgNameTh: z.string().min(1, "กรุณาระบุชื่อบริษัท/สถาบัน (TH)").max(160),
  orgNameEn: z.string().max(160).optional().nullable(),
  roleTh: z.string().min(1, "กรุณาระบุตำแหน่ง/วุฒิ (TH)").max(160),
  roleEn: z.string().max(160).optional().nullable(),
  locationTh: z.string().max(120).optional().nullable(),
  locationEn: z.string().max(120).optional().nullable(),
  descriptionMdTh: z.string().min(1, "กรุณาระบุรายละเอียด (TH)"),
  descriptionMdEn: z.string().optional().nullable(),
  startDate: z.string().min(1, "กรุณาระบุวันเริ่มต้น"),
  endDate: z.string().optional().nullable(),
  isCurrent: z.boolean().default(false),
  technologies: z.array(z.string().min(1).max(60)).default([]),
  roles: rolesSchema,
  companyUrl: safeUrl(500),
  logoUrl: safeUrl(1000),
  sortOrder: z.coerce.number().int().default(0),
  visible: z.boolean().default(true),
});

export const certificateSchema = z.object({
  titleTh: z.string().min(1, "กรุณาระบุชื่อใบรับรอง/รางวัล (TH)").max(180),
  titleEn: z.string().max(180).optional().nullable(),
  issuer: z.string().min(1, "กรุณาระบุผู้ออกใบรับรอง").max(160),
  issueDate: z.string().min(1, "กรุณาระบุวันที่ได้รับ"),
  credentialId: z.string().max(120).optional().nullable(),
  credentialUrl: safeUrl(500),
  imageUrl: safeUrl(1000),
  descriptionTh: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  visible: z.boolean().default(true),
});

export const blogPostSchema = z.object({
  slug: z
    .string()
    .min(2, "Slug ต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug ใช้ได้เฉพาะตัวพิมพ์เล็ก ตัวเลข และขีดกลาง (-)"),
  titleTh: z.string().min(1, "กรุณาระบุหัวข้อบทความ (TH)").max(200),
  titleEn: z.string().max(200).optional().nullable(),
  excerptTh: z.string().min(1, "กรุณาระบุคำโปรยย่อ (TH)").max(1000),
  excerptEn: z.string().max(1000).optional().nullable(),
  contentMdTh: z.string().min(1, "กรุณาระบุเนื้อหาบทความ (TH)"),
  contentMdEn: z.string().optional().nullable(),
  coverImageUrl: safeUrl(1000),
  tags: z.array(z.string().min(1).max(50)).default([]),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  featured: z.boolean().default(false),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, "กรุณาระบุชื่ออย่างน้อย 2 ตัวอักษร").max(120),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง").max(160),
  subject: z.string().max(180).optional().default(""),
  message: z
    .string()
    .min(10, "ข้อความต้องมีอย่างน้อย 10 ตัวอักษร")
    .max(4000, "ข้อความยาวเกินกำหนด"),
  // Honeypot field: must remain empty for real humans
  website_hp: z.string().max(200).optional().default(""),
});

export const sectionVisibilitySchema = z.object({
  skills: z.boolean().default(true),
  experience: z.boolean().default(true),
  projects: z.boolean().default(true),
  certificates: z.boolean().default(true),
  blog: z.boolean().default(true),
  contact: z.boolean().default(true),
});

export const seoDefaultsSchema = z.object({
  siteTitleTh: z.string().max(160).default("ธนภัทร นุกูล — Software Engineer Portfolio"),
  siteTitleEn: z.string().max(160).default("Tanapat Nukool — Software Engineer Portfolio"),
  descriptionTh: z.string().max(400).default(""),
  descriptionEn: z.string().max(400).default(""),
  keywords: z.string().max(400).default(""),
  ogImageUrl: z
    .string()
    .max(1000)
    .refine(
      isSafeUrlOrRelative,
      "URL ต้องขึ้นต้นด้วย https://, http:// หรือ /"
    )
    .default("/images/legacy/Profile.jpg"),
});

export const siteConfigSchema = z.object({
  maintenanceMode: z.boolean().default(false),
  maintenanceMessageTh: z.string().max(500).optional().nullable(),
  maintenanceMessageEn: z.string().max(500).optional().nullable(),
  allowPasswordLogin: z.boolean().default(true),
  defaultLocale: z.enum(["th", "en"]).default("th"),
  defaultTheme: z.enum(["light", "dark", "system"]).default("light"),
  sectionVisibility: sectionVisibilitySchema,
  seoDefaults: seoDefaultsSchema,
  discordWebhookUrl: z
    .string()
    .max(1000)
    .refine(
      isValidDiscordWebhookUrl,
      "ต้องเป็น Discord Webhook URL (https://discord.com/api/webhooks/...)"
    )
    .optional()
    .nullable(),
  notifyEmail: z.string().max(160).optional().nullable(),
  resendFromEmail: z.string().max(160).optional().nullable(),
  enableVisitorTracking: z.boolean().default(true),
  logRetentionDays: z.coerce.number().int().min(7).max(3650).default(90),
});

export const roleLensSchema = z.object({
  role: z.enum(HIRING_ROLES, {
    errorMap: () => ({
      message: "role key ต้องเป็น frontend, backend, mobile หรือ fullstack",
    }),
  }),
  labelTh: z.string().min(1, "กรุณาระบุชื่อ role (TH)").max(60),
  labelEn: z.string().min(1, "กรุณาระบุชื่อ role (EN)").max(60),
  headlineTh: z.string().min(1, "กรุณาระบุ Headline (TH)").max(220),
  headlineEn: z.string().min(1, "กรุณาระบุ Headline (EN)").max(220),
  summaryTh: z.string().min(1, "กรุณาระบุ Fit Summary (TH)").max(1000),
  summaryEn: z.string().min(1, "กรุณาระบุ Fit Summary (EN)").max(1000),
  sortOrder: z.coerce.number().int().default(0),
  visible: z.boolean().default(true),
});
