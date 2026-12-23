"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2, Download, Sparkles, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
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

const COLOR_GROUPS = [
  {
    title: "Surfaces & Lines",
    tokens: [
      { name: "canvas", className: "bg-canvas border border-border", role: "พื้นหลังหน้า" },
      { name: "surface", className: "bg-surface border border-border", role: "การ์ด / พื้นที่เนื้อหา" },
      { name: "surface-muted", className: "bg-surface-muted border border-border", role: "พื้นหลังรอง / hover" },
      { name: "border-strong", className: "bg-border-strong", role: "เส้นขอบ control" },
    ],
  },
  {
    title: "Brand & Hiring Lens",
    tokens: [
      { name: "primary", className: "bg-primary", role: "ปุ่มหลัก / ลิงก์" },
      { name: "primary-soft", className: "bg-primary-soft border border-primary/20", role: "พื้นหลังเน้นอ่อน" },
      { name: "match", className: "bg-match", role: "ไฮไลต์ตรงตำแหน่ง (bg เท่านั้น)" },
      { name: "match-soft", className: "bg-match-soft border border-border", role: "พื้นหลัง match อ่อน" },
    ],
  },
  {
    title: "Status",
    tokens: [
      { name: "success", className: "bg-success", role: "สำเร็จ / ผ่าน" },
      { name: "success-soft", className: "bg-success-soft border border-success/25", role: "พื้นหลัง success" },
      { name: "warning", className: "bg-warning", role: "คำเตือน / draft" },
      { name: "warning-soft", className: "bg-warning-soft border border-warning/25", role: "พื้นหลัง warning" },
      { name: "danger", className: "bg-danger", role: "ข้อผิดพลาด / ลบ" },
      { name: "danger-soft", className: "bg-danger-soft border border-danger/25", role: "พื้นหลัง danger" },
    ],
  },
];

const CATEGORY_SWATCHES = [
  { name: "lens", className: "bg-category-lens" },
  { name: "ink", className: "bg-category-ink" },
  { name: "lime", className: "bg-category-lime" },
  { name: "teal", className: "bg-category-teal" },
  { name: "sky", className: "bg-category-sky" },
  { name: "rose", className: "bg-category-rose" },
  { name: "amber", className: "bg-category-amber" },
  { name: "green", className: "bg-category-green" },
];

const TYPE_SCALE = [
  { token: "text-display", sample: "Hiring Lens", className: "font-display text-display font-bold" },
  { token: "text-h1", sample: "Frontend Engineer (React / RN)", className: "font-display text-h1 font-bold" },
  { token: "text-h2", sample: "ผลงานที่ตรงกับตำแหน่ง", className: "font-display text-h2 font-bold" },
  { token: "text-h3", sample: "ประสบการณ์ทำงานและโปรเจกต์", className: "font-display text-h3 font-semibold" },
  { token: "text-lead", sample: "ตอบได้ภายใน 30 วินาทีว่าคนนี้ fit กับทีมไหม", className: "text-lead text-fg-muted" },
  { token: "text-body", sample: "ข้อความหลักใช้ฟอนต์ Anuphan และ line-height สูงขึ้นสำหรับภาษาไทย", className: "text-body text-fg" },
  { token: "text-small", sample: "ข้อความรอง / ปุ่ม / ฟอร์ม (14px)", className: "text-small text-fg" },
  { token: "text-caption", sample: "คำอธิบายย่อย / Badge / Hint (12.8px)", className: "text-caption text-fg-muted" },
];

