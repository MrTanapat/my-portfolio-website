# Tanapat Nukool — Full-Stack Portfolio & Personal CMS (v2)

ระบบเว็บไซต์ Portfolio ส่วนตัวและระบบจัดการเนื้อหาหลังบ้าน (**Personal CMS & Observatory**) สำหรับเจ้าของคนเดียว ที่ออกแบบและพัฒนาขึ้นเพื่อรองรับการนำเสนอผลงานและจัดการข้อมูลทั้งหมดได้ในระบบเดียว พัฒนาด้วย **Next.js (App Router), TypeScript, TailwindCSS, Prisma ORM และ PostgreSQL**

---

## 🌟 จุดเด่นของระบบ (Key Features)

### 🖥️ หน้าบ้านและการนำเสนอผลงาน (Public Portfolio)

- **Bilingual (`TH | EN`) พร้อม Smart Fallback:** รองรับการสลับภาษาไทย-อังกฤษทันที หากเนื้อหาในภาษาที่สองยังไม่ได้กรอก ระบบจะดึงภาษาหลักมาแสดงผลแทนอัตโนมัติ
- **Dynamic Modular Sections:** สามารถเปิด-ปิดการแสดงผลแต่ละส่วนของหน้าเว็บ (เช่น Blog, Certificates, Contact) หรือเปิดโหมด Maintenance ผ่านระบบหลังบ้านได้ทันทีโดยไม่ต้องแก้ไขโค้ด

### ⚙️ ระบบจัดการเนื้อหาหลังบ้าน (Single-Admin CMS: `/admin`)

- **Centralized Management:** จัดการข้อมูลครบทุกส่วน ได้แก่ Profile & Resume, Skills, Projects (รองรับ Markdown Case Studies), Experience & Education, Certificates, Blog / Dev Notes และ Media Library
- **Integrated Contact Inbox & Notifications:** เก็บข้อความที่มีผู้ติดต่อเข้ามา พร้อมระบบแจ้งเตือนอัตโนมัติเข้า **Discord Webhook** หรือ **Resend Email**

### 🔒 ความปลอดภัยระดับสูง (OWASP ASVS L2 Authentication)

- **Password Hashing:** เข้ารหัสรหัสผ่านด้วย **`Argon2id`** (`@node-rs/argon2`) พร้อมกลไก Constant-Time Dummy Verification ป้องกัน Timing Attacks
- **Encrypted Cookie Sessions:** บันทึก Session ลงคุกกี้ที่เข้ารหัสลับด้วย **`JWE (A256GCM)`** (`HttpOnly`, `Secure`, `SameSite=Lax`)
- **Brute-Force Lockout:** ระบบล็อกการพยายามเข้าสู่ระบบอัตโนมัติ (ใส่รหัสผ่านผิด 5 ครั้ง ล็อก 15 นาที)
- **GitHub OAuth 2.0:** รองรับการเข้าสู่ระบบด้วย GitHub พร้อมระบบรักษาความปลอดภัย **PKCE `S256`** และจำกัดสิทธิ์เฉพาะบัญชีที่อยู่ใน **Strict Allowlist**
- **Defense-in-Depth:** ตรวจสอบสิทธิ์ซ้ำซ้อนทั้งในระดับ Route Middleware (`src/middleware.ts`) และฟังก์ชัน `requireAdmin()` ในทุก Server Action และ API Route

### 📦 ระบบจัดเก็บไฟล์และ CDN Proxy (Storage Adapter)

- **Dual-Mode Storage:**
  - _Local Development:_ บันทึกไฟล์ลงในไดเรกทอรี `public/uploads/` ภายในโปรเจกต์ได้ทันที
  - _Production:_ เชื่อมต่อ Google Drive ผ่าน Google Drive API เพื่อจัดเก็บไฟล์ภาพและ PDF Resume พร้อมให้บริการไฟล์ผ่าน Route `/api/media/[id]` ที่มาพร้อม Header `Cache-Control: immutable` ระดับ CDN

### 📊 การติดตามและบันทึกระบบ (Observability)

- **Complete Activity Logging:** บันทึกครบทั้ง `AuditLog` (ประวัติการแก้ไขของแอดมิน), `Visitor Analytics` (สถิติผู้เข้าชมพร้อมระบบคัดกรอง Bot อัตโนมัติ) และ `SystemLog`
- **Automated Retention:** ระบบเคลียร์ Log เก่าอัตโนมัติตามระยะเวลาที่กำหนด (`logRetentionDays`)

---

## 🛠️ Tech Stack

| หมวดหมู่                      | เทคโนโลยีที่เลือกใช้                                     |
| ----------------------------- | -------------------------------------------------------- |
| **Framework & Language**      | Next.js 14+ (App Router), TypeScript                     |
| **Styling**                   | TailwindCSS                                              |
| **Database & ORM**            | PostgreSQL 16, Prisma ORM                                |
| **Authentication & Security** | Argon2id, JWE (A256GCM), GitHub OAuth 2.0 (PKCE)         |
| **Media Storage**             | Google Drive API / Local Storage Adapter                 |
| **Third-Party Services**      | Discord Webhook (Notifications), Resend (Email Delivery) |

