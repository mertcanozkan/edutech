import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronDown, Circle, Eye, Lock, PlayCircle, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/dal";
import { canViewLesson } from "@/lib/access";
import { getFreeCourseCooldownDays, LEVEL_LABELS } from "@/lib/constants";
import { formatDate, formatDuration } from "@/lib/utils";
import { getCourseBySlug, getRelatedCourses } from "@/server/catalogue";
import { resolveCourseCta } from "@/server/course-viewer";
import { CourseAccessPanel } from "@/components/courses/course-access-panel";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { Markdown } from "@/components/learn/markdown";
import { AccessBadge, Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { CategoryIcon } from "@/components/brand/category-icon";

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const course = await getCourseBySlug((await params).slug);
  if (!course || !course.isPublished) return {};
  return { title: course.title, description: course.subtitle };
}

export default async function CoursePage({ params, searchParams }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const { locked } = await searchParams;
  const [course, viewer] = await Promise.all([getCourseBySlug(slug), getCurrentUser()]);
  if (!course || (!course.isPublished && viewer?.role !== "ADMIN")) notFound();

  const [{ cta, completed }, related] = await Promise.all([
    resolveCourseCta(viewer, course),
    getRelatedCourses(course.category.slug, course.id),
  ]);
  const cooldownDays = getFreeCourseCooldownDays();
  const hasAccess = cta.kind === "learn" || cta.kind === "admin";

  return (
    <>
      <section className="bg-midnight relative overflow-hidden text-white">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative grid gap-10 py-12 lg:grid-cols-[1fr_24rem] lg:py-16">
          <div className="animate-fade-up">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-300">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/courses" className="hover:text-white hover:underline">
                    Courses
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href={`/categories/${course.category.slug}`} className="hover:text-white hover:underline">
                    {course.category.name}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-ink-100">
                  {course.title}
                </li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <AccessBadge isFree={course.isFree} />
              <Badge tone="dark">{LEVEL_LABELS[course.level]}</Badge>
              <Badge tone="dark">
                <CategoryIcon name={course.category.icon} className="size-3.5" /> {course.category.name}
              </Badge>
              {!course.isPublished && <Badge tone="warning">Draft — only visible to admins</Badge>}
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-200">{course.subtitle}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-200">
              <span className="inline-flex items-center gap-2">
                <UserRound className="size-4 text-brand-300" aria-hidden /> Taught by{" "}
                <strong className="text-white">{course.instructorName}</strong>
              </span>
              <span>
                {course.lessonCount} lessons · {formatDuration(course.durationMinutes)}
              </span>
              <span>Updated {formatDate(course.updatedAt)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-12 lg:-mt-0">
          {locked && !hasAccess && (
            <Alert tone="warning" title="That lesson is locked" live>
              Choose an option on this page to unlock the full course.
            </Alert>
          )}

          {course.outcomes.length > 0 && (
            <section aria-labelledby="outcomes-heading" className="card-surface p-6 sm:p-8">
              <h2 id="outcomes-heading" className="text-2xl font-extrabold text-fg">
                What you&apos;ll learn
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-fg-muted">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                    {o}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="mb-4 text-2xl font-extrabold text-fg">
              About this course
            </h2>
            <Markdown>{course.description}</Markdown>
          </section>

          <section aria-labelledby="curriculum-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <h2 id="curriculum-heading" className="text-2xl font-extrabold text-fg">
                Course content
              </h2>
              <p className="text-sm text-fg-muted">
                {course.modules.length} modules · {course.lessonCount} lessons · {formatDuration(course.durationMinutes)}
              </p>
            </div>
            <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-bg-elevated shadow-soft">
              {course.modules.map((m, mi) => {
                const minutes = m.lessons.reduce((s, l) => s + l.durationMinutes, 0);
                return (
                  <details key={m.id} className="group" open={mi === 0}>
                    <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-bg-subtle [&::-webkit-details-marker]:hidden">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                        {mi + 1}
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold text-fg">{m.title}</span>
                        <span className="block text-xs text-fg-muted">
                          {m.lessons.length} lessons · {formatDuration(minutes)}
                        </span>
                      </span>
                      <ChevronDown className="size-5 text-fg-subtle transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <ul className="border-t border-line bg-bg/50">
                      {m.lessons.map((l) => {
                        const viewable = canViewLesson(viewer, course, l);
                        const done = completed.has(l.id);
                        const Icon = done ? CheckCircle2 : viewable ? (l.isPreview && !hasAccess ? Eye : PlayCircle) : Lock;
                        const body = (
                          <>
                            <Icon
                              className={
                                done
                                  ? "size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                  : "size-5 shrink-0 text-fg-subtle"
                              }
                              aria-hidden
                            />
                            <span className="flex-1 text-sm text-fg">{l.title}</span>
                            {l.isPreview && !hasAccess && <Badge tone="brand">Preview</Badge>}
                            <span className="text-xs text-fg-muted">{l.durationMinutes} min</span>
                            <span className="sr-only">
                              {done ? "(completed)" : viewable ? "" : "(locked)"}
                            </span>
                          </>
                        );
                        return (
                          <li key={l.id}>
                            {viewable ? (
                              <Link
                                href={`/courses/${course.slug}/learn/${l.slug}`}
                                className="flex items-center gap-3 px-5 py-3 pl-[4.25rem] hover:bg-bg-subtle"
                              >
                                {body}
                              </Link>
                            ) : (
                              <div className="flex items-center gap-3 px-5 py-3 pl-[4.25rem] opacity-80">{body}</div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                );
              })}
            </div>
            {!hasAccess && (
              <p className="mt-3 flex items-center gap-2 text-sm text-fg-muted">
                <Circle className="size-3" aria-hidden /> Locked lessons unlock once you have access to this course.
              </p>
            )}
          </section>
        </div>

        <div className="lg:row-start-1 lg:col-start-2 lg:-mt-64">
          <CourseAccessPanel course={course} cta={cta} cooldownDays={cooldownDays} />
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-line bg-bg-elevated/60 py-16">
          <div className="container-page">
            <h2 id="related-heading" className="mb-8 text-2xl font-extrabold text-fg">
              More in {course.category.name}
            </h2>
            <CourseGrid>
              {related.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </CourseGrid>
          </div>
        </section>
      )}
    </>
  );
}
