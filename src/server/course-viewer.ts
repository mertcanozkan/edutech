import "server-only";
import { prisma } from "@/lib/prisma";
import { getCourseAccess, hasActivePremium } from "@/lib/access";
import { nextFreeCourseSwitchAt, canSwitchFreeCourseNow } from "@/lib/free-course";
import { getFreeCourseCooldownDays } from "@/lib/constants";
import type { Viewer } from "@/lib/auth/dal";
import type { CtaState } from "@/components/courses/course-access-panel";
import type { CourseDetail } from "./catalogue";
import { getCompletedLessonIds } from "./student";

/** Works out what the viewer can do on a course page. */
export async function resolveCourseCta(
  viewer: Viewer | null,
  course: CourseDetail,
): Promise<{ cta: CtaState; completed: Set<string> }> {
  const empty = new Set<string>();
  if (!viewer) return { cta: { kind: "anonymous" }, completed: empty };
  if (viewer.role === "ADMIN") return { cta: { kind: "admin" }, completed: empty };

  const student = viewer.student;
  if (!student) return { cta: { kind: "anonymous" }, completed: empty };

  const access = getCourseAccess(viewer, course);
  const completed = await getCompletedLessonIds(
    student.id,
    course.flatLessons.map((l) => l.id),
  );

  if (access.allowed) {
    const next = course.flatLessons.find((l) => !completed.has(l.id)) ?? course.firstLesson;
    return {
      cta: {
        kind: "learn",
        progress: course.lessonCount ? (completed.size / course.lessonCount) * 100 : 0,
        started: completed.size > 0,
        nextLessonSlug: next?.slug ?? null,
        via: hasActivePremium(student) ? "premium" : "free-course",
      },
      completed,
    };
  }

  if (access.reason === "premium-required") {
    const pending = await prisma.premiumRequest.count({ where: { studentId: student.id, status: "PENDING" } });
    return { cta: { kind: "premium-required", pendingRequest: pending > 0 }, completed };
  }
  if (access.reason === "free-course-not-selected") return { cta: { kind: "choose-free" }, completed };

  // other-free-course-selected
  const current = student.freeCourseId
    ? await prisma.course.findUnique({ where: { id: student.freeCourseId }, select: { title: true, slug: true } })
    : null;
  if (!current) return { cta: { kind: "choose-free" }, completed };

  const cooldown = getFreeCourseCooldownDays();
  if (canSwitchFreeCourseNow(student, cooldown)) {
    return { cta: { kind: "switch-free", current }, completed };
  }
  return {
    cta: { kind: "switch-locked", current, nextAt: nextFreeCourseSwitchAt(student, cooldown)! },
    completed,
  };
}
