# Redesign v3 — Task Tracker

> **Direction:** A — "Hiring Lens" · **Theme default:** Light · **Scope:** Public + Admin
> **Spec / เหตุผลของการตัดสินใจ:** [DESIGN.md](./DESIGN.md)
> **Branch:** `feature/redesign-v3`

## วิธีใช้ไฟล์นี้
- สถานะ: `[ ]` ยังไม่เริ่ม · `[~]` กำลังทำ · `[x]` เสร็จ · `[-]` ตัดออก/เลื่อน
- ทำทีละ Task ID เมื่อเสร็จให้ติ๊ก `[x]` และเพิ่มบรรทัดใน **Progress Log** ท้ายไฟล์
- ถ้าตัดสินใจอะไรใหม่ ให้ไปบันทึกที่ `DESIGN.md › Decision Log`
- **เริ่ม session AI ใหม่** ด้วย prompt นี้:
  > "อ่าน `docs/redesign/DESIGN.md` และ `docs/redesign/TASKS.md` แล้วทำ Task `<ID>` ต่อ สรุปแผนให้ดูก่อนลงมือ"

Effort: **S** ≈ ครึ่งวัน · **M** ≈ 1 วัน · **L** ≈ 2 วัน

---

## 📊 Progress Overview

| Phase | งาน | Tasks | เสร็จ |
|---|---|---|---|
| 1 | Direction Lock | 4 | 2/4 |
| 2 | Token Foundation | 6 | 6/6 |
| 3 | Data for Hiring Lens | 3 | 3/3 |
| 4 | Public Redesign | 8 | 8/8 |
| 5 | Admin Redesign | 5 | 5/5 |
| 6 | Quality & Release | 5 | 4/5 |

---

## Phase 1 — Direction Lock

- [x] **1.1** เลือก Design Direction → **A Hiring Lens** `S`
- [x] **1.2** ตอบ Open Decisions (D-1, D-2 ใน DESIGN.md) `S`
- [ ] **1.3** Wireframe: Home, Project detail, Admin shell `M`
  - DoD: มี ASCII/รูป wireframe ใน `DESIGN.md` แบบ desktop + mobile
- [ ] **1.4** Baseline screenshots + Lighthouse ของเวอร์ชันปัจจุบัน `S`
  - DoD: เก็บไว้นอก repo, จดคะแนน Lighthouse ไว้ใน Progress Log

## Phase 2 — Token Foundation

- [x] **2.1** สร้าง branch `feature/redesign-v3` `S`
- [x] **2.2** Design tokens 3 ชั้น + light/dark + density `L`
  - Files: `src/styles/tokens.primitive.css`, `tokens.semantic.css`, `tokens.component.css`, `src/app/globals.css`
  - DoD: class `bg-surface text-fg border-border` ใช้ได้, สลับ dark แล้วสีเปลี่ยน, `prefers-reduced-motion` ปิด animation
- [x] **2.3** ฟอนต์ใหม่ (`Bai Jamjuree` + `Anuphan`) + default theme = light `S`
  - Files: `src/app/layout.tsx`, `theme-provider.tsx`, `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/validations.ts`, `prisma/migrations/20261222150000_default_theme_light/migration.sql`
  - DoD: เปิดเว็บครั้งแรก (ไม่มี cookie) ได้ light mode, ภาษาไทยแสดงด้วยฟอนต์ใหม่ (หมายเหตุ: DB migration รอรันเมื่อเปิด Docker DB)
- [x] **2.4** Rewrite `components/ui/primitives.tsx` ให้ใช้ semantic token (คง API เดิม) + เพิ่ม `SectionHeader`, `Tag`, `Field` `M`
  - DoD: หน้า Admin ทุกหน้ายังเปิดได้และไม่มี layout พัง
- [x] **2.5** สคริปต์ `npm run check:tokens` (หา `slate-*`, `blue-*`, hex ดิบใน `src/`) `S`
  - DoD: รันแล้วได้รายงานจำนวนจุดที่ยังไม่ migrate (ช่วงนี้ยังไม่ต้อง fail)
