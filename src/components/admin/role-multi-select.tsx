"use client";

import * as React from "react";
import { Check } from "lucide-react";
import {
  HIRING_ROLE_LABELS,
  HIRING_ROLES,
  type HiringRole,
} from "@/lib/hiring-lens";
import { Label } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export interface RoleMultiSelectProps {
  value: HiringRole[];
  onChange: (next: HiringRole[]) => void;
  label?: string;
  hint?: string;
  className?: string;
}

export function RoleMultiSelect({
  value,
  onChange,
  label = "ตำแหน่งที่เกี่ยวข้อง (Hiring Lens Roles)",
  hint = "เลือกได้หลายตำแหน่ง เพื่อใช้ไฮไลต์และจัดลำดับในหน้าแรก",
  className,
}: RoleMultiSelectProps) {
  const toggleRole = (role: HiringRole) => {
    if (value.includes(role)) {
      onChange(value.filter((r) => r !== role));
    } else {
      onChange([...value, role]);
    }
  };

  const generatedId = React.useId();
  const labelId = label ? `${generatedId}-label` : undefined;
  const hintId = hint ? `${generatedId}-hint` : undefined;

  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      {label && (
        <Label id={labelId} className="mb-0">
          {label}
        </Label>
      )}
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={hintId}
        className="flex flex-wrap gap-2"
      >
        {HIRING_ROLES.map((role) => {
          const active = value.includes(role);
          return (
            <button
              key={role}
              type="button"
              aria-pressed={active}
              onClick={() => toggleRole(role)}
              className={cn(
                "inline-flex h-(--chip-height) cursor-pointer items-center gap-1.5 rounded-pill border px-(--chip-padding-x) text-small font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                active
                  ? "border-transparent bg-match text-match-fg"
                  : "border-border-strong bg-surface text-fg hover:bg-surface-muted"
              )}
            >
              {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              {HIRING_ROLE_LABELS[role].th}
            </button>
          );
        })}
      </div>
      {hint && (
        <p id={hintId} className="text-caption text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
