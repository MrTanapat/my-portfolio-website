"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { ContentStatus, MessageStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ARGON2_OPTIONS, requireAdmin } from "@/lib/auth";
import { logAudit, pruneOldLogs } from "@/lib/logger";
import { deleteMediaAsset } from "@/lib/storage";
import { sendContactNotifications } from "@/lib/notifications";
import { estimateReadingTime } from "@/lib/utils";
import {
  blogPostSchema,
  certificateSchema,
  changePasswordSchema,
  experienceSchema,
  profileSchema,
  projectSchema,
  roleLensSchema,
  siteConfigSchema,
  skillCategorySchema,
  skillSchema,
} from "@/lib/validations";

function revalidateAllPublicAndAdmin() {
  revalidateTag("public-data");
  revalidatePath("/", "layout");
  revalidatePath("/projects", "page");
  revalidatePath("/blog", "page");
  revalidatePath("/admin", "layout");
}

// ============================================================================
// 1. PROFILE & SKILLS
// ============================================================================
export async function updateProfileAction(rawInput: unknown) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = profileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const data = parsed.data;
  await prisma.profile.upsert({
    where: { id: "default" },
    update: {
      ...data,
      socialLinks: data.socialLinks as Prisma.InputJsonValue,
    },
    create: {
      id: "default",
      ...data,
      socialLinks: data.socialLinks as Prisma.InputJsonValue,
    },
  });

  await logAudit({
    adminId: session.sub,
    action: "UPDATE",
    entityType: "Profile",
    entityId: "default",
    summary: "อัปเดตข้อมูลส่วนตัว Bio, Resume และช่องทางติดต่อ",
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function upsertSkillCategoryAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = skillCategorySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const record = id
    ? await prisma.skillCategory.update({ where: { id }, data: parsed.data })
    : await prisma.skillCategory.create({ data: parsed.data });

  await logAudit({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entityType: "SkillCategory",
    entityId: record.id,
    summary: `${id ? "แก้ไข" : "สร้าง"}หมวดหมู่ทักษะ "${record.nameTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function deleteSkillCategoryAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.skillCategory.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "SkillCategory",
    entityId: id,
    summary: `ลบหมวดหมู่ทักษะ "${deleted.nameTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function upsertSkillAction(id: string | null, rawInput: unknown) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = skillSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const record = id
    ? await prisma.skill.update({ where: { id }, data: parsed.data })
    : await prisma.skill.create({ data: parsed.data });

  await logAudit({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entityType: "Skill",
    entityId: record.id,
    summary: `${id ? "แก้ไข" : "เพิ่ม"}ทักษะ "${record.name}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function deleteSkillAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.skill.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "Skill",
    entityId: id,
    summary: `ลบทักษะ "${deleted.name}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

// ============================================================================
// 2. PROJECTS
// ============================================================================
export async function upsertProjectAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = projectSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const data = {
    ...parsed.data,
    completedAt: parsed.data.completedAt
      ? new Date(parsed.data.completedAt)
      : null,
  };

  try {
    const record = id
      ? await prisma.project.update({ where: { id }, data })
      : await prisma.project.create({ data });

    await logAudit({
      adminId: session.sub,
      action: id ? "UPDATE" : "CREATE",
      entityType: "Project",
      entityId: record.id,
      summary: `${id ? "อัปเดต" : "สร้าง"}ผลงานโปรเจกต์ "${record.titleTh}" (${record.status})`,
      ipAddress,
      userAgent,
    });

    revalidateAllPublicAndAdmin();
    revalidatePath(`/projects/${record.slug}`);
    return { ok: true, id: record.id };
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return { ok: false, error: "Slug นี้ถูกใช้งานแล้ว กรุณาตั้งชื่อ Slug ใหม่" };
    }
    return { ok: false, error: "บันทึกโปรเจกต์ไม่สำเร็จ" };
  }
}

export async function deleteProjectAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.project.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "Project",
    entityId: id,
    summary: `ลบโปรเจกต์ "${deleted.titleTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function toggleProjectFeaturedAction(id: string, featured: boolean) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const updated = await prisma.project.update({
    where: { id },
    data: { featured },
  });

  await logAudit({
    adminId: session.sub,
    action: "UPDATE",
    entityType: "Project",
    entityId: id,
    summary: `${featured ? "ปักหมุด Featured" : "ยกเลิก Featured"} โปรเจกต์ "${updated.titleTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

// ============================================================================
// 3. EXPERIENCE & EDUCATION
// ============================================================================
export async function upsertExperienceAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = experienceSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const data = {
    ...parsed.data,
    startDate: new Date(parsed.data.startDate),
    endDate:
      parsed.data.isCurrent || !parsed.data.endDate
        ? null
        : new Date(parsed.data.endDate),
  };

  const record = id
    ? await prisma.experience.update({ where: { id }, data })
    : await prisma.experience.create({ data });

  await logAudit({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entityType: "Experience",
    entityId: record.id,
    summary: `${id ? "แก้ไข" : "เพิ่ม"}ประวัติ "${record.roleTh} @ ${record.orgNameTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function deleteExperienceAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.experience.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "Experience",
    entityId: id,
    summary: `ลบประวัติ "${deleted.roleTh} @ ${deleted.orgNameTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

// ============================================================================
// 4. CERTIFICATES & ACHIEVEMENTS
// ============================================================================
export async function upsertCertificateAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = certificateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const data = {
    ...parsed.data,
    issueDate: new Date(parsed.data.issueDate),
  };

  const record = id
    ? await prisma.certificate.update({ where: { id }, data })
    : await prisma.certificate.create({ data });

  await logAudit({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entityType: "Certificate",
    entityId: record.id,
    summary: `${id ? "แก้ไข" : "เพิ่ม"}ใบรับรอง "${record.titleTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function deleteCertificateAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.certificate.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "Certificate",
    entityId: id,
    summary: `ลบใบรับรอง "${deleted.titleTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

// ============================================================================
// 5. BLOG / DEV NOTES
// ============================================================================
export async function upsertBlogPostAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = blogPostSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const readingTimeMin = estimateReadingTime(parsed.data.contentMdTh);
  const existing = id
    ? await prisma.blogPost.findUnique({ where: { id } })
    : null;

  const publishedAt =
    parsed.data.status === ContentStatus.PUBLISHED
      ? existing?.publishedAt ?? new Date()
      : existing?.publishedAt ?? null;

  try {
    const record = id
      ? await prisma.blogPost.update({
          where: { id },
          data: { ...parsed.data, readingTimeMin, publishedAt },
        })
      : await prisma.blogPost.create({
          data: { ...parsed.data, readingTimeMin, publishedAt },
        });

    await logAudit({
      adminId: session.sub,
      action: id ? "UPDATE" : "CREATE",
      entityType: "BlogPost",
      entityId: record.id,
      summary: `${id ? "แก้ไข" : "สร้าง"}บทความ "${record.titleTh}" (${record.status})`,
      ipAddress,
      userAgent,
    });

    revalidateAllPublicAndAdmin();
    revalidatePath(`/blog/${record.slug}`);
    return { ok: true, id: record.id };
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return { ok: false, error: "Slug บทความนี้ซ้ำกับรายการอื่น" };
    }
    return { ok: false, error: "บันทึกบทความไม่สำเร็จ" };
  }
}

export async function deleteBlogPostAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.blogPost.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "BlogPost",
    entityId: id,
    summary: `ลบบทความ "${deleted.titleTh}"`,
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

// ============================================================================
// 6. CONTACT INBOX & MEDIA LIBRARY
// ============================================================================
export async function updateContactMessageStatusAction(
  id: string,
  status: MessageStatus,
  adminNote?: string
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const updated = await prisma.contactMessage.update({
    where: { id },
    data: {
      status,
      ...(adminNote !== undefined ? { adminNote } : {}),
    },
  });

  await logAudit({
    adminId: session.sub,
    action: "UPDATE",
    entityType: "ContactMessage",
    entityId: id,
    summary: `เปลี่ยนสถานะข้อความจาก "${updated.name}" เป็น ${status}`,
    ipAddress,
    userAgent,
  });

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteContactMessageAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const deleted = await prisma.contactMessage.delete({ where: { id } });

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "ContactMessage",
    entityId: id,
    summary: `ลบข้อความติดต่อจาก "${deleted.name}"`,
    ipAddress,
    userAgent,
  });

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMediaAssetAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return { ok: false, error: "ไม่พบไฟล์นี้" };

  await deleteMediaAsset(id);

  await logAudit({
    adminId: session.sub,
    action: "DELETE",
    entityType: "MediaAsset",
    entityId: id,
    summary: `ลบไฟล์มีเดีย "${asset.originalName}" (${asset.provider})`,
    ipAddress,
    userAgent,
  });

  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ============================================================================
// 7. SITE CONFIG, SECURITY & LOG RETENTION
// ============================================================================
export async function updateSiteConfigAction(rawInput: unknown) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = siteConfigSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ค่าตั้งค่าไม่ถูกต้อง" };
  }

  const data = parsed.data;
  await prisma.siteConfig.upsert({
    where: { id: "default" },
    update: {
      maintenanceMode: data.maintenanceMode,
      maintenanceMessageTh: data.maintenanceMessageTh,
      maintenanceMessageEn: data.maintenanceMessageEn,
      allowPasswordLogin: data.allowPasswordLogin,
      defaultLocale: data.defaultLocale,
      defaultTheme: data.defaultTheme,
      sectionVisibility: data.sectionVisibility as Prisma.InputJsonValue,
      seoDefaults: data.seoDefaults as Prisma.InputJsonValue,
      discordWebhookUrl: data.discordWebhookUrl || null,
      notifyEmail: data.notifyEmail || null,
      resendFromEmail: data.resendFromEmail || null,
      enableVisitorTracking: data.enableVisitorTracking,
      logRetentionDays: data.logRetentionDays,
    },
    create: {
      id: "default",
      maintenanceMode: data.maintenanceMode,
      maintenanceMessageTh: data.maintenanceMessageTh,
      maintenanceMessageEn: data.maintenanceMessageEn,
      allowPasswordLogin: data.allowPasswordLogin,
      defaultLocale: data.defaultLocale,
      defaultTheme: data.defaultTheme,
      sectionVisibility: data.sectionVisibility as Prisma.InputJsonValue,
      seoDefaults: data.seoDefaults as Prisma.InputJsonValue,
      discordWebhookUrl: data.discordWebhookUrl || null,
      notifyEmail: data.notifyEmail || null,
      resendFromEmail: data.resendFromEmail || null,
      enableVisitorTracking: data.enableVisitorTracking,
      logRetentionDays: data.logRetentionDays,
    },
  });

  await logAudit({
    adminId: session.sub,
    action: "CONFIG_CHANGE",
    entityType: "SiteConfig",
    entityId: "default",
    summary: "อัปเดตการตั้งค่าเว็บไซต์ (Site Config & Feature Toggles)",
    metadata: {
      maintenanceMode: data.maintenanceMode,
      allowPasswordLogin: data.allowPasswordLogin,
      sectionVisibility: data.sectionVisibility,
      logRetentionDays: data.logRetentionDays,
    },
    ipAddress,
    userAgent,
  });

  revalidateAllPublicAndAdmin();
  return { ok: true };
}

export async function testNotificationAction() {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const result = await sendContactNotifications({
    name: session.name,
    email: session.email,
    subject: "ทดสอบระบบแจ้งเตือน Portfolio CMS",
    message:
      "นี่คือข้อความทดสอบจากหน้า /admin/config หากรันผ่านแสดงว่า Discord Webhook / Resend Email ทำงานพร้อมใช้งานครับ!",
  });

  await logAudit({
    adminId: session.sub,
    action: "TEST_NOTIFICATION",
    entityType: "SiteConfig",
    entityId: "default",
    summary: `กดทดสอบระบบแจ้งเตือน (Discord: ${result.discordSent ? "สำเร็จ" : "ไม่ได้ส่ง"}, Email: ${result.emailSent ? "สำเร็จ" : "ไม่ได้ส่ง"})`,
    ipAddress,
    userAgent,
  });

  if (!result.discordSent && !result.emailSent) {
    return {
      ok: false,
      error:
        "ยังไม่ได้ตั้งค่า Discord Webhook URL หรือ RESEND_API_KEY หรือการส่งล้มเหลว (ตรวจสอบในหน้า System Logs)",
    };
  }

  return { ok: true, result };
}

export async function changeAdminPasswordAction(rawInput: unknown) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = changePasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  const { hash, verify } = await import("@node-rs/argon2");
  const admin = await prisma.adminUser.findUnique({
    where: { id: session.sub },
  });
  if (!admin) return { ok: false, error: "ไม่พบบัญชีผู้ดูแลระบบ" };

  const currentValid = await verify(
    admin.passwordHash,
    parsed.data.currentPassword
  ).catch(() => false);

  if (!currentValid) {
    await logAudit({
      adminId: session.sub,
      action: "PASSWORD_CHANGE_FAILED",
      entityType: "AdminUser",
      entityId: session.sub,
      summary: "เปลี่ยนรหัสผ่านไม่สำเร็จเนื่องจากรหัสผ่านปัจจุบันไม่ถูกต้อง",
      ipAddress,
      userAgent,
    });
    return { ok: false, error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" };
  }

  const newHash = await hash(parsed.data.newPassword, ARGON2_OPTIONS);
  await prisma.adminUser.update({
    where: { id: session.sub },
    data: { passwordHash: newHash },
  });

  await logAudit({
    adminId: session.sub,
    action: "PASSWORD_CHANGED",
    entityType: "AdminUser",
    entityId: session.sub,
    summary: "เปลี่ยนรหัสผ่านผู้ดูแลระบบสำเร็จ (Argon2id)",
    ipAddress,
    userAgent,
  });

  return { ok: true };
}

export async function pruneLogsAction(days?: number) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
  });
  const retentionDays = days ?? config?.logRetentionDays ?? 90;

  const result = await pruneOldLogs(retentionDays);

  await logAudit({
    adminId: session.sub,
    action: "LOG_PURGE",
    entityType: "Logs",
    summary: `ล้าง Log ที่เก่ากว่า ${retentionDays} วัน (Analytics: ${result.analyticsDeleted}, System: ${result.systemDeleted}, Audit: ${result.auditDeleted})`,
    ipAddress,
    userAgent,
  });

  revalidatePath("/admin/logs");
  return { ok: true, result };
}

