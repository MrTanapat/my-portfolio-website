"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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

  const handlePrune = async () => {
    if (
      !confirm(
        `ต้องการล้าง Log ทั้งหมดที่เก่ากว่า ${retentionDays} วัน ตามค่า Retention Policy ใช่ไหมครับ?`
      )
    ) {
      return;
    }
    setPruning(true);
    setPruneMsg(null);
    const res = await pruneLogsAction(retentionDays);
    setPruning(false);
    if (res.ok && res.result) {
      setPruneMsg(
        `ล้าง Log เก่าสำเร็จ (Analytics: ${res.result.analyticsDeleted}, System: ${res.result.systemDeleted}, Audit: ${res.result.auditDeleted})`
      );
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ศูนย์รวมระบบ Logs & Observability
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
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
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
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
              ? "bg-blue-600 text-white"
              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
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
              ? "bg-blue-600 text-white"
              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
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
              ? "bg-blue-600 text-white"
              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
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
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">รายละเอียด</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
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
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {log.entityType}
                    </td>
                    <td className="px-4 py-3 text-slate-900 dark:text-slate-100 font-medium">
                      {log.summary}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-500">
                      {log.ipAddress || "-"}
                    </td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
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
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ประเภท Event</th>
                  <th className="px-4 py-3">หน้า / Path</th>
                  <th className="px-4 py-3">เป้าหมาย</th>
                  <th className="px-4 py-3">อุปกรณ์</th>
                  <th className="px-4 py-3">Visitor Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {analyticsEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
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
                    <td className="px-4 py-3 font-mono text-slate-800 dark:text-slate-200">
                      {ev.path}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {ev.targetLabel || ev.targetId || "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{ev.deviceType}</td>
                    <td className="px-4 py-3 font-mono text-slate-400">
                      {ev.ipHash || "-"}
                    </td>
                  </tr>
                ))}
                {analyticsEvents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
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
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ระดับ</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">ข้อความ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {systemLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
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
                    <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                      {log.source}
                    </td>
                    <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                      {log.message}
                    </td>
                  </tr>
                ))}
                {systemLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      ระบบทำงานปกติ ไม่มีรายการ Error หรือ Spam ที่ถูกบล็อก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
