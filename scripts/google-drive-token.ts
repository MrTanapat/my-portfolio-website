/**
 * Helper CLI script to generate GOOGLE_DRIVE_REFRESH_TOKEN for your 4TB Google Drive.
 * Uses Node.js native fetch (Undici) — 100% compatible with Node.js 22 / 24 / 26+.
 */
import http from "node:http";
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const PORT = 4567;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

// Least-privilege scope: only files created/uploaded by this Portfolio CMS app!
const SCOPE = "https://www.googleapis.com/auth/drive.file";

async function main() {
  const clientId = process.env.GOOGLE_DRIVE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_DRIVE_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    console.error(
      "❌ กรุณาใส่ GOOGLE_DRIVE_CLIENT_ID และ GOOGLE_DRIVE_CLIENT_SECRET ในไฟล์ .env ก่อนรันคำสั่งนี้ครับ"
    );
    process.exit(1);
  }

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", SCOPE);
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");

  console.log("\n==============================================================");
  console.log("🔑 Google Drive 4TB Refresh Token Generator (Native Fetch)");
  console.log("==============================================================");
  console.log("1. ตรวจสอบว่าตั้ง Redirect URI ใน Google Cloud Console เป็น:");
  console.log(`   ${REDIRECT_URI}`);
  console.log(
    "2. อย่าลืมเปลี่ยนสถานะ OAuth Consent Screen เป็น 'In Production' เพื่อไม่ให้ Token หมดอายุใน 7 วัน"
  );
  console.log("\n3. เปิดลิงก์ด้านล่างในเบราว์เซอร์เพื่ออนุญาตสิทธิ์:\n");
  console.log(authUrl.toString());
  console.log("\nกำลังรอรับรหัส Callback ที่พอร์ต 4567...\n");

  const server = http.createServer(async (req, res) => {
    try {
      if (!req.url?.startsWith("/oauth2callback")) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }

      const url = new URL(req.url, `http://localhost:${PORT}`);
      const oauthError = url.searchParams.get("error");
      if (oauthError) {
        const escapedError = oauthError
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>❌ Google OAuth Error: ${escapedError}</h2>`);
        console.error("❌ Google OAuth ปฏิเสธคำขอ:", oauthError);
        server.close(() => process.exit(1));
        return;
      }

      const code = url.searchParams.get("code");
      if (!code) {
        res.writeHead(400);
        res.end("Missing authorization code");
        return;
      }

      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      });

      const tokenJson = (await tokenRes.json()) as {
        access_token?: string;
        refresh_token?: string;
        error?: string;
        error_description?: string;
      };

      if (!tokenRes.ok || !tokenJson.refresh_token) {
        console.error("❌ แลกเปลี่ยน Token ไม่สำเร็จ:", tokenJson);
        res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          `<h2>❌ Token exchange failed</h2><pre>${JSON.stringify(tokenJson, null, 2)}</pre>`
        );
        server.close(() => process.exit(1));
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<h2>✅ รับ Refresh Token สำเร็จ! กลับไปคัดลอกค่าใน Terminal ได้เลยครับ</h2>"
      );

      console.log(
        "✅ สำเร็จ! คัดลอกค่าด้านล่างไปวางในไฟล์ .env และ Vercel Environment Variables:\n"
      );
      console.log(`GOOGLE_DRIVE_REFRESH_TOKEN="${tokenJson.refresh_token}"\n`);

      server.close(() => process.exit(0));
    } catch (err) {
      console.error("❌ เกิดข้อผิดพลาด:", err);
      res.writeHead(500);
      res.end("Token exchange failed");
      server.close(() => process.exit(1));
    }
  });

  server.listen(PORT);
}

main();
