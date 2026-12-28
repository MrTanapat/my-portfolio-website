"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { RoleLens } from "@prisma/client";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteRoleLensAction,
  upsertRoleLensAction,
} from "@/actions/admin";
import {
  HIRING_ROLE_LABELS,
  HIRING_ROLES,
} from "@/lib/hiring-lens";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  SectionHeader,
  Tag,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const EMPTY_ROLE_FORM = {
  id: "",
  role: "",
  labelTh: "",
  labelEn: "",
  headlineTh: "",
  headlineEn: "",
  summaryTh: "",
  summaryEn: "",
  sortOrder: 0,
  visible: true,
};

export function RoleLensManager({
  initialRoles,
}: {
  initialRoles: RoleLens[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState(EMPTY_ROLE_FORM);
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);

  const openCreate = () => {
    setForm({ ...EMPTY_ROLE_FORM, sortOrder: initialRoles.length + 1 });
    setError(null);
    setFeedback(null);
    setEditing(true);
  };

  const openEdit = (item: RoleLens) => {
    setForm({
      id: item.id,
      role: item.role,
      labelTh: item.labelTh,
      labelEn: item.labelEn,
      headlineTh: item.headlineTh,
      headlineEn: item.headlineEn,
      summaryTh: item.summaryTh,
      summaryEn: item.summaryEn,
      sortOrder: item.sortOrder,
      visible: item.visible,
    });
    setError(null);
    setFeedback(null);
    setEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);

    const res = await upsertRoleLensAction(form.id || null, {
      role: form.role.trim().toLowerCase(),
      labelTh: form.labelTh.trim(),
      labelEn: form.labelEn.trim(),
      headlineTh: form.headlineTh.trim(),
      headlineEn: form.headlineEn.trim(),
      summaryTh: form.summaryTh.trim(),
      summaryEn: form.summaryEn.trim(),
      sortOrder: form.sortOrder,
      visible: form.visible,
    });

    setSaving(false);
    if (!res.ok) {
      setError(res.error || "บันทึกไม่สำเร็จ");
      return;
    }

    setFeedback("บันทึก Hiring Lens role เรียบร้อยแล้ว");
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="min-w-0 space-y-6">
      <SectionHeader
        as="h1"
        eyebrow="Hiring Lens · Phase 3"
        title="Role Lens Editor"
        description="จัดการ Headline และ Fit Summary สำหรับแต่ละตำแหน่งใน Hero หน้าแรก (?role=frontend)"
        action={
          !editing && (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              เพิ่ม Role ใหม่
            </Button>
          )
        }
      />

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-panel border border-success/25 bg-success-soft px-4 py-3 text-small text-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-panel border border-danger/25 bg-danger-soft px-4 py-3 text-small text-danger"
        >
          {error}
        </div>
      )}

      {editing && (
        <Card className="space-y-5 p-(--panel-padding)">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <h2 className="font-display text-lead font-semibold text-fg">
              {form.id ? `แก้ไข Role: ${form.labelTh}` : "สร้าง Hiring Lens Role ใหม่"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(false)}
            >
              <X className="h-4 w-4" />
              ปิด
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field
                label="Role Key (URL)"
                htmlFor="rl-role"
                required
                hint={form.id ? "ล็อกไว้เพื่อป้องกันลิงก์ ?role= เดิมเสีย" : "เลือกจาก 4 roles หลักของระบบ"}
              >
                <select
                  id="rl-role"
                  required
                  disabled={Boolean(form.id)}
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value })
                  }
                  className="flex h-(--field-height) w-full rounded-control border border-border-strong bg-surface px-(--field-padding-x) text-small text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">-- เลือก role --</option>
                  {HIRING_ROLES.map((roleKey) => (
                    <option key={roleKey} value={roleKey}>
                      {HIRING_ROLE_LABELS[roleKey].th} ({roleKey})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="ชื่อปุ่ม (TH)" htmlFor="rl-label-th" required>
                <Input
                  id="rl-label-th"
                  required
                  value={form.labelTh}
                  onChange={(e) => setForm({ ...form, labelTh: e.target.value })}
                  placeholder="Frontend"
                />
              </Field>
              <Field label="Label (EN)" htmlFor="rl-label-en" required>
                <Input
                  id="rl-label-en"
                  required
                  value={form.labelEn}
                  onChange={(e) => setForm({ ...form, labelEn: e.target.value })}
                  placeholder="Frontend"
                />
              </Field>
              <Field label="ลำดับแสดงผล" htmlFor="rl-sort">
                <Input
                  id="rl-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Headline (TH)" htmlFor="rl-hl-th" required>
                <Input
                  id="rl-hl-th"
                  required
                  value={form.headlineTh}
                  onChange={(e) =>
                    setForm({ ...form, headlineTh: e.target.value })
                  }
                  placeholder="Frontend Engineer ที่สร้าง UI เร็วและใช้งานได้จริง"
                />
              </Field>
              <Field label="Headline (EN)" htmlFor="rl-hl-en" required>
                <Input
                  id="rl-hl-en"
                  required
                  value={form.headlineEn}
                  onChange={(e) =>
                    setForm({ ...form, headlineEn: e.target.value })
                  }
                  placeholder="Frontend Engineer crafting fast, accessible UIs"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Fit Summary (TH)" htmlFor="rl-sum-th" required>
                <Textarea
                  id="rl-sum-th"
                  rows={4}
                  required
                  value={form.summaryTh}
                  onChange={(e) =>
                    setForm({ ...form, summaryTh: e.target.value })
                  }
                />
              </Field>
              <Field label="Fit Summary (EN)" htmlFor="rl-sum-en" required>
                <Textarea
                  id="rl-sum-en"
                  rows={4}
                  required
                  value={form.summaryEn}
                  onChange={(e) =>
                    setForm({ ...form, summaryEn: e.target.value })
                  }
                />
              </Field>
            </div>

            <div className="rounded-control border border-border bg-surface-muted p-4">
              <ToggleSwitch
                checked={form.visible}
                onChange={(next) => setForm({ ...form, visible: next })}
                label="แสดงบน Hero Hiring Lens หน้าแรก"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(false)}
              >
                ยกเลิก
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                บันทึก Role Lens
              </Button>
            </div>
          </form>
        </Card>
      )}

      {initialRoles.length === 0 ? (
        <Card className="p-(--panel-padding) text-center">
          <p className="text-body text-fg-muted">
            ยังไม่มีข้อมูล Role Lens — กด &ldquo;เพิ่ม Role ใหม่&rdquo; หรือรัน{" "}
            <code className="rounded-control bg-surface-muted px-1.5 py-0.5 font-mono text-caption text-fg">
              npm run db:seed
            </code>
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {initialRoles.map((item) => (
            <Card
              key={item.id}
              className="flex min-w-0 flex-col justify-between gap-4 p-(--panel-padding)"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag variant="match" size="sm">
                    {item.labelTh}
                  </Tag>
                  <Badge variant="outline">?role={item.role}</Badge>
                  <Badge variant={item.visible ? "success" : "warning"}>
                    {item.visible ? "Visible" : "Hidden"}
                  </Badge>
                </div>
                <h3 className="font-display text-lead font-semibold text-fg">
                  {item.headlineTh}
                </h3>
                <p className="text-small text-fg-muted">{item.summaryTh}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-caption text-fg-subtle">
                  Order: {item.sortOrder} · EN: {item.labelEn}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => openEdit(item)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    แก้ไข
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    disabled={deletingId === item.id}
                    aria-label={`ลบ role ${item.labelTh}`}
                    onClick={() =>
                      setConfirmTarget({ id: item.id, label: item.labelTh })
                    }
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-fg-muted" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-danger" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="ยืนยันการลบ Role Lens"
        description={
          confirmTarget
            ? `ต้องการลบ Role Lens "${confirmTarget.label}" ใช่ไหมครับ?`
            : undefined
        }
        confirmLabel="ลบ Role Lens"
        loading={Boolean(confirmTarget && deletingId === confirmTarget.id)}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setDeletingId(confirmTarget.id);
          setError(null);
          setFeedback(null);
          try {
            const res = await deleteRoleLensAction(confirmTarget.id);
            if (!res.ok) {
              const msg = res.error || "ลบ Role Lens ไม่สำเร็จ";
              setError(msg);
              toast.error(msg);
            } else {
              const msg = `ลบ Role Lens "${confirmTarget.label}" เรียบร้อยแล้ว`;
              setFeedback(msg);
              toast.success(msg);
              setConfirmTarget(null);
              router.refresh();
            }
          } catch {
            const msg = "เกิดข้อผิดพลาดระหว่างลบ Role Lens";
            setError(msg);
            toast.error(msg);
          } finally {
            setDeletingId(null);
          }
        }}
      />
    </div>
  );
}
