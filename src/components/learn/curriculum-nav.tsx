import Link from "next/link";
import { CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavLesson {
  id: string;
  slug: string;
  title: string;
  durationMinutes: number;
  viewable: boolean;
  done: boolean;
}

export function CurriculumNav({
  courseSlug,
  modules,
  currentLessonId,
}: {
  courseSlug: string;
  modules: { id: string; title: string; lessons: NavLesson[] }[];
  currentLessonId: string;
}) {
  return (
    <nav aria-label="Course content">
      <ol className="space-y-6">
        {modules.map((m, mi) => (
          <li key={m.id}>
            <p className="px-3 text-xs font-bold uppercase tracking-[0.14em] text-fg-subtle">
              Module {mi + 1}
            </p>
            <p className="mb-2 px-3 text-sm font-semibold text-fg">{m.title}</p>
            <ol className="space-y-0.5">
              {m.lessons.map((l) => {
                const current = l.id === currentLessonId;
                const Icon = l.done ? CheckCircle2 : l.viewable ? PlayCircle : Lock;
                const inner = (
                  <>
                    <Icon
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        l.done ? "text-emerald-600 dark:text-emerald-400" : current ? "text-brand-600 dark:text-brand-300" : "text-fg-subtle",
                      )}
                      aria-hidden
                    />
                    <span className="flex-1">{l.title}</span>
                    <span className="text-xs text-fg-subtle">{l.durationMinutes}m</span>
                    <span className="sr-only">{l.done ? " (completed)" : !l.viewable ? " (locked)" : ""}</span>
                  </>
                );
                const cls = cn(
                  "flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
                  current
                    ? "bg-brand-50 font-semibold text-brand-900 ring-1 ring-inset ring-brand-200 dark:bg-brand-950/70 dark:text-brand-100 dark:ring-brand-800"
                    : "text-fg-muted",
                  l.viewable && !current && "hover:bg-bg-subtle hover:text-fg",
                );
                return (
                  <li key={l.id}>
                    {l.viewable ? (
                      <Link
                        href={`/courses/${courseSlug}/learn/${l.slug}`}
                        aria-current={current ? "page" : undefined}
                        className={cls}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <span className={cn(cls, "opacity-70")}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