// ============================================================================
// 8. HIRING LENS ROLES
// ============================================================================
export async function upsertRoleLensAction(
  id: string | null,
  rawInput: unknown
) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  const parsed = roleLensSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" };
  }

  try {
    const record = id
      ? await prisma.roleLens.update({ where: { id }, data: parsed.data })
      : await prisma.roleLens.create({ data: parsed.data });

    await logAudit({
      adminId: session.sub,
      action: id ? "UPDATE" : "CREATE",
      entityType: "RoleLens",
      entityId: record.id,
      summary: `${id ? "แก้ไข" : "สร้าง"} Hiring Lens role "${record.role}"`,
      ipAddress,
      userAgent,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, id: record.id };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        return { ok: false, error: "Role key นี้มีอยู่แล้ว กรุณาใช้ชื่ออื่น" };
      }
      if (err.code === "P2025") {
        return { ok: false, error: "ไม่พบ Role Lens นี้ (อาจถูกลบไปแล้ว)" };
      }
    }
    return { ok: false, error: "บันทึก Role Lens ไม่สำเร็จ" };
  }
}

export async function deleteRoleLensAction(id: string) {
  const { session, ipAddress, userAgent } = await requireAdmin();
  try {
    const deleted = await prisma.roleLens.delete({ where: { id } });

    await logAudit({
      adminId: session.sub,
      action: "DELETE",
      entityType: "RoleLens",
      entityId: id,
      summary: `ลบ Hiring Lens role "${deleted.role}"`,
      ipAddress,
      userAgent,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true };
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return { ok: false, error: "ไม่พบ Role Lens นี้ (อาจถูกลบไปแล้ว)" };
    }
    return { ok: false, error: "ลบ Role Lens ไม่สำเร็จ" };
  }
}
