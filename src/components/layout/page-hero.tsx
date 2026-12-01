import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Dark banner used at the top of inner pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
  icon,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <section className={cn("bg-midnight relative overflow-hidden text-white", className)}>
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -top-24 right-0 h-72 w-[36rem] rounded-full bg-violet-accent/25 blur-3xl"
        aria-hidden
      />
      <div className="container-page relative py-14 sm:py-20">
        <div className="animate-fade-up max-w-3xl">
          {icon && <div className="mb-5">{icon}</div>}
          {eyebrow && (
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-brand-300">{eyebrow}</p>
          )}
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          {description && <p className="mt-4 text-lg leading-relaxed text-ink-200">{description}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
