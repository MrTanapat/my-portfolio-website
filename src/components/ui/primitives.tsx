import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-small font-medium transition-[color,background-color,border-color,opacity,transform] duration-(--duration-fast) ease-emphasized focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:active:scale-100 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-primary-solid text-primary-solid-fg shadow-raised hover:bg-primary-solid-hover active:scale-[0.97]",
        secondary:
          "bg-surface-muted text-fg hover:bg-border-strong active:scale-[0.97]",
        outline:
          "border border-border-strong bg-transparent text-fg hover:bg-surface-muted active:scale-[0.97]",
        ghost:
          "bg-transparent text-fg-muted hover:bg-surface-muted hover:text-fg active:scale-[0.97]",
        destructive:
          "bg-danger text-fg-inverse shadow-raised hover:opacity-90 active:scale-[0.97]",
      },
      size: {
        sm: "h-(--button-height-sm) px-3 text-caption",
        md: "h-(--button-height-md) px-(--button-padding-x)",
        lg: "h-(--button-height-lg) px-6 text-body",
        icon: "h-(--button-height-md) w-(--button-height-md) shrink-0 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, loading = false, disabled, children, ...props },
    ref
  ) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-(--field-height) w-full rounded-control border border-border-strong bg-surface px-(--field-padding-x) py-2 text-small text-fg placeholder:text-fg-subtle transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger focus-visible:aria-invalid:border-danger aria-invalid:focus-visible:ring-danger",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-24 w-full rounded-control border border-border-strong bg-surface px-(--field-padding-x) py-2.5 text-small text-fg placeholder:text-fg-subtle transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger focus-visible:aria-invalid:border-danger aria-invalid:focus-visible:ring-danger",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-caption font-semibold text-fg-muted",
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-panel border border-border bg-surface text-fg shadow-raised",
        className
      )}
      {...props}
    />
  );
}

const badgeVariants = cva(
  "inline-flex max-w-full items-center gap-1 rounded-pill border px-2.5 py-0.5 text-caption font-medium",
  {
    variants: {
      variant: {
        default: "border-primary/20 bg-primary-soft text-primary-soft-fg",
        success: "border-success/25 bg-success-soft text-success",
        warning: "border-warning/25 bg-warning-soft text-warning",
        danger: "border-danger/25 bg-danger-soft text-danger",
        match: "border-transparent bg-match text-match-fg",
        outline: "border-border-strong bg-transparent text-fg-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className,
}: ToggleSwitchProps) {
  const generatedId = React.useId();
  const switchId = id ?? `${generatedId}-switch`;
  const labelId = label ? `${generatedId}-label` : undefined;
  const descriptionId = description ? `${generatedId}-desc` : undefined;

  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              id={labelId}
              htmlFor={switchId}
              className="block cursor-pointer text-small font-medium text-fg"
            >
              {label}
            </label>
          )}
          {description && (
            <p id={descriptionId} className="text-caption text-fg-muted">
              {description}
            </p>
          )}
        </div>
      )}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-pill border-2 border-transparent transition-colors duration-(--duration-fast) ease-emphasized focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-primary" : "bg-fg-subtle"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-pill shadow-raised transition-transform duration-(--duration-base) ease-emphasized",
            checked ? "translate-x-5 bg-primary-fg" : "translate-x-0 bg-surface"
          )}
        />
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * New primitives for Redesign v3
 * ------------------------------------------------------------------------- */

export interface SectionHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  as: Heading = "h2",
  className,
  ...props
}: SectionHeaderProps) {
  const headingSize = {
    h1: "text-h1",
    h2: "text-h2",
    h3: "text-h3",
  }[Heading];

  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        isCentered
          ? "items-center text-center"
          : "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
      {...props}
    >
      <div className={cn("min-w-0 max-w-(--container-content)", isCentered && "mx-auto")}>
        {eyebrow && (
          <p className="mb-1 text-caption font-semibold uppercase tracking-wider text-primary">
            {eyebrow}
          </p>
        )}
        <Heading
          className={cn(
            "font-display font-bold tracking-tight text-fg",
            headingSize
          )}
        >
          {title}
        </Heading>
        {description && (
          <p className="mt-3 max-w-[58ch] text-body leading-relaxed text-fg-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

const tagVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded-pill border font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-muted text-fg",
        primary: "border-primary/25 bg-primary-soft text-primary-soft-fg",
        match: "border-transparent bg-match text-match-fg",
        outline: "border-border-strong bg-transparent text-fg-muted",
        success: "border-success/25 bg-success-soft text-success",
        warning: "border-warning/25 bg-warning-soft text-warning",
        danger: "border-danger/25 bg-danger-soft text-danger",
      },
      size: {
        sm: "h-7 px-2.5 text-caption",
        md: "h-(--chip-height) px-(--chip-padding-x) text-small",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface TagProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {}

export function Tag({ className, variant, size, ...props }: TagProps) {
  return (
    <span className={cn(tagVariants({ variant, size }), className)} {...props} />
  );
}

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
  ...props
}: FieldProps) {
  return (
    <div className={cn("min-w-0 space-y-1.5", className)} {...props}>
      {label && (
        <Label htmlFor={htmlFor} className="mb-0">
          {label}
          {required && (
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-caption text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-caption text-fg-muted">{hint}</p>
      )}
    </div>
  );
}
