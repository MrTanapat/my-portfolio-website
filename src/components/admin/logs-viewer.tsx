"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { AnalyticsEvent, AuditLog, SystemLog } from "@prisma/client";
import {
  Activity,
  AlertTriangle,
  Eye,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { pruneLogsAction } from "@/actions/admin";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function LogsViewer({
  auditLogs,
  analyticsEvents,
  systemLogs,
  retentionDays,
}: {
  auditLogs: AuditLog[];
  analyticsEvents: AnalyticsEvent[];
  systemLogs: SystemLog[];
  retentionDays: number;
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"audit" | "analytics" | "system">(
    "audit"
  );
  const [pruning, setPruning] = React.useState(false);
  const [pruneMsg, setPruneMsg] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const handlePrune = () => {
    setConfirmOpen(true);
  };

  const executePrune = async () => {
    setPruning(true);
    setPruneMsg(null);
    const res = await pruneLogsAction(retentionDays);
    setPruning(false);
    setConfirmOpen(false);
    if (res.ok && res.result) {
      const msg = `ล้าง Log เก่าสำเร็จ (Analytics: ${res.result.analyticsDeleted}, System: ${res.result.systemDeleted}, Audit: ${res.result.auditDeleted})`;
      setPruneMsg(msg);
      toast.success(msg);
      router.refresh();
    } else {
      toast.error("ล้าง Log ไม่สำเร็จ");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg">
            ศูนย์รวมระบบ Logs & Observability
          </h1>
          <p className="text-sm text-fg-muted">
            แสดง 150 รายการล่าสุดต่อหมวด · นโยบายเก็บข้อมูลย้อนหลัง {retentionDays} วัน
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={pruning}
          onClick={handlePrune}
        >
          {pruning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          ล้าง Log เก่ากว่า {retentionDays} วัน
        </Button>
      </div>

      {pruneMsg && (
        <div className="rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          {pruneMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("audit")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "audit"
              ? "bg-primary-solid text-primary-solid-fg"
              : "bg-surface text-fg-muted border border-border"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Admin Audit & Security ({auditLogs.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("analytics")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "analytics"
              ? "bg-primary-solid text-primary-solid-fg"
              : "bg-surface text-fg-muted border border-border"
          }`}
        >
          <Eye className="h-4 w-4" />
          Visitor & Click Analytics ({analyticsEvents.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("system")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "system"
              ? "bg-primary-solid text-primary-solid-fg"
              : "bg-surface text-fg-muted border border-border"
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          System & Anti-Spam Logs ({systemLogs.length})
        </button>
      </div>

      {/* Audit Logs */}
      {tab === "audit" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-muted text-fg-muted">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">รายละเอียด</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-muted/70">
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {formatDate(log.createdAt, "th", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge
                        variant={
                          log.action.includes("FAIL") ||
                          log.action.includes("DENIED") ||
                          log.action.includes("LOCK")
                            ? "danger"
                            : log.action === "DELETE"
                              ? "warning"
                              : "default"
                        }
                      >
                        {log.action}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {log.entityType}
                    </td>
                    <td className="px-4 py-3 text-fg font-medium">
                      {log.summary}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-fg-muted">
                      {log.ipAddress || "-"}
                    </td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-fg-muted">
                      ยังไม่มีข้อมูล Audit Log
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Visitor Analytics */}
      {tab === "analytics" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-muted text-fg-muted">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ประเภท Event</th>
                  <th className="px-4 py-3">หน้า / Path</th>
                  <th className="px-4 py-3">เป้าหมาย</th>
                  <th className="px-4 py-3">อุปกรณ์</th>
                  <th className="px-4 py-3">Visitor Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {analyticsEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {formatDate(ev.createdAt, "th", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge
                        variant={
                          ev.eventType === "RESUME_DOWNLOAD"
                            ? "success"
                            : "default"
                        }
                      >
                        {ev.eventType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-fg">
                      {ev.path}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">
                      {ev.targetLabel || ev.targetId || "-"}
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{ev.deviceType}</td>
                    <td className="px-4 py-3 font-mono text-fg-muted">
                      {ev.ipHash || "-"}
                    </td>
                  </tr>
                ))}
                {analyticsEvents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-fg-muted">
                      <Activity className="mx-auto mb-1 h-6 w-6" />
                      ยังไม่มีสถิติผู้เข้าชม
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* System Logs */}
      {tab === "system" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-muted text-fg-muted">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ระดับ</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">ข้อความ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {systemLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {formatDate(log.createdAt, "th", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge
                        variant={
                          log.level === "ERROR"
                            ? "danger"
                            : log.level === "WARN"
                              ? "warning"
                              : "default"
                        }
                      >
                        {log.level}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-fg-muted">
                      {log.source}
                    </td>
                    <td className="px-4 py-3 text-fg">
                      {log.message}
                    </td>
                  </tr>
                ))}
                {systemLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-fg-muted">
                      ระบบทำงานปกติ ไม่มีรายการ Error หรือ Spam ที่ถูกบล็อก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="ยืนยันการล้าง Log เก่า"
        description={`ต้องการล้าง Log ทั้งหมดที่เก่ากว่า ${retentionDays} วัน ตามค่า Retention Policy ใช่ไหมครับ?`}
        confirmLabel="ล้าง Log"
        loading={pruning}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={executePrune}
      />
    </div>
  );
}
