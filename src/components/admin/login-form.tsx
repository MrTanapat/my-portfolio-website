"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Github, Lock, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { Button, Card, Field, Input } from "@/components/ui/primitives";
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
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-small text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าเว็บหลัก
        </Link>
        <ThemeToggle />
      </div>

      <Card className="space-y-6 p-(--panel-padding) sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-panel bg-primary-soft text-primary">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-lead font-bold text-fg">
            Portfolio CMS — Single Admin
          </h1>
          <p className="text-caption text-fg-muted">
            พื้นที่จัดการข้อมูลส่วนตัวสำหรับเจ้าของเว็บไซต์เท่านั้น
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-control border border-danger/25 bg-danger-soft px-4 py-3 text-caption text-danger"
          >
            {error}
          </div>
        )}

        {allowPasswordLogin && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Admin Email" htmlFor="email" required>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tan.tanapat2002@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field label="Password" htmlFor="password" required>
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบหลังบ้าน"}
            </Button>
          </form>
        )}

        {githubEnabled && (
          <div className="space-y-3">
            {allowPasswordLogin && (
              <div className="relative flex items-center py-1">
                <div className="grow border-t border-border" />
                <span className="mx-3 shrink text-caption text-fg-muted">หรือ</span>
                <div className="grow border-t border-border" />
              </div>
            )}
            <a
              href="/api/auth/github"
              className="flex h-(--button-height-md) w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface-inverse px-4 text-small font-medium text-fg-inverse transition-opacity duration-(--duration-fast) hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              Sign in with GitHub (Allowlist Only)
            </a>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 pt-2 text-center text-caption text-fg-muted">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
          <span>Protected by Argon2id, JWE (A256GCM) & Brute-Force Lockout</span>
        </div>
      </Card>
    </div>
  );
}
