# Tanapat Nukool — Full-Stack Portfolio & Personal CMS (v2)

ระบบเว็บไซต์ Portfolio ส่วนตัวและระบบจัดการเนื้อหาหลังบ้าน (**Personal CMS & Observatory**) สำหรับเจ้าของคนเดียว พัฒนาด้วย **Next.js (App Router), TypeScript, TailwindCSS, Prisma ORM และ PostgreSQL**

---

## จุดเด่นของระบบ (Key Features)

- **Bilingual (`TH | EN`) + Smart Fallback:** สลับภาษาไทย/อังกฤษได้ทันที หากช่องภาษาที่สองยังว่าง ระบบจะดึงภาษาหลักมาแสดงผลแทนอัตโนมัติ
- **Single-Admin CMS (`/admin`):** จัดการข้อมูลครบทุกส่วน (Profile & Resume, Skills, Projects & Markdown Case Studies, Experience & Education, Certificates, Blog / Dev Notes, Contact Inbox, Media Library, Logs, Site Config)
- **OWASP ASVS L2 Authentication:**
  - เข้ารหัสรหัสผ่านด้วย **`Argon2id`** (`@node-rs/argon2`) พร้อม Constant-Time Dummy Verification
  - คุกกี้ Session เข้ารหัสลับด้วย **`JWE (A256GCM)`** (`HttpOnly`, `Secure`, `SameSite=Lax`)
  - ระบบ **Brute-Force Lockout** (ใส่รหัสผิด 5 ครั้ง ล็อก 15 นาที) + รองรับ **GitHub OAuth 2.0 (PKCE `S256` + Strict Allowlist)**
  - **Defense-in-Depth:** ตรวจสอบสิทธิ์ทั้งใน `src/middleware.ts` และ `requireAdmin()` ในทุก Server Action / API Route
- **Google Drive 4TB Storage Adapter + CDN Proxy:**
  - ตอน Dev ในเครื่องเก็บไฟล์ลง `public/uploads/` ได้ทันที
  - เมื่อตั้งค่า `GOOGLE_DRIVE_*` ระบบจะอัปโหลดรูปภาพและไฟล์ PDF Resume เข้า Google Drive 4TB ส่วนตัว และแสดงผลผ่าน `/api/media/[id]` ที่ติด `Cache-Control: immutable` ระดับ CDN
- **Observability & Site Config:**
  - เก็บครบทั้ง `AuditLog`, `Visitor Analytics` (คัดกรอง Bot อัตโนมัติ) และ `SystemLog` พร้อมระบบล้าง Log เก่าตาม `logRetentionDays`
  - ตั้งค่าเปิด-ปิดแต่ละ Section, โหมด Maintenance และแจ้งเตือนข้อความใหม่ผ่าน **Discord Webhook / Resend Email** ได้จากหน้า `/admin/config`

---

## วิธีรันในเครื่อง (Local Development)

1. **เปิดฐานข้อมูล PostgreSQL 16 ผ่าน Docker:**
   ```bash
   docker compose up -d
   ```
   *(ทำงานที่พอร์ต `localhost:5439` เพื่อไม่ชนกับ PostgreSQL เดิมในเครื่อง)*

2. **ตั้งค่าไฟล์ `.env`:**
   คัดลอกจาก `.env.example` เป็น `.env` และปรับแก้ `ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD` ตามต้องการ

3. **ติดตั้งแพ็กเกจ, รัน Migration และ Seed ข้อมูลเริ่มต้น:**
   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed
   ```

4. **เปิดเซิร์ฟเวอร์พัฒนา:**
   ```bash
   npm run dev
   ```
   - หน้าบ้านสาธารณะ: `http://localhost:3000`
   - หน้าหลังบ้าน Admin: `http://localhost:3000/admin`

---

## วิธีเชื่อมต่อ Google Drive 4TB (สำหรับเก็บรูปและ Resume PDF)

1. เข้าไปที่ **Google Cloud Console** -> เปิดใช้งาน **Google Drive API**
2. ตั้งค่า **OAuth Consent Screen** และกดเปลี่ยน Publishing Status เป็น **`In Production`** *(สำคัญมาก: เพื่อไม่ให้ Refresh Token หมดอายุทุก 7 วัน)*
3. สร้าง **OAuth 2.0 Client ID (Web application)** โดยเพิ่ม Authorized redirect URI:
   ```text
   http://localhost:4567/oauth2callback
   ```
4. นำ `GOOGLE_DRIVE_CLIENT_ID` และ `GOOGLE_DRIVE_CLIENT_SECRET` มาใส่ใน `.env` แล้วรันคำสั่ง:
   ```bash
   npm run gdrive:token
   ```
5. เปิดลิงก์ที่แสดงใน Terminal เพื่อกดอนุญาตสิทธิ์ (ใช้ Scope ขั้นต่ำ `drive.file` เข้าถึงเฉพาะไฟล์ที่เว็บนี้อัปโหลดเท่านั้น ไม่แตะไฟล์ส่วนตัวอื่นใน Drive) แล้วนำ `GOOGLE_DRIVE_REFRESH_TOKEN` ที่ได้ไปใส่ใน `.env` และบน Vercel

---

## วิธี Deploy ขึ้น Vercel + Cloud PostgreSQL (Supabase / Neon)

1. สร้างฐานข้อมูลบน **Supabase** หรือ **Neon** แล้วนำ Connection String มาตั้งใน Vercel Environment Variables:
   - `DATABASE_URL`: Pooled Connection String (เช่นพอร์ต `6543` / PgBouncer)
   - `DIRECT_URL`: Direct Connection String (พอร์ต `5432` สำหรับรัน `npx prisma migrate deploy`)
2. ตั้งค่า `AUTH_SECRET` (สุ่มด้วย `openssl rand -base64 32`), `ADMIN_EMAIL`, `NEXT_PUBLIC_APP_URL` และตัวแปร `GOOGLE_DRIVE_*` / `GITHUB_*`
3. รัน Migration & Seed เข้า Cloud DB ครั้งแรกจากเครื่อง:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Deploy ขึ้น Vercel (`build` script จะรัน `prisma generate && next build` ให้อัตโนมัติ)
