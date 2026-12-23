export const HIRING_ROLES = [
  "frontend",
  "backend",
  "mobile",
  "fullstack",
] as const;

export type HiringRole = (typeof HIRING_ROLES)[number];

export const HIRING_ROLE_LABELS: Record<HiringRole, { th: string; en: string }> = {
  frontend: { th: "Frontend", en: "Frontend" },
  backend: { th: "Backend", en: "Backend" },
  mobile: { th: "Mobile", en: "Mobile" },
  fullstack: { th: "Full-stack", en: "Full-stack" },
};

export const SKILL_CATEGORY_COLORS = [
  "lens",
  "ink",
  "lime",
  "teal",
  "sky",
  "rose",
  "amber",
  "green",
] as const;

export type SkillCategoryColor = (typeof SKILL_CATEGORY_COLORS)[number];

export const CATEGORY_COLOR_LABELS: Record<SkillCategoryColor, string> = {
  lens: "Lens (Indigo)",
  ink: "Ink (Slate)",
  lime: "Lime",
  teal: "Teal",
  sky: "Sky (Blue)",
  rose: "Rose",
  amber: "Amber",
  green: "Green",
};

export const CATEGORY_COLOR_CLASS: Record<SkillCategoryColor, string> = {
  lens: "bg-category-lens",
  ink: "bg-category-ink",
  lime: "bg-category-lime",
  teal: "bg-category-teal",
  sky: "bg-category-sky",
  rose: "bg-category-rose",
  amber: "bg-category-amber",
  green: "bg-category-green",
};

export function getCategoryColorClass(color: string | null | undefined): string {
  if (color && color in CATEGORY_COLOR_CLASS) {
    return CATEGORY_COLOR_CLASS[color as SkillCategoryColor];
  }
  return CATEGORY_COLOR_CLASS.lens;
}

export function normalizeCategoryColor(color: string | null | undefined): SkillCategoryColor {
  if (color && color in CATEGORY_COLOR_CLASS) {
    return color as SkillCategoryColor;
  }
  return "lens";
}

export function isHiringRole(value: string): value is HiringRole {
  return (HIRING_ROLES as readonly string[]).includes(value);
}

export interface DefaultRoleLens {
  role: HiringRole;
  labelTh: string;
  labelEn: string;
  headlineTh: string;
  headlineEn: string;
  summaryTh: string;
  summaryEn: string;
  sortOrder: number;
  visible: boolean;
}

export const DEFAULT_ROLE_LENSES: DefaultRoleLens[] = [
  {
    role: "frontend",
    labelTh: "Frontend",
    labelEn: "Frontend",
    headlineTh: "Frontend Engineer ที่สร้าง UI เร็ว อ่านง่าย และใช้งานได้จริงบนทุกหน้าจอ",
    headlineEn: "Frontend Engineer crafting fast, accessible UIs across every screen size",
    summaryTh:
      "ถนัด TypeScript, React, Next.js และ TailwindCSS โดยเน้น Responsive-first, Design Tokens, Accessibility และประสบการณ์ใช้งานที่ลื่นไหลทั้งภาษาไทยและอังกฤษ",
    summaryEn:
      "Specialized in TypeScript, React, Next.js, and TailwindCSS with a focus on responsive-first layouts, scalable design tokens, accessibility, and bilingual UX.",
    sortOrder: 1,
    visible: true,
  },
  {
    role: "backend",
    labelTh: "Backend",
    labelEn: "Backend",
    headlineTh: "Backend Engineer ที่ออกแบบ API และฐานข้อมูลแบบ Type-safe ตั้งแต่ต้นจนจบ",
    headlineEn: "Backend Engineer building type-safe APIs and reliable relational data layers",
    summaryTh:
      "มีประสบการณ์กับ Node.js, REST APIs, Prisma ORM, PostgreSQL และ Zod รวมถึงการวางระบบ Auth, Audit Logs และการจัดการไฟล์อย่างปลอดภัย",
    summaryEn:
      "Experienced with Node.js, REST APIs, Prisma ORM, PostgreSQL, and Zod — including secure auth flows, audit logging, and reliable storage integrations.",
    sortOrder: 2,
    visible: true,
  },
  {
    role: "mobile",
    labelTh: "Mobile",
    labelEn: "Mobile",
    headlineTh: "Mobile Engineer ที่พัฒนาแอป React Native ใช้งานจริงร่วมกับทีม",
    headlineEn: "Mobile Engineer shipping production features with React Native and TypeScript",
    summaryTh:
      "ดูแลและพัฒนาฟีเจอร์บน React Native ด้วย TypeScript ทำงานร่วมกับ Backend API และทีมตามกระบวนการ SDLC / Agile พร้อม Code Review อย่างเป็นระบบ",
    summaryEn:
      "Hands-on building and maintaining React Native features in TypeScript, integrating REST APIs, and shipping through disciplined SDLC and PR review workflows.",
    sortOrder: 3,
    visible: true,
  },
  {
    role: "fullstack",
    labelTh: "Full-stack",
    labelEn: "Full-stack",
    headlineTh: "Full-stack Engineer ที่ส่งมอบได้ครบตั้งแต่ Database ถึง UI",
    headlineEn: "Full-stack Engineer delivering end-to-end from PostgreSQL to modern React UI",
    summaryTh:
      "เชื่อมครบทั้ง TypeScript, React/Next.js, React Native, Node.js, Prisma และ PostgreSQL พร้อมใช้ AIDLC Workflow ช่วยวาง Spec, ตรวจโค้ด และส่งมอบงานเร็วและแม่นยำ",
    summaryEn:
      "Bridges TypeScript, React/Next.js, React Native, Node.js, Prisma, and PostgreSQL — enhanced by AIDLC workflows for clear specs, reviews, and reliable delivery.",
    sortOrder: 4,
    visible: true,
  },
];
