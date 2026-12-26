import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md space-y-5 rounded-panel border border-border bg-surface p-8 shadow-raised">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-panel bg-primary-soft text-primary">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-h2 font-bold text-fg">
            404 — Page Not Found
          </h1>
          <p className="text-small text-fg-muted">
            ไม่พบหน้าที่คุณต้องการ หรือเนื้อหานี้อาจถูกย้ายไปแล้วครับ
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex h-(--button-height-lg) items-center justify-center gap-2 rounded-control bg-primary-solid px-6 text-small font-semibold text-primary-solid-fg shadow-raised transition-colors duration-(--duration-fast) hover:bg-primary-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          กลับหน้าแรก
        </Link>
      </div>
    </div>
  );
}
