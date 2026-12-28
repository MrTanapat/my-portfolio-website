"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Github, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button, Card, Field, Input } from "@/components/ui/primitives";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn, safeRedirectPath } from "@/lib/utils";

const OAUTH_ERROR_MAP: Record<string, string> = {
  AccessDenied:
    "ปฏิเสธการเข้าถึง: บัญชี GitHub นี้ไม่ได้อยู่ในรายการอนุญาตของเจ้าของเว็บ (บันทึกลง Audit Log แล้ว)",
  GitHubNotConfigured:
    "ยังไม่ได้ตั้งค่า GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET ใน .env",
  InvalidOAuthState:
    "รหัสตรวจสอบความปลอดภัย OAuth State ไม่ตรงกัน กรุณาลองใหม่",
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
  const [githubLoading, setGithubLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    oauthError ? OAUTH_ERROR_MAP[oauthError] || "เข้าสู่ระบบไม่สำเร็จ" : null
  );

  // Reset OAuth loading state if the user navigates back via browser bfcache.
  React.useEffect(() => {
    const handlePageShow = () => setGithubLoading(false);
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  React.useEffect(() => {
    if (oauthError) {
      toast.error(OAUTH_ERROR_MAP[oauthError] || "เข้าสู่ระบบไม่สำเร็จ");
    }
  }, [oauthError]);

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
        const msg = data.error || "เข้าสู่ระบบไม่สำเร็จ";
        setError(msg);
        toast.error(msg);
        return;
      }
      router.push(safeRedirectPath(redirectTo, "/admin"));
      router.refresh();
    } catch {
      const msg = "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-control px-1 text-small font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าเว็บหลัก
        </Link>
        <ThemeToggle />
      </div>

      <Card className="space-y-6 border-border bg-surface/95 p-6 shadow-overlay backdrop-blur-sm sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-panel bg-primary-soft text-primary">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-h3 font-bold tracking-tight text-fg">
            Portfolio CMS
          </h1>
          <p className="text-caption text-fg-muted">
            พื้นที่จัดการข้อมูลสำหรับเจ้าของเว็บไซต์เท่านั้น
          </p>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-control border border-danger/25 bg-danger-soft px-4 py-3 text-caption leading-relaxed text-danger"
          >
            {error}
          </div>
        )}

        {githubEnabled && (
          <a
            href="/api/auth/github"
            aria-busy={githubLoading || undefined}
            onClick={(e) => {
              if (githubLoading) {
                e.preventDefault();
                return;
              }
              setGithubLoading(true);
            }}
            className={cn(
              "inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-control bg-primary-solid px-5 text-small font-semibold text-primary-solid-fg shadow-raised transition-[background-color,transform,opacity] duration-(--duration-fast) ease-emphasized hover:bg-primary-solid-hover active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
              githubLoading && "opacity-80"
            )}
          >
            {githubLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Github className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {githubLoading
                ? "กำลังพาไป GitHub..."
                : "Sign in with GitHub"}
            </span>
          </a>
        )}

        {allowPasswordLogin && (
          <>
            {githubEnabled && (
              <div className="relative flex items-center">
                <div className="grow border-t border-border" />
                <span className="mx-3 shrink text-caption text-fg-muted">
                  หรือใช้อีเมล
                </span>
                <div className="grow border-t border-border" />
              </div>
            )}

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

              <Button
                type="submit"
                size="lg"
                loading={loading}
                className="w-full"
              >
                {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบหลังบ้าน"}
              </Button>
            </form>
          </>
        )}

        <div className="flex items-center justify-center gap-1.5 border-t border-border pt-4 text-center text-caption text-fg-muted">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-success"
            aria-hidden="true"
          />
          <span>Argon2id · JWE (A256GCM) · Lockout</span>
        </div>
      </Card>
    </div>
  );
}