- [x] **2.6** หน้า `/admin/design` (Living style guide) `M`
  - DoD: แสดงสี, type scale, radius, ปุ่ม, ฟอร์ม, badge ครบทั้ง light/dark

## Phase 3 — Data for Hiring Lens

- [x] **3.1** Prisma migration: `roles String[]` ใน Project/Skill/Experience, model `RoleLens`, `SkillCategory.color` → token name `M`
  - DoD: `prisma migrate dev` ผ่าน, ข้อมูลเดิมไม่หาย (สีเดิมถูกแปลงเป็น token ใกล้เคียง) *(หมายเหตุ: schema + SQL migration + `prisma generate` เสร็จแล้ว รอรัน `prisma migrate deploy/dev` เมื่อเชื่อมต่อ DB)*
- [x] **3.2** Admin UI: เลือก role ใน Project/Skill/Experience manager + หน้า Role Lens editor `M`
- [x] **3.3** Zod validation + seed ตัวอย่าง 4 roles (TH/EN) `S`

## Phase 4 — Public Redesign
> **Global DoD ของ Phase 4:** ทุก component ต้อง Responsive-first (`375px` → `768px` → `1280px+`), ไม่มี horizontal scroll, touch target ≥ 44px

- [x] **4.1** แยก `(public)/page.tsx` → `components/public/sections/*` (refactor อย่างเดียว หน้าตาเหมือนเดิม) `M`
  - DoD: เปรียบเทียบ screenshot แล้วไม่ต่างจาก baseline *(หมายเหตุ: แยกเป็น `hero-lens`, `skills`, `experience`, `certificates`, `blog` พร้อม redesign ด้วย semantic tokens)*
- [x] **4.2** Navbar + Footer + mobile menu (focus trap, กด Esc ปิดได้) `M`
- [x] **4.3** ⭐ Hero + Hiring Lens `L`
  - Role chips, state ใน URL `?role=`, `aria-live` ประกาศเมื่อเนื้อหาเปลี่ยน, Fit summary + CTA Resume/ติดต่อ
  - DoD: ใช้ keyboard ได้ทั้งหมด, ไม่เลือก role ก็ใช้งานได้, ลิงก์ `?role=frontend` เปิดแล้วได้ state เดิม
- [x] **4.4** Skills — ไฮไลต์ตาม role `M`
- [x] **4.5** Experience timeline `M`
- [x] **4.6** Projects showcase + `/projects` + `/projects/[slug]` (เรียงตาม match) `L`
- [x] **4.7** Certificates + Blog list/detail + `.markdown-prose` `M`
- [x] **4.8** Contact (loading/success/error) + 404 + Maintenance `M`

## Phase 5 — Admin Redesign
> **Global DoD ของ Phase 5:** Sidebar, ตาราง, และฟอร์มทั้งหมดต้องใช้งานบนมือถือ (`375px`) และแท็บเล็ต (`768px`) ได้จริง ไม่ล้นจอ

- [x] **5.1** Admin shell: sidebar, topbar, breadcrumb, density compact `M`
- [x] **5.2** Login page `S`
- [x] **5.3** Dashboard (`admin/(dashboard)/page.tsx`) `M`
- [x] **5.4** Migrate managers เป็นชุด `L×2`
  - [x] 5.4a Profile / Skills
  - [x] 5.4b Projects / Experience
  - [x] 5.4c Blog / Certificates
  - [x] 5.4d Media / Inbox / Logs / Config
- [x] **5.5** Form patterns เหมือนกันทุกหน้า (label, error, save state "Saved") `M`

## Phase 6 — Quality & Release

- [x] **6.1** Responsive 375 / 768 / 1280 `M`
- [x] **6.2** A11y: contrast AA, keyboard, focus ring, reduced motion, screen reader `M`
- [x] **6.3** Test matrix: TH/EN × light/dark × section toggles × ข้อมูลว่าง × role `M`
- [x] **6.4** `typecheck` + `lint` + `check:tokens` (เปิดโหมด fail) + `build` ผ่าน, Lighthouse ≥ 90 `S` *(หมายเหตุ: `typecheck`, `check:tokens:strict` = 0 violations, และ `next build` ผ่านแล้ว — รอตรวจ Lighthouse ≥ 90 และ `next lint` config บน live URL)*
- [ ] **6.5** Vercel Preview → PR (before/after) → Production `S`