---

## 🚀 การติดตั้งและรันบนเครื่อง (Local Development)

### สิ่งที่ต้องเตรียม (Prerequisites)

- **Node.js:** v18.17 หรือเวอร์ชันที่ใหม่กว่า
- **Docker & Docker Compose:** สำหรับเปิดฐานข้อมูล PostgreSQL

### ขั้นตอนการรัน

1. **เปิดฐานข้อมูล PostgreSQL ผ่าน Docker:**

   ```bash
   docker compose up -d
   ```

   _(ระบบตั้งค่าให้ทำงานบนพอร์ต `localhost:5439` เพื่อป้องกันการชนกับ PostgreSQL เดิมในเครื่อง)_

2. **ตั้งค่า Environment Variables:**
   คัดลอกไฟล์ตัวอย่างเพื่อสร้างไฟล์ `.env`

   ```bash
   cp .env.example .env
   ```

   กำหนดค่า `ADMIN_EMAIL` และ `ADMIN_INITIAL_PASSWORD` ที่ต้องการใช้สำหรับเข้าสู่ระบบแอดมินครั้งแรก

3. **ติดตั้ง Dependencies, รัน Migration และ Seed ข้อมูลเริ่มต้น:**

   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed
   ```

4. **เริ่มการทำงานของเซิร์ฟเวอร์:**
   ```bash
   npm run dev
   ```

   - เข้าชมเว็บไซต์หน้าบ้าน: `http://localhost:3000`
   - เข้าสู่ระบบจัดการหลังบ้าน: `http://localhost:3000/admin`

---

## ☁️ การเชื่อมต่อบริการเสริม (Optional Integrations)

### การตั้งค่า Google Drive Storage

หากไม่ตั้งค่าส่วนนี้ ระบบจะใช้ Local Storage (`public/uploads/`) โดยอัตโนมัติ หากต้องการเปิดใช้งานพื้นที่ Google Drive:

1. เข้าไปที่ **Google Cloud Console** และเปิดใช้งาน **Google Drive API**
2. ตั้งค่าหน้าต่าง **OAuth Consent Screen** และเปลี่ยน Publishing Status เป็น **`In Production`** _(เพื่อไม่ให้ Refresh Token หมดอายุทุก 7 วัน)_
3. สร้าง **OAuth 2.0 Client ID (Web Application)** และเพิ่ม Authorized redirect URI:
   ```text
   http://localhost:4567/oauth2callback
   ```
4. นำ `GOOGLE_DRIVE_CLIENT_ID` และ `GOOGLE_DRIVE_CLIENT_SECRET` ไปใส่ในไฟล์ `.env` จากนั้นรันสคริปต์ขอ Token:
   ```bash
   npm run gdrive:token
   ```
5. ล็อกอินผ่านลิงก์ที่แสดงบน Terminal เพื่ออนุญาตสิทธิ์ (ใช้สิทธิ์ขั้นต่ำเฉพาะ `drive.file` ซึ่งเข้าถึงได้เฉพาะไฟล์ที่โปรเจกต์นี้อัปโหลดขึ้นไปเท่านั้น) แล้วนำ `GOOGLE_DRIVE_REFRESH_TOKEN` ที่ได้รับไปใส่ใน `.env`

---

## 🌐 การ Deploy ขึ้น Production (Vercel + Cloud PostgreSQL)

1. **เตรียมฐานข้อมูล:** สร้างฐานข้อมูลบน Cloud เช่น **Supabase** หรือ **Neon** และนำ Connection String ไปตั้งใน Environment Variables ของ Vercel:
   - `DATABASE_URL`: Connection string แบบ Pooled (เช่น พอร์ต `6543` / PgBouncer)
   - `DIRECT_URL`: Connection string แบบ Direct (พอร์ต `5432` สำหรับรัน Schema Migration)
2. **ตั้งค่า Environment Variables ที่จำเป็นบน Vercel:**
   - `AUTH_SECRET`: สร้างคีย์สุ่มด้วยคำสั่ง `openssl rand -base64 32`
   - `ADMIN_EMAIL`: อีเมลแอดมินสำหรับระบบ
   - `NEXT_PUBLIC_APP_URL`: URL หน้าเว็บ Production (เช่น `https://your-domain.com`)
   - ตัวแปรเชื่อมต่อ Google Drive, GitHub OAuth, Discord หรือ Resend (ตามที่ต้องการเปิดใช้)
3. **รัน Migration และ Seed ข้อมูลเข้า Cloud Database:**
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. **Deploy:** นำโค้ดขึ้น GitHub และเชื่อมต่อกับ Vercel ได้ทันที (สคริปต์ `build` จะรัน `prisma generate && next build` ให้โดยอัตโนมัติ)