export function DesignGuideClient() {
  const [compact, setCompact] = React.useState(false);
  const [switchA, setSwitchA] = React.useState(true);
  const [switchB, setSwitchB] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState("Frontend");

  const roles = ["Frontend", "Backend", "Mobile", "Full-stack"];

  return (
    <div
      data-density={compact ? "compact" : undefined}
      className="min-w-0 space-y-8 text-fg"
    >
      {/* Header */}
      <SectionHeader
        as="h1"
        eyebrow="Design System · Direction A"
        title="Living Style Guide"
        description="ตัวอย่าง Design Tokens และ UI Primitives ทั้งหมดของ Redesign v3 — สลับ Light/Dark และ Density เพื่อทดสอบการใช้งานจริง"
        action={
          <div className="flex flex-wrap items-center gap-3">
            <ToggleSwitch
              checked={compact}
              onChange={setCompact}
              label="Compact density"
            />
            <ThemeToggle />
          </div>
        }
      />

      {/* Colors */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="01 · Color Tokens"
          title="Semantic Palette"
          description="Component ใช้เฉพาะ Tier 2 semantic tokens เท่านั้น — สี match ใช้เป็นพื้นหลังไฮไลต์เท่านั้น ห้ามใช้เป็นสีตัวอักษร"
        />
        <div className="grid gap-4 lg:grid-cols-3">
          {COLOR_GROUPS.map((group) => (
            <Card key={group.title} className="min-w-0 space-y-3 p-(--panel-padding)">
              <h3 className="font-display text-lead font-semibold text-fg">
                {group.title}
              </h3>
              <ul className="space-y-2.5">
                {group.tokens.map((t) => (
                  <li key={t.name} className="flex items-center gap-3">
                    <span
                      className={`h-9 w-9 shrink-0 rounded-control ${t.className}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-mono text-caption font-semibold text-fg">
                        --{t.name}
                      </p>
                      <p className="truncate text-caption text-fg-muted">
                        {t.role}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <Card className="p-(--panel-padding)">
          <p className="mb-3 text-small font-semibold text-fg">
            Skill Category Accents (8 Preset Tokens)
          </p>
          <div className="flex flex-wrap gap-3">
            {CATEGORY_SWATCHES.map((s) => (
              <div
                key={s.name}
                className="flex items-center gap-2 rounded-pill border border-border bg-surface-muted px-3 py-1.5"
              >
                <span
                  className={`h-3 w-3 rounded-pill ${s.className}`}
                  aria-hidden="true"
                />
                <span className="font-mono text-caption text-fg">{s.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Typography */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="02 · Typography"
          title="Bai Jamjuree + Anuphan"
          description="อัตราส่วน 1.25 พร้อม line-height ที่เหมาะกับสระและวรรณยุกต์ภาษาไทย"
        />
        <Card className="divide-y divide-border p-(--panel-padding)">
          {TYPE_SCALE.map((row) => (
            <div
              key={row.token}
              className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="w-32 shrink-0 font-mono text-caption text-fg-muted">
                {row.token}
              </span>
              <p className={`min-w-0 break-words ${row.className}`}>{row.sample}</p>
            </div>
          ))}
        </Card>
      </section>

      {/* Radius & Elevation */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="03 · Shape & Depth"
          title="Radius & Elevation"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="rounded-control border border-border-strong bg-surface p-4 text-center">
            <p className="font-mono text-caption font-semibold">rounded-control</p>
            <p className="text-caption text-fg-muted">8px · Button / Field</p>
          </div>
          <div className="rounded-panel border border-border bg-surface p-4 text-center">
            <p className="font-mono text-caption font-semibold">rounded-panel</p>
            <p className="text-caption text-fg-muted">14px · Card / Modal</p>
          </div>
          <div className="rounded-pill border border-border bg-surface p-4 text-center">
            <p className="font-mono text-caption font-semibold">rounded-pill</p>
            <p className="text-caption text-fg-muted">9999px · Badge / Chip</p>
          </div>
          <div className="rounded-panel border border-border bg-surface p-4 text-center shadow-raised">
            <p className="font-mono text-caption font-semibold">shadow-raised</p>
            <p className="text-caption text-fg-muted">Card / Button</p>
          </div>
          <div className="rounded-panel border border-border bg-surface p-4 text-center shadow-overlay">
            <p className="font-mono text-caption font-semibold">shadow-overlay</p>
            <p className="text-caption text-fg-muted">Drawer / Modal</p>
          </div>
        </div>
      </section>

      {/* Buttons */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="04 · Actions"
          title="Buttons"
          description="สลับ Compact density ด้านบนเพื่อดูความสูงปุ่มที่เปลี่ยนตาม [data-density='compact']"
        />
        <Card className="space-y-5 p-(--panel-padding)">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">
              <Download className="h-4 w-4" />
              Download Resume
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">
              Outline
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" variant="outline" aria-label="Sparkles action">
              <Sparkles className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </section>

      {/* Badges & Tags */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="05 · Status & Chips"
          title="Badges & Tags"
          description="Badge ใช้แสดงสถานะสั้นๆ (ตัดบรรทัดได้บนจอมือถือ 375px) ส่วน Tag ใช้กับชิป/ฟิลเตอร์และ Role Lens"
        />
        <Card className="space-y-5 p-(--panel-padding)">
          <div className="space-y-2">
            <p className="text-caption font-semibold text-fg-muted">Badges</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="match">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ตรงกับ Frontend
              </Badge>
              <Badge variant="success">Published</Badge>
              <Badge variant="warning">Draft</Badge>
              <Badge variant="danger">Error</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="warning">
                DRAFT PREVIEW (เฉพาะ Admin ที่มองเห็น)
              </Badge>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-caption font-semibold text-fg-muted">
              Tags & Interactive Lens Preview
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Tag variant="default">Default</Tag>
              <Tag variant="primary">Primary</Tag>
              <Tag variant="match">Match</Tag>
              <Tag variant="outline">Outline</Tag>
              <Tag variant="success">Success</Tag>
              <Tag variant="warning">Warning</Tag>
              <Tag variant="danger">Danger</Tag>
              <Tag size="sm" variant="primary">
                Small Tag
              </Tag>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {roles.map((role) => {
                const active = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedRole(role)}
                    className={`inline-flex h-(--chip-height) cursor-pointer items-center rounded-pill border px-(--chip-padding-x) text-small font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                      active
                        ? "border-transparent bg-match text-match-fg"
                        : "border-border-strong bg-surface text-fg hover:bg-surface-muted"
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
              <span className="text-caption text-fg-muted">
                Selected: <strong className="text-fg">{selectedRole}</strong>
              </span>
            </div>
          </div>
        </Card>
      </section>

      {/* Form Controls */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="06 · Forms"
          title="Field, Input, Textarea & ToggleSwitch"
        />
        <Card className="grid gap-6 p-(--panel-padding) md:grid-cols-2">
          <div className="space-y-4">
            <Field
              label="ชื่อโปรเจกต์"
              htmlFor="ds-title"
              required
              hint="ใช้ชื่อสั้นๆ อ่านง่ายบนการ์ดมือถือ"
            >
              <Input id="ds-title" placeholder="เช่น Portfolio Redesign v3" />
            </Field>
            <Field
              label="Slug (URL)"
              htmlFor="ds-slug"
              error="Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยนใหม่"
            >
              <Input
                id="ds-slug"
                defaultValue="my-portfolio"
                aria-invalid="true"
              />
            </Field>
            <Field label="Disabled input" htmlFor="ds-disabled">
              <Input
                id="ds-disabled"
                defaultValue="Read-only value"
                disabled
              />
            </Field>
          </div>
          <div className="space-y-4">
            <Field
              label="คำอธิบายสั้น (Summary)"
              htmlFor="ds-summary"
              hint="รองรับภาษาไทยและอังกฤษ"
            >
              <Textarea
                id="ds-summary"
                placeholder="เล่าโจทย์ ปัญหาที่แก้ และผลลัพธ์..."
              />
            </Field>
            <div className="space-y-3 rounded-control border border-border bg-surface-muted p-4">
              <ToggleSwitch
                checked={switchA}
                onChange={setSwitchA}
                label="เผยแพร่หน้าเว็บไซต์ (Published)"
                description="คลิกที่ข้อความนี้เพื่อทดสอบการสลับได้"
              />
              <ToggleSwitch
                checked={switchB}
                onChange={setSwitchB}
                label="โหมดปิดปรับปรุง (Maintenance)"
                description="แสดงหน้าปรับปรุงชั่วคราวให้ผู้เยี่ยมชม"
              />
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
