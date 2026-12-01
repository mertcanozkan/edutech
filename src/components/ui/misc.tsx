import type { ReactNode } from "react";
import { cn, initials } from "@/lib/utils";

export function ProgressBar({
  value,
  label,
  className,
  showValue = false,
}: {
  value: number;
  label: string;
  className?: string;
  showValue?: boolean;
}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={cn("w-full", className)}>
      {showValue && (
        <div className="mb-1.5 flex justify-between text-xs font-medium text-fg-muted">
          <span>{label}</span>
          <span>{v}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={v}
        className="h-2 w-full overflow-hidden rounded-full bg-bg-subtle ring-1 ring-inset ring-line"
      >
        <div className="bg-brand-gradient h-full rounded-full transition-[width] duration-500" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function Avatar({
  firstName,
  lastName,
  className,
  premium,
}: {
  firstName?: string | null;
  lastName?: string | null;
  className?: string;
  premium?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
        premium ? "bg-gold-gradient text-ink-950" : "bg-brand-gradient text-white",
        className,
      )}
    >
      {initials(firstName, lastName)}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-bg-elevated/60 px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold text-fg">{title}</h3>
      {children && <div className="mt-1.5 max-w-md text-sm text-fg-muted">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  id,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-300">
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="text-3xl font-extrabold text-fg sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-fg-muted">{description}</p>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        {icon && <span className="text-brand-600 dark:text-brand-300">{icon}</span>}
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold text-fg">{value}</p>
      {hint && <p className="mt-1 text-xs text-fg-subtle">{hint}</p>}
    </div>
  );
}
