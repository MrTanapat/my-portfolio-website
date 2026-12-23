# Redesign v3 — Design Spec

> เอกสารนี้เก็บ "อะไร + ทำไม" ส่วนงานที่ต้องทำอยู่ใน [TASKS.md](./TASKS.md)

## 1. Brief
- **คนดูหลัก:** Recruiter / HR / Tech Lead ที่มีเวลาดูแค่ 30–90 วินาที
- **Primary job ของหน้าแรก:** ให้ Recruiter ตอบได้ภายใน 30 วินาทีว่า "คนนี้ fit กับตำแหน่งที่หาไหม" แล้วกด **ดาวน์โหลด Resume** หรือ **ติดต่อ**
- **Scope:** Public site + Admin CMS
- **Theme:** Light เป็นค่าเริ่มต้น (มี Dark ให้เลือก)
- **ข้อกำหนดเพิ่ม:**
  - ใช้ง่ายสำหรับทุกคน (keyboard, screen reader, mobile, คนที่ไม่ใช่สายเทค)
  - **Responsive-first (ลำดับต้น):** ออกแบบจากจอเล็ก `375px` → `768px` → `1280px+` เสมอ ห้ามมี horizontal overflow, touch target ≥ 44px, และตาราง/ฟอร์มใน Admin ต้องใช้งานบนมือถือได้จริง
  - วาง Design Token ให้ดูแลได้ระยะยาว

## 2. Direction A — "Hiring Lens"
Hero ถาม **"คุณกำลังหาตำแหน่งอะไร?"** → `Frontend` · `Backend` · `Mobile` · `Full-stack`
- Headline + Fit summary เปลี่ยนตาม role
- Skills ที่ตรงถูกไฮไลต์ ส่วน Projects ตัวที่ตรงจะเรียงขึ้นก่อนพร้อมป้าย "ตรงกับ …"
- State เก็บใน URL `/?role=frontend` เพื่อส่งลิงก์ต่อได้
- ไม่เลือก role ก็ใช้งานได้ปกติ
- **Signature element มีจุดเดียว** คือ Hero/Lens ส่วน section อื่นเรียบและเป็นระเบียบ

### Palette
| Token | Hex | Role |
|---|---|---|
| Canvas | `#F3F5F9` | พื้นหลังหน้า |
| Surface | `#FFFFFF` | พื้นที่เนื้อหา |
| Ink | `#1D2433` | ตัวอักษรหลัก |
| Muted | `#5E6A7D` | ตัวอักษรรอง (AA) |
| Lens | `#4B3FD9` | Primary / ปุ่ม / ลิงก์ |
| Match | `#D7F36B` | พื้นหลังไฮไลต์ "ตรงตำแหน่ง" (ห้ามใช้เป็นสีตัวอักษร) |

> ค่า Dark mode กำหนดแล้วใน `src/styles/tokens.semantic.css` (`.dark`) โดยใช้ `--palette-ink-950` / `900` และ `--palette-lens-400` / `300`

### Typography
- Display: **Bai Jamjuree** 600–700
- Body: **Anuphan** 400–600
- Type scale อัตราส่วน 1.25, line-height สำหรับภาษาไทยมากกว่าละติน, ความกว้างเนื้อหาไม่เกิน ~68ch

### Layout (Home)
```
┌──────────────────────────────────────────────────────────┐
│ TN  Tanapat Nukool          Work  Projects  Blog  TH/EN ☀ │
├──────────────────────────────────────────────────────────┤
│ คุณกำลังหาตำแหน่งอะไร?                                       │
│ [Frontend] [Backend] [Mobile] [Full-stack]                │
│                                                          │
│ Frontend engineer ที่ทำ React และ          ┌───────────┐ │
│ React Native ใช้งานจริง                    │  Photo    │ │
│                                          └───────────┘ │
│ ┌ Fit summary ──────────────────────┐                    │
│ │ ✓ React / RN 1+ ปี   ✓ 3 โปรเจกต์ตรง │ [Resume] [ติดต่อ]   │
│ └───────────────────────────────────┘                    │
├──────────────────────────────────────────────────────────┤
│ Projects (เรียงตาม match)                                  │
```

