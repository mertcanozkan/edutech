import Link from "next/link";
import { BarChart3, Clock, PlayCircle } from "lucide-react";
import { AccessBadge, Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/misc";
import { LEVEL_LABELS } from "@/lib/constants";
import { formatDuration } from "@/lib/utils";
import type { CourseCardData } from "@/server/catalogue";
import { CourseCover } from "./course-cover";

export function CourseCard({
  course,
  progress,
  headingLevel = "h3",
  status,
}: {
  course: CourseCardData;
  /** 0–100 when the viewer is enrolled. */
  progress?: number;
  headingLevel?: "h2" | "h3";
  status?: React.ReactNode;
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-bg-elevated shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-within:ring-2 focus-within:ring-ring">
      <div className="relative aspect-[16/9] overflow-hidden">
        <CourseCover
          title={course.title}
          categorySlug={course.category.slug}
          icon={course.category.icon}
          coverImageUrl={course.coverImageUrl}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <AccessBadge isFree={course.isFree} className="shadow-sm" />
          {!course.isPublished && <Badge tone="warning">Draft</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 dark:text-brand-300">
          {course.category.name}
        </p>
        <Heading className="mt-1.5 text-lg font-bold leading-snug text-fg">
          <Link href={`/courses/${course.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {course.title}
          </Link>
        </Heading>
        <p className="mt-1.5 line-clamp-2 text-sm text-fg-muted">{course.subtitle}</p>

        <div className="mt-auto pt-4">
          {typeof progress === "number" ? (
            <ProgressBar value={progress} label={`${course.title} progress`} showValue />
          ) : (
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-fg-muted">
              <li className="inline-flex items-center gap-1.5">
                <BarChart3 className="size-3.5" aria-hidden />
                {LEVEL_LABELS[course.level]}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <PlayCircle className="size-3.5" aria-hidden />
                {course.lessonCount} lessons
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden />
                {formatDuration(course.durationMinutes)}
              </li>
            </ul>
          )}
          {status && <div className="relative z-10 mt-3">{status}</div>}
        </div>
      </div>
    </article>
  );
}

export function CourseGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