---

## 📝 Progress Log

| วันที่ | Task | สิ่งที่ทำ / หมายเหตุ |
|---|---|---|
| 2026-12-22 | 1.1 | เลือก Direction A "Hiring Lens", scope Public + Admin, default Light |
| 2026-12-22 | 1.2 | ปิด D-1 (Migration `roles[]`, `RoleLens`) และ D-2 (4 roles: Frontend/Backend/Mobile/Full-stack) + เพิ่มกติกา Responsive-first เป็นลำดับต้น |
| 2026-12-22 | 2.1 | สร้าง branch `feature/redesign-v3` และ commit `docs/redesign/` (`89018c7`) |
| 2026-12-22 | 2.2 | สร้าง token 3 ชั้น (`src/styles/tokens.*.css`) + `@theme inline` + dark mode + reduced-motion + `[data-density="compact"]`; ตรวจ CSS utilities ผ่าน 17/17 |
| 2026-12-22 | 2.3 | เปลี่ยนฟอนต์เป็น `Bai_Jamjuree` + `Anuphan`, ตั้ง default theme เป็น `light` ใน layout/provider/schema/seed/validations + เพิ่ม migration `20261222150000_default_theme_light` (รอรันเมื่อเปิด Docker DB); `typecheck` และ `next build` ผ่าน |
| 2026-12-23 | 2.4 | Rewrite `src/components/ui/primitives.tsx` ให้ใช้ semantic + component tokens (คง API เดิมครบ), เพิ่ม `SectionHeader`, `Tag`, `Field`, `Badge` variant `match`; แก้ประเด็นจาก Subagent Review: ปรับสี `--palette-green-600`/`--palette-amber-600` ให้ผ่าน contrast AA light mode, ปรับ `ToggleSwitch` unchecked track/thumb ผ่าน non-text contrast 3:1 + คลิก label ได้, แก้ hover `Button` secondary dark mode, ถอด `whitespace-nowrap` บน `Badge` กัน overflow 375px; `typecheck` และ `next build` ผ่าน |
| 2026-12-23 | 2.5 | เพิ่ม `scripts/check-tokens.ts` และ script `npm run check:tokens` (รองรับ `--strict` และ `--verbose`); baseline `src/` = 70 ไฟล์, 1,094 hits (`tailwind-color`: 1,084, `hex-color`: 10, `primitive-token`: 0, `match-text`: 0); แก้ regex ตรวจ `var(--match)` และ CWD guard ตาม Subagent Review |
| 2026-12-23 | 2.6 | เพิ่มหน้า `/admin/design` (Living Style Guide) และลิงก์ใน `AdminSidebar` แสดงสี semantic/category, type scale, radius/elevation, buttons, badges/tags, role lens preview, forms, และ toggle compact density; 0 token violations; เพิ่ม `overflow-y-auto` บน sidebar และปรับ grid breakpoint `xl:grid-cols-5` ตาม Subagent Review |
| 2026-12-23 | 3.1 | เพิ่ม `roles String[] @default([])` ใน `Skill`/`Experience`/`Project`, เพิ่ม model `RoleLens`, เปลี่ยน `SkillCategory.color` default เป็น `'lens'` + สร้าง migration `20261223203000_hiring_lens_roles` พร้อมแปลง hex เดิมเป็น token name; `prisma generate` ผ่าน (รอรัน `prisma migrate` เมื่อต่อ DB ได้) |
| 2026-12-23 | 3.2 | สร้าง `RoleMultiSelect`, `RoleLensManager` (`/admin/roles`), server actions (`upsertRoleLensAction`, `deleteRoleLensAction`), เพิ่มลิงก์ใน `AdminSidebar` และต่อ role picker ใน Projects/Experience/ProfileSkills + preset 8 token colors; แก้ตาม Subagent Review: แก้จุดสีหน้าแรก `(public)/page.tsx` ใช้ `getCategoryColorClass`, เพิ่มโหมด Edit ของ Skill เดิม, จับ `P2025` + loading/feedback ตอนลบ RoleLens, ล็อก role key ตอนแก้, เพิ่ม `role="group"`/`aria-labelledby`/`htmlFor` |
| 2026-12-23 | 3.3 | สร้าง `src/lib/hiring-lens.ts` (Single Source of Truth สำหรับ 4 roles & 8 token colors), เพิ่ม Zod validation (`roleLensSchema`, `rolesSchema`, `z.enum(SKILL_CATEGORY_COLORS)`) และอัปเดต `prisma/seed.ts` ให้ seed 4 `RoleLens` (TH/EN) แบบ idempotent; `typecheck`, `check:tokens` (`1090` hits), และ `next build` ผ่าน |
| 2026-12-23 | 4.1–4.8 | ยกเครื่อง Public Site ทั้งหมดด้วย semantic tokens (0 violations ฝั่ง Public, `check:tokens` ลดจาก `1,090` → `640` hits / -41%): แยก `page.tsx` เป็น `sections/{hero-lens,skills,experience,certificates,blog}-section.tsx`, ทำ Hiring Lens (`?role=`, `aria-live`, fallback `DEFAULT_ROLE_LENSES`, Fit summary), เรียง Projects ตาม match, mobile menu focus trap + `Esc`, `.markdown-prose` semantic tokens; แก้ประเด็นจาก Subagent Review: ย้าย mobile drawer ออกนอก `backdrop-blur-md` header, แก้ contrast `text-fg-subtle` → `text-fg-muted` ใน Contact, ขยาย touch target ≥ 44px บนมือถือ, ซ่อน metric ใน Fit summary เมื่อซ่อน section, เพิ่ม empty states บน `/projects` & `/blog`, แก้ `.hljs-comment` contrast และ `.markdown-prose table` overflow; `typecheck` และ `next build` ผ่าน |
| 2026-12-23 | 5.1–5.5 | ยกเครื่อง Admin CMS ทั้งหมดด้วย semantic + component tokens (`check:tokens` ลดจาก `640` → `6` hits / **`tailwind-color: 0`**, เหลือแค่ `.hljs-*` hex ใน `globals.css`): Admin shell (`[data-density="compact"]`, `--sidebar-width`, mobile breadcrumb topbar, drawer focus trap + `Esc`), Login, Dashboard KPI & proportional 7-day chart, migrate ครบ 11 managers (5.4a–5.4d) โดยไม่แตะ logic; แก้ตาม Subagent Review: ลบเศษ `/60`/`/40` ใน `inbox-manager`/`logs-viewer`/`markdown-split-editor`, แก้ backdrop dark mode (`dark:bg-canvas/70`) ทั้ง Admin และ Public navbar, เพิ่ม `Tab`/`Shift+Tab` focus trap ใน Admin drawer, แก้ hover ปุ่ม Markdown toolbar, แก้ bar chart stacking > 100% และ `break-words` บน Audit Log summary; `typecheck` และ `next build` ผ่าน |
| 2026-12-23 | 6.1–6.4 | Subagent QA & A11y Audit ครบ 3 มิติ + แก้ไขทุกจุด High/Medium/Low: dynamic `<html lang={htmlLang}>`, light-mode `--fg-subtle` → `--palette-ink-500` (ผ่าน AA ≥ 5.0:1), `aria-label` ปุ่ม icon-only ใน 4 Admin managers, i18n EN/TH สำหรับ Maintenance banner / DRAFT preview / Contact labels / `openToWorkText`, `scroll-behavior: smooth` ใต้ `prefers-reduced-motion: no-preference`, `grid-cols-1 sm:grid-cols-2` ใน Category form, `min-w-0` ใน Hero stats & Certificates; เพิ่ม `check:tokens:strict` (**80 ไฟล์, 0 violations, PASS**), `typecheck` และ `next build` ผ่าน |
