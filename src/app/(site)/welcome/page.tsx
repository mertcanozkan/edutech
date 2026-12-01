import type { Metadata } from "next";
import { ArrowRight, Gift, PartyPopper } from "lucide-react";
import { requireStudent } from "@/lib/auth/dal";
import { getFreeCourses } from "@/server/catalogue";
import { getStudentProfile } from "@/server/student";
import { StudentIdCard } from "@/components/student/student-id-card";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { ButtonLink } from "@/components/ui/button";
import { getFreeCourseCooldownDays } from "@/lib/constants";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

export default async function WelcomePage() {
  const user = await requireStudent();
  const [profile, freeCourses] = await Promise.all([getStudentProfile(user.student.id), getFreeCourses(6)]);
  if (!profile) return null;

  return (
    <>
      <section className="bg-midnight relative overflow-hidden text-white">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold ring-1 ring-white/15">
              <PartyPopper className="size-4 text-gold-300" aria-hidden /> Registration complete
            </p>
            <h1 className="mt-5 text-4xl font-extrabold sm:text-5xl">
              Welcome to EduTech, <span className="text-gradient">{profile.firstName}</span>
            </h1>
            <p className="mt-5 text-lg text-ink-200" role="status">
              Your student number is{" "}
              <strong className="font-mono text-2xl tracking-widest text-white" data-testid="welcome-student-number">
                {profile.studentNumber}
              </strong>
              . Keep it handy — you&apos;ll need it if you contact us.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#choose-free-course" size="lg">
                Choose your free course <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/dashboard" variant="outline-light" size="lg">
                Go to my dashboard
              </ButtonLink>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <StudentIdCard
              className="animate-float"
              firstName={profile.firstName}
              lastName={profile.lastName}
              studentNumber={profile.studentNumber}
              membership={profile.membership}
              memberSince={profile.createdAt}
            />
          </div>
        </div>
      </section>

      <section id="choose-free-course" className="container-page scroll-mt-24 py-16" aria-labelledby="free-heading">
        <div className="mb-8 flex flex-col gap-2">
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
            <Gift className="size-4" aria-hidden /> Your free course
          </p>
          <h2 id="free-heading" className="text-3xl font-extrabold text-fg">
            Pick one course to start learning for free
          </h2>
          <p className="max-w-2xl text-fg-muted">
            As a free member you can choose one of these courses. You can switch to a different free course once every{" "}
            {getFreeCourseCooldownDays()} days, or ask about Premium to unlock everything.
          </p>
        </div>
        <CourseGrid>
          {freeCourses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </CourseGrid>
      </section>
    </>
  );
}
