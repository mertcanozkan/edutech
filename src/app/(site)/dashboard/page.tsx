import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Crown, Gift, PlayCircle, Sparkles } from "lucide-react";
import { requireStudent } from "@/lib/auth/dal";
import { canAccessCourse, hasActivePremium } from "@/lib/access";
import { canSwitchFreeCourseNow, nextFreeCourseSwitchAt } from "@/lib/free-course";
import { getFreeCourseCooldownDays } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import {
  getEnrolledCourses,
  getFreeCourseSummary,
  getLatestPremiumRequest,
  getRecommendedCourses,
  getStudentProfile,
} from "@/server/student";
import { StudentIdCard } from "@/components/student/student-id-card";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { CourseCover } from "@/components/courses/course-cover";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { MembershipBadge } from "@/components/ui/badge";
import { EmptyState, ProgressBar, StatCard } from "@/components/ui/misc";

export const metadata: Metadata = { title: "My dashboard", robots: { index: false } };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireStudent();
  const { passwordReset } = await searchParams;
  const s = user.student;
  const [profile, enrolled, freeCourse, request, recommended] = await Promise.all([
    getStudentProfile(s.id),
    getEnrolledCourses(s.id),
    getFreeCourseSummary(s.freeCourseId),
    getLatestPremiumRequest(s.id),
    getRecommendedCourses(s.id, 3),
  ]);
  if (!profile) return null;

  const premium = hasActivePremium(s);
  const cooldownDays = getFreeCourseCooldownDays();
  const accessible = enrolled.filter((c) => canAccessCourse(user, c));
  const current = accessible[0];
  const lessonsDone = enrolled.reduce((sum, c) => sum + c.completedLessons, 0);
  const nextSwitch = nextFreeCourseSwitchAt(s, cooldownDays);
  const canSwitch = canSwitchFreeCourseNow(s, cooldownDays);

  return (
    <>
      <section className="bg-midnight relative overflow-hidden text-white">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1fr_auto] lg:py-16">
          <div>
            <MembershipBadge tier={premium ? "PREMIUM" : "FREE"} />
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Welcome back, <span className="text-gradient">{profile.firstName}</span>
            </h1>
            <p className="mt-3 text-lg text-ink-200">
              {current ? "Pick up where you left off." : "Ready to start learning? Choose a course below."}
            </p>
            {current && (
              <ButtonLink
                href={`/courses/${current.slug}/learn/${current.nextLessonSlug ?? ""}`}
                size="lg"
                className="mt-6"
              >
                <PlayCircle className="size-5" aria-hidden /> Continue {current.title}
              </ButtonLink>
            )}
          </div>
          <StudentIdCard
            firstName={profile.firstName}
            lastName={profile.lastName}
            studentNumber={profile.studentNumber}
            membership={premium ? "PREMIUM" : "FREE"}
            memberSince={profile.createdAt}
          />
        </div>
      </section>

      <div className="container-page space-y-14 py-12">
        {passwordReset && (
          <Alert tone="success" live>
            Your password has been reset and you&apos;re now signed in.
          </Alert>
        )}

        <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Courses in progress" value={accessible.length} icon={<BookOpen className="size-5" aria-hidden />} />
          <StatCard label="Lessons completed" value={lessonsDone} icon={<CheckCircle2 className="size-5" aria-hidden />} />
          <StatCard
            label="Membership"
            value={premium ? "Premium" : "Free"}
            icon={premium ? <Crown className="size-5" aria-hidden /> : <Gift className="size-5" aria-hidden />}
            hint={
              premium
                ? profile.premiumExpiresAt
                  ? `Renews or expires ${formatDate(profile.premiumExpiresAt)}`
                  : "No expiry date"
                : "1 free course"
            }
          />
        </section>

        {/* Free course / Premium panel */}
        {!premium ? (
          <section aria-labelledby="free-course-heading" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="card-surface p-6">
              <h2 id="free-course-heading" className="flex items-center gap-2 text-xl font-extrabold text-fg">
                <Gift className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden /> Your free course
              </h2>
              {freeCourse ? (
                <div className="mt-5 flex flex-col gap-5 sm:flex-row">
                  <div className="aspect-video w-full overflow-hidden rounded-2xl sm:w-48">
                    <CourseCover title={freeCourse.title} categorySlug={freeCourse.category.slug} icon={freeCourse.category.icon} coverImageUrl={freeCourse.coverImageUrl} />
                  </div>
                  <div className="flex-1">
                    <Link href={`/courses/${freeCourse.slug}`} className="font-display text-lg font-bold text-fg hover:underline">
                      {freeCourse.title}
                    </Link>
                    <p className="mt-1 text-sm text-fg-muted">{freeCourse.subtitle}</p>
                    {(() => {
                      const e = enrolled.find((c) => c.id === freeCourse.id);
                      return e ? <ProgressBar className="mt-4" value={e.progress} label="Progress" showValue /> : null;
                    })()}
                    <p className="mt-4 flex items-center gap-2 text-sm text-fg-muted">
                      <CalendarClock className="size-4" aria-hidden />
                      {canSwitch
                        ? "You can switch to a different free course now."
                        : `You can switch free course on ${formatDate(nextSwitch)}.`}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-fg-muted">
                    You haven&apos;t chosen your free course yet. Pick any course from the free collection to unlock it in
                    full.
                  </p>
                  <ButtonLink href="/courses?access=free" className="mt-5">
                    Choose my free course <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              )}
            </div>
            <div className="bg-midnight relative overflow-hidden rounded-2xl p-6 text-white">
              <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-gold-400/30 blur-3xl" aria-hidden />
              <h2 className="relative flex items-center gap-2 text-xl font-extrabold">
                <Crown className="size-5 text-gold-300" aria-hidden /> Go Premium
              </h2>
              <p className="relative mt-2 text-sm text-ink-200">
                Unlock all courses across every category — no switching, no limits.
              </p>
              {request?.status === "PENDING" ? (
                <p className="relative mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-gold-300" aria-hidden /> Request sent {formatDate(request.createdAt)}
                </p>
              ) : (
                <ButtonLink href="/account#premium" variant="premium" className="relative mt-5">
                  Request Premium
                </ButtonLink>
              )}
            </div>
          </section>
        ) : null}

        {/* My courses */}
        <section aria-labelledby="my-courses-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="my-courses-heading" className="text-2xl font-extrabold text-fg">
              My courses
            </h2>
            {enrolled.length > 3 && (
              <Link href="/dashboard/courses" className="text-sm font-semibold text-link hover:underline">
                View all
              </Link>
            )}
          </div>
          {accessible.length ? (
            <CourseGrid>
              {accessible.slice(0, 3).map((c) => (
                <CourseCard key={c.id} course={c} progress={c.progress} />
              ))}
            </CourseGrid>
          ) : (
            <EmptyState
              icon={<BookOpen className="size-6" aria-hidden />}
              title="No courses yet"
              action={
                <ButtonLink href={premium ? "/courses" : "/courses?access=free"}>
                  {premium ? "Browse courses" : "Choose your free course"}
                </ButtonLink>
              }
            >
              {premium ? "As a Premium member you can start any course." : "Start by choosing your free course."}
            </EmptyState>
          )}
        </section>

        {recommended.length > 0 && (
          <section aria-labelledby="recommended-heading">
            <h2 id="recommended-heading" className="mb-6 text-2xl font-extrabold text-fg">
              Recommended for you
            </h2>
            <CourseGrid>
              {recommended.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </CourseGrid>
          </section>
        )}
      </div>
    </>
  );
}
