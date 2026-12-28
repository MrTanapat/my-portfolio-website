"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ContactMessage, MessageStatus } from "@prisma/client";
import {
  Archive,
  CheckCheck,
  Inbox,
  Mail,
  Trash2,
} from "lucide-react";
import {
  deleteContactMessageAction,
  updateContactMessageStatusAction,
} from "@/actions/admin";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function InboxManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"ALL" | MessageStatus>("ALL");
  const [confirmTarget, setConfirmTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const filtered =
    filter === "ALL"
      ? initialMessages
      : initialMessages.filter((m) => m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">
            กล่องข้อความติดต่อ (Contact Inbox)
          </h1>
          <p className="text-sm text-fg-muted">
            ข้อความที่ส่งมาจากฟอร์มหน้าเว็บ (ผ่านตัวกรอง Honeypot & Rate Limit แล้ว)
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-control border border-border bg-surface p-1 text-caption">
          {(["ALL", "UNREAD", "READ", "ARCHIVED"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                filter === tab
                  ? "bg-primary-solid text-primary-solid-fg"
                  : "text-fg-muted"
              }`}
            >
              {tab === "ALL"
                ? `ทั้งหมด (${initialMessages.length})`
                : tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-sm text-fg-muted">
          <Inbox className="mx-auto mb-2 h-8 w-8 text-fg-muted" />
          ไม่มีข้อความในหมวดหมู่นี้
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
            <Card key={msg.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant={
                        msg.status === "UNREAD"
                          ? "danger"
                          : msg.status === "READ"
                            ? "success"
                            : "outline"
                      }
                    >
                      {msg.status}
                    </Badge>
                    <h3 className="text-base font-bold text-fg">
                      {msg.subject || "(ไม่มีหัวข้อ)"}
                    </h3>
                    {msg.notifySent && (
                      <Badge variant="default">แจ้งเตือน Webhook/Email แล้ว</Badge>
                    )}
                  </div>
                  <p className="text-xs text-fg-muted">
                    จาก: <strong className="text-fg">{msg.name}</strong> ({msg.email}) ·{" "}
                    {formatDate(msg.createdAt, "th", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(
                      msg.subject || "ข้อความจาก Portfolio"
                    )}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-strong px-3 text-xs font-medium text-fg hover:bg-surface-muted"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    ตอบกลับทางอีเมล
                  </a>

                  {msg.status !== "READ" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await updateContactMessageStatusAction(msg.id, "READ");
                        router.refresh();
                      }}
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      อ่านแล้ว
                    </Button>
                  )}

                  {msg.status !== "ARCHIVED" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await updateContactMessageStatusAction(
                          msg.id,
                          "ARCHIVED"
                        );
                        router.refresh();
                      }}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      เก็บถาวร
                    </Button>
                  )}

                  <button
                    type="button"
                    aria-label={`ลบข้อความจาก ${msg.name}`}
                    onClick={() =>
                      setConfirmTarget({ id: msg.id, label: msg.name })
                    }
                    className="p-1.5 text-fg-muted hover:text-danger cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-control bg-surface-muted p-4 text-small text-fg whitespace-pre-wrap">
                {msg.message}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="ยืนยันการลบข้อความ"
        description={
          confirmTarget
            ? `ต้องการลบข้อความจาก "${confirmTarget.label}" ใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบข้อความ"
        loading={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setDeleting(true);
          try {
            await deleteContactMessageAction(confirmTarget.id);
            toast.success("ลบข้อความแล้ว");
            setConfirmTarget(null);
            router.refresh();
          } catch {
            toast.error("ลบข้อความไม่สำเร็จ");
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
