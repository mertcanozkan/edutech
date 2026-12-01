import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="mb-2 text-sm font-semibold text-fg-muted">{eyebrow}</div>}
        <h1 className="text-3xl font-extrabold tracking-tight text-fg">{title}</h1>
        {description && <p className="mt-1.5 text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  id,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("card-surface scroll-mt-24", className)} aria-labelledby={id && title ? `${id}-title` : undefined}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            {title && (
              <h2 id={id ? `${id}-title` : undefined} className="text-lg font-bold text-fg">
                {title}
              </h2>
            )}
            {description && <p className="text-sm text-fg-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Responsive data table wrapper (scrolls horizontally on small screens). */
export function DataTable({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </div>
  );
}

export const th = "bg-bg-subtle px-4 py-3 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted";
export const td = "border-t border-line px-4 py-3 align-middle text-fg";