## 3. Design Token Architecture
| Tier | ตัวอย่าง | กติกา |
|---|---|---|
| Primitive | `--palette-lens-600` | ใช้เฉพาะในไฟล์ tokens เท่านั้น |
| Semantic | `--color-bg`, `--color-surface`, `--color-fg`, `--color-fg-muted`, `--color-border`, `--color-primary`, `--color-primary-fg`, `--color-match`, `--color-success/warning/danger`, `--color-focus` | Component ใช้ชั้นนี้เท่านั้น |
| Component | `--button-height-md`, `--field-radius`, `--sidebar-width` | ใช้ใน `components/ui` |

หมวด token: Color (light ที่ `:root`, override ที่ `.dark`), Typography, Radius ตามลำดับชั้น (control 8px / panel 14px / pill), Spacing, Elevation 2 ระดับ, Motion (ปิดเมื่อ reduced-motion), Density `[data-density="compact"]` สำหรับ Admin

```
src/styles/tokens.primitive.css
src/styles/tokens.semantic.css
src/styles/tokens.component.css
scripts/check-tokens.ts   ← กัน class สีดิบ
```

## 4. Data Changes (ร่าง)
- `roles String[]` ใน Project / Skill / Experience
- model `RoleLens` (role, headlineTh/En, summaryTh/En, sortOrder)
- `SkillCategory.color` → token name (preset 8 สี)
- `SiteConfig.defaultTheme` default → `light`
- เลิก hardcode `"TS · Next"`, `"2+"` แล้วอ่านจาก Profile แทน

## 5. Risks & Gotchas
- Admin ใช้ `primitives.tsx` ร่วมกับหน้าบ้าน → ต้องคง API เดิมไว้ตอน rewrite
- ฟอนต์ต้องมี glyph ไทยครบ และต้องทดสอบความยาวข้อความ TH vs EN
- Tailwind v4 `@theme inline` ต้องอ้าง CSS var ให้ถูกวิธี ไม่อย่างนั้น dark mode จะไม่สลับ
- Section visibility / Maintenance ต้องใช้ได้ทุก combination
- โค้ด Admin ~4,000 บรรทัด → migrate เป็นชุด

## 6. Open Decisions
- *(ไม่มีคำถามค้างแล้ว — พร้อมเข้าสู่ Wireframe & Implementation)*

## 7. Decision Log
| วันที่ | การตัดสินใจ | เหตุผล |
|---|---|---|
| 2026-12-22 | ใช้ Direction A "Hiring Lens" | ช่วย Recruiter ตัดสินใจเร็ว, ใช้ง่ายบน mobile, เตรียมเนื้อหาเพิ่มน้อย |
| 2026-12-22 | Scope = Public + Admin, Default Light | ตามคำตอบเจ้านาย |
| 2026-12-22 | Token 3 ชั้น (Primitive/Semantic/Component) | เปลี่ยนธีมได้จากที่เดียว ใช้ร่วมกันทั้ง Public และ Admin |
| 2026-12-22 | D-1: เพิ่ม Prisma Migration (`roles[]`, `RoleLens`) | ให้ Admin แก้ไข role/headline/summary ได้ตรงและแม่นยำกว่า auto-mapping |
| 2026-12-22 | D-2: Role ใน Lens ใช้ 4 ตัว (`Frontend / Backend / Mobile / Full-stack`) | ครอบคลุมสายงานหลักของเจ้านายและเลือกง่ายสำหรับ Recruiter |
| 2026-12-22 | Responsive-first เป็นลำดับต้นทุก Task | ตรวจ 375px / 768px / 1280px ตั้งแต่วางโครงแต่ละหน้า ไม่รอถึง Phase QA |
