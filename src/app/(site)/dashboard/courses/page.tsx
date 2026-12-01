import type { Metadata } from "next";
import { BookOpen, Lock } from "lucide-react";
import { requireStudent } from "@/lib/auth/dal";
import { canAccessCourse } from "@/lib/access";
import { getEnrolledCourses } from "@/server/student";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { PageHero } from "@/components/layout/page-hero";
import { EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "My courses", robots: { index: false } };

export default async function MyCoursesPage() {
  const user = await requireStudent();
  const enrolled = await getEnrolledCourses(user.student.id);
  const active = enrolled.filter((c) => canAccessCourse(user, c));
  const inactive = enrolled.filter((c) => !canAccessCourse(user, c));

  return (
    <>
      <PageHero eyebrow="Dashboard" title="My courses" description="Everything you've started, with your progress." />
      <div className="container-page space-y-14 py-12">
        <section aria-labelledby="active-heading">
          <h2 id="active-heading" className="mb-6 text-2xl font-extrabold text-fg">
            In progress
          </h2>
          {active.length ? (
            <CourseGrid>
              {active.map((c) => (
                <CourseCard key={c.id} course={c} progress={c.progress} />
              ))}
            </CourseGrid>
          ) : (
            <EmptyState
              icon={<BookOpen className="size-6" aria-hidden />}
              title="Nothing here yet"
              action={<ButtonLink href="/courses">Browse courses</ButtonLink>}
            />
          )}
        </section>

        {inactive.length > 0 && (
          <section aria-labelledby="inactive-heading">
            <h2 id="inactive-heading" className="mb-2 text-2xl font-extrabold text-fg">
              Previous courses
            </h2>
            <p className="mb-6 text-fg-muted">
              You no longer have access to these courses. Your progress is saved if you regain access.
            </p>
            <CourseGrid>
              {inactive.map((c) => (
                <CourseCard
                  key={c.id}
                  course={c}
                  progress={c.progress}
                  status={
                    <Badge tone="neutral">
                      <Lock className="size-3.5" aria-hidden /> Access ended
                    </Badge>
                  }
                />
              ))}
            </CourseGrid>
          </section>
        )}
      </div>
    </>
  );
}
