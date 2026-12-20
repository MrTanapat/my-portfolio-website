import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <Compass className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          404 — Page Not Found
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          ไม่พบหน้าที่คุณต้องการ หรือเนื้อหานี้อาจถูกย้ายไปแล้วครับ
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500"
      >
        <ArrowLeft className="h-4 w-4" />
        กลับหน้าแรก
      </Link>
    </div>
  );
}
