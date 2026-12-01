import Link from "next/link";
import { BarChart3, CalendarClock, Clock, Crown, Eye, Layers, Lock, PlayCircle, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { AccessBadge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { ProgressBar } from "@/components/ui/misc";
import { LEVEL_LABELS } from "@/lib/constants";
import { formatDate, formatDuration } from "@/lib/utils";
import { FreeCourseButton } from "./free-course-button";
import { CourseCover } from "./course-cover";
import type { CourseDetail } from "@/server/catalogue";

export type CtaState =
  | { kind: "anonymous" }
  | { kind: "admin" }
  | { kind: "learn"; progress: number; started: boolean; nextLessonSlug: string | null; via: "premium" | "free-course" }
  | { kind: "choose-free" }
  | { kind: "switch-free"; current: { title: string; slug: string } }
  | { kind: "switch-locked"; current: { title: string; slug: string }; nextAt: Date }
  | { kind: "premium-required"; pendingRequest: boolean };

export function CourseAccessPanel({
  course,
  cta,
  cooldownDays,
}: {
  course: CourseDetail;
  cta: CtaState;
  cooldownDays: number;
}) {
  const first = course.firstLesson;
  const preview = course.flatLessons.find((l) => l.isPreview);
  const learnHref = (slug?: string | null) => `/courses/${course.slug}/learn/${slug ?? first?.slug ?? ""}`;

  return (
    <aside aria-label="Course access" className="card-surface overflow-hidden lg:sticky lg:top-24">
      <div className="relative aspect-video">
        <CourseCover
          title={course.title}
          categorySlug={course.category.slug}
          icon={course.category.icon}
          coverImageUrl={course.coverImageUrl}
          size="lg"
        />
        <AccessBadge isFree={course.isFree} className="absolute left-4 top-4" />
      </div>
      <div className="space-y-5 p-6">
        {cta.kind === "learn" && (
          <>
            <ProgressBar value={cta.progress} label="Your progress" showValue />
            <ButtonLink href={learnHref(cta.nextLessonSlug)} size="lg" className="w-full">
              <PlayCircle className="size-5" aria-hidden />
              {cta.started ? "Continue learning" : "Start course"}
            </ButtonLink>
            <p className="text-center text-sm text-fg-muted">
              {cta.via === "premium" ? (
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="size-4 text-gold-600 dark:text-gold-300" aria-hidden /> Included with your Premium membership
                </span>
              ) : (
                "This is your free course"
              )}
            </p>
          </>
        )}

        {cta.kind === "admin" && (
          <>
            <ButtonLink href={learnHref(null)} size="lg" className="w-full">
              <ShieldCheck className="size-5" aria-hidden /> Open course (admin)
            </ButtonLink>
            <ButtonLink href={`/admin/courses/${course.id}`} variant="secondary" className="w-full">
              Edit in admin
            </ButtonLink>
          </>
        )}

        {cta.kind === "anonymous" && (
          <>
            <ButtonLink href={`/register`} size="lg" className="w-full">
              {course.isFree ? "Sign up free to start" : "Create your account"}
            </ButtonLink>
            <p className="text-center text-sm text-fg-muted">
              Already a member?{" "}
              <Link href={`/login?next=/courses/${course.slug}`} className="link font-semibold">
                Sign in
              </Link>
            </p>
            {course.isFree ? (
              <Alert tone="info">Free members can choose this course as their free course.</Alert>
            ) : (
              <Alert tone="info">This is a Premium course. Premium members get unlimited access to every course.</Alert>
            )}
          </>
        )}

        {cta.kind === "choose-free" && (
          <FreeCourseButton courseId={course.id} courseTitle={course.title} cooldownDays={cooldownDays} />
        )}

        {cta.kind === "switch-free" && (
          <>
            <FreeCourseButton
              courseId={course.id}
              courseTitle={course.title}
              cooldownDays={cooldownDays}
              currentCourseTitle={cta.current.title}
            />
            <p className="text-sm text-fg-muted">
              Your current free course is{" "}
              <Link href={`/courses/${cta.current.slug}`} className="link font-semibold">
                {cta.current.title}
              </Link>
              .
            </p>
          </>
        )}

        {cta.kind === "switch-locked" && (
          <>
            <div className="rounded-2xl border border-line bg-bg-subtle p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold text-fg">
                <CalendarClock className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
                Switch available on {formatDate(cta.nextAt)}
              </p>
              <p className="mt-1.5 text-fg-muted">
                You&apos;re currently studying{" "}
                <Link href={`/courses/${cta.current.slug}`} className="link font-semibold">
                  {cta.current.title}
                </Link>
                . Free members can switch course once every {cooldownDays} days.
              </p>
            </div>
            <ButtonLink href="/account#premium" variant="premium" className="w-full">
              <Crown className="size-4" aria-hidden /> Get Premium for instant access
            </ButtonLink>
          </>
        )}

        {cta.kind === "premium-required" && (
          <>
            <div className="flex items-start gap-3 rounded-2xl border border-gold-300 bg-gold-100/60 p-4 text-sm dark:border-gold-400/30 dark:bg-gold-400/10">
              <Lock className="mt-0.5 size-4 shrink-0 text-gold-700 dark:text-gold-300" aria-hidden />
              <p className="text-fg">
                <strong>Premium course.</strong> Upgrade to Premium to unlock this course and every other course in the
                catalogue.
              </p>
            </div>
            {cta.pendingRequest ? (
              <Alert tone="success">Your Premium request is with our team — we&apos;ll be in touch soon.</Alert>
            ) : (
              <ButtonLink href="/account#premium" variant="premium" size="lg" className="w-full">
                <Crown className="size-4" aria-hidden /> Request Premium
              </ButtonLink>
            )}
          </>
        )}

        {preview && cta.kind !== "learn" && cta.kind !== "admin" && (
          <ButtonLink href={learnHref(preview.slug)} variant="secondary" className="w-full">
            <Eye className="size-4" aria-hidden /> Watch free preview
          </ButtonLink>
        )}

        <ul className="grid grid-cols-2 gap-3 border-t border-line pt-5 text-sm">
          <li className="flex items-center gap-2 text-fg-muted">
            <BarChart3 className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
            {LEVEL_LABELS[course.level]}
          </li>
          <li className="flex items-center gap-2 text-fg-muted">
            <Clock className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
            {formatDuration(course.durationMinutes)}
          </li>
          <li className="flex items-center gap-2 text-fg-muted">
            <Layers className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
            {course.modules.length} modules
          </li>
          <li className="flex items-center gap-2 text-fg-muted">
            <PlayCircle className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
            {course.lessonCount} lessons
          </li>
        </ul>
      </div>
    </aside>
  );
}
