import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Clock, Eye, ListVideo, RotateCcw } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/dal";
import { canAccessCourse, canViewLesson } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { toEmbedUrl } from "@/lib/utils";
import { getCourseBySlug, getLessonBody } from "@/server/catalogue";
import { getCompletedLessonIds } from "@/server/student";
import { setLessonCompleteAction } from "@/actions/learning";
import { CurriculumNav, type NavLesson } from "@/components/learn/curriculum-nav";
import { Markdown } from "@/components/learn/markdown";
import { LogoMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/misc";
import { SubmitButton } from "@/components/ui/submit-button";

type Props = PageProps<"/courses/[slug]/learn/[lessonSlug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lessonSlug } = await params;
  const course = await getCourseBySlug(slug);
  const lesson = course?.flatLessons.find((l) => l.slug === lessonSlug);
  return lesson && course ? { title: `${lesson.title} · ${course.title}`, robots: { index: false } } : {};
}

export default async function LessonPage({ params }: Props) {
  const { slug, lessonSlug } = await params;
  const [course, viewer] = await Promise.all([getCourseBySlug(slug), getCurrentUser()]);
  if (!course || (!course.isPublished && viewer?.role !== "ADMIN")) notFound();

  const index = course.flatLessons.findIndex((l) => l.slug === lessonSlug);
  if (index === -1) notFound();
  const lesson = course.flatLessons[index];

  // ── Access check BEFORE any lesson content is loaded ──
  if (!canViewLesson(viewer, course, lesson)) {
    if (!viewer) redirect(`/login?next=${encodeURIComponent(`/courses/${slug}/learn/${lessonSlug}`)}`);
    redirect(`/courses/${slug}?locked=1`);
  }
  const fullAccess = canAccessCourse(viewer, course);
  const student = viewer?.student ?? null;

  const [body, completed] = await Promise.all([
    getLessonBody(lesson.id),
    student ? getCompletedLessonIds(student.id, course.flatLessons.map((l) => l.id)) : Promise.resolve(new Set<string>()),
  ]);
  if (!body) notFound();

  if (student && fullAccess) {
    await prisma.enrolment.upsert({
      where: { studentId_courseId: { studentId: student.id, courseId: course.id } },
      create: { studentId: student.id, courseId: course.id },
      update: { lastAccessedAt: new Date() },
    });
  }

  const modules = course.modules.map((m) => ({
    id: m.id,
    title: m.title,
    lessons: m.lessons.map<NavLesson>((l) => ({
      ...l,
      viewable: canViewLesson(viewer, course, l),
      done: completed.has(l.id),
    })),
  }));
  const moduleIndex = course.modules.findIndex((m) => m.lessons.some((l) => l.id === lesson.id));
  const prev = course.flatLessons[index - 1];
  const next = course.flatLessons[index + 1];
  const nextViewable = next && canViewLesson(viewer, course, next);
  const progress = course.lessonCount ? (completed.size / course.lessonCount) * 100 : 0;
  const isDone = completed.has(lesson.id);
  const embed = toEmbedUrl(body.videoUrl);
  const canTrack = Boolean(student && fullAccess);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="EduTech home" className="shrink-0 rounded-lg">
            <LogoMark className="size-8" />
          </Link>
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-fg-muted hover:bg-bg-subtle hover:text-fg"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Course overview</span>
            <span className="sr-only sm:hidden">Back to course overview</span>
          </Link>
          <p className="min-w-0 flex-1 truncate font-display font-bold text-fg">{course.title}</p>
          {canTrack && (
            <div className="hidden w-48 md:block">
              <ProgressBar value={progress} label="Course progress" showValue />
            </div>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-80 shrink-0 overflow-y-auto border-r border-line bg-bg-elevated/60 px-3 py-6 lg:block">
          <CurriculumNav courseSlug={course.slug} modules={modules} currentLessonId={lesson.id} />
        </aside>

        <main id="main-content" className="min-w-0 flex-1">
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
            <details className="group mb-8 rounded-2xl border border-line bg-bg-elevated lg:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold text-fg [&::-webkit-details-marker]:hidden">
                <ListVideo className="size-5 text-brand-600 dark:text-brand-300" aria-hidden />
                Course content
                <ChevronDown className="ml-auto size-5 text-fg-subtle transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="border-t border-line px-2 py-4">
                <CurriculumNav courseSlug={course.slug} modules={modules} currentLessonId={lesson.id} />
              </div>
            </details>

            {!fullAccess && (
              <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center dark:border-brand-800 dark:bg-brand-950/50">
                <Eye className="size-6 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden />
                <div className="flex-1 text-sm">
                  <p className="font-semibold text-fg">You&apos;re watching a free preview</p>
                  <p className="text-fg-muted">Unlock the full course to continue and track your progress.</p>
                </div>
                <ButtonLink href={`/courses/${course.slug}`} size="sm">
                  Unlock course
                </ButtonLink>
              </div>
            )}

            <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
              Module {moduleIndex + 1} · Lesson {index + 1} of {course.lessonCount}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">{lesson.title}</h1>
            <p className="mt-3 flex items-center gap-4 text-sm text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden /> {lesson.durationMinutes} min
              </span>
              {isDone && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" aria-hidden /> Completed
                </span>
              )}
            </p>

            {embed && (
              <div className="mt-8 aspect-video overflow-hidden rounded-3xl border border-line bg-ink-950 shadow-lift">
                <iframe
                  src={embed}
                  title={`Video: ${lesson.title}`}
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  loading="lazy"
                  allowFullScreen
                />
              </div>
            )}

            <article className="mt-8">
              <Markdown>{body.content}</Markdown>
            </article>

            <div className="mt-12 rounded-3xl border border-line bg-bg-elevated p-5 shadow-soft sm:p-6">
              {canTrack ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-fg-muted">
                    {isDone ? "Nice work — this lesson is complete." : "Finished this lesson? Mark it complete to track your progress."}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {isDone ? (
                      <form action={setLessonCompleteAction}>
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <input type="hidden" name="complete" value="0" />
                        <SubmitButton variant="ghost" size="sm">
                          <RotateCcw className="size-4" aria-hidden /> Mark as not complete
                        </SubmitButton>
                      </form>
                    ) : (
                      <form action={setLessonCompleteAction}>
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <input type="hidden" name="complete" value="1" />
                        <input type="hidden" name="nextSlug" value={next?.slug ?? ""} />
                        <SubmitButton pendingLabel="Saving…">
                          <CheckCircle2 className="size-4" aria-hidden />
                          {next ? "Complete & continue" : "Complete course"}
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-fg-muted">Progress tracking is available once you have access to this course.</p>
              )}
            </div>

            <nav aria-label="Lesson navigation" className="mt-8 grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={`/courses/${course.slug}/learn/${prev.slug}`}
                  className="group rounded-2xl border border-line p-4 transition-colors hover:border-brand-300 hover:bg-bg-elevated dark:hover:border-brand-700"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">
                    <ArrowLeft className="size-3.5" aria-hidden /> Previous
                  </span>
                  <span className="mt-1 block font-semibold text-fg">{prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next && nextViewable ? (
                <Link
                  href={`/courses/${course.slug}/learn/${next.slug}`}
                  className="group rounded-2xl border border-line p-4 text-right transition-colors hover:border-brand-300 hover:bg-bg-elevated dark:hover:border-brand-700"
                >
                  <span className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">
                    Next <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                  <span className="mt-1 block font-semibold text-fg">{next.title}</span>
                </Link>
              ) : next ? (
                <Link
                  href={`/courses/${course.slug}`}
                  className="rounded-2xl border border-dashed border-line-strong p-4 text-right text-sm text-fg-muted hover:bg-bg-elevated"
                >
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em]">Next lesson is locked</span>
                  <span className="mt-1 block font-semibold text-fg">Unlock the full course</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="rounded-2xl border border-line p-4 text-right hover:bg-bg-elevated"
                >
                  <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">End of course</span>
                  <span className="mt-1 block font-semibold text-fg">Back to my dashboard</span>
                </Link>
              )}
            </nav>
          </div>
        </main>
      </div>
    </div>
  );
}
