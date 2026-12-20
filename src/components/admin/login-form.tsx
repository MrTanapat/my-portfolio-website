"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Github, Lock, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const OAUTH_ERROR_MAP: Record<string, string> = {
  AccessDenied:
    "ปฏิเสธการเข้าถึง: บัญชี GitHub นี้ไม่ได้อยู่ในรายการอนุญาตของเจ้าของเว็บ (บันทึกลง Audit Log แล้ว)",
  GitHubNotConfigured:
    "ยังไม่ได้ตั้งค่า GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET ใน .env",
  InvalidOAuthState: "รหัสตรวจสอบความปลอดภัย OAuth State ไม่ตรงกัน กรุณาลองใหม่",
  OAuthTokenFailed: "ไม่สามารถแลกเปลี่ยน Access Token กับ GitHub ได้",
};

export function LoginForm({
  allowPasswordLogin,
  githubEnabled,
  oauthError,
  redirectTo,
}: {
  allowPasswordLogin: boolean;
  githubEnabled: boolean;
  oauthError?: string;
  redirectTo: string;
}) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    oauthError ? OAUTH_ERROR_MAP[oauthError] || "เข้าสู่ระบบไม่สำเร็จ" : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าเว็บหลัก
        </Link>
        <ThemeToggle />
      </div>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Portfolio CMS — Single Admin
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            พื้นที่จัดการข้อมูลส่วนตัวสำหรับเจ้าของเว็บไซต์เท่านั้น
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {allowPasswordLogin && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Admin Email</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tan.tanapat2002@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบหลังบ้าน"}
            </Button>
          </form>
        )}

        {githubEnabled && (
          <div className="space-y-3">
            {allowPasswordLogin && (
              <div className="relative flex items-center py-1">
                <div className="grow border-t border-slate-200 dark:border-slate-800" />
                <span className="mx-3 shrink text-xs text-slate-400">หรือ</span>
                <div className="grow border-t border-slate-200 dark:border-slate-800" />
              </div>
            )}
            <a
              href="/api/auth/github"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <Github className="h-4 w-4" />
              Sign in with GitHub (Allowlist Only)
            </a>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Protected by Argon2id, JWE (A256GCM) & Brute-Force Lockout</span>
        </div>
      </Card>
    </div>
  );
}
