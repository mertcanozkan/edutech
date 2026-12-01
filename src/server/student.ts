import "server-only";
import { prisma } from "@/lib/prisma";
import { courseCardSelect, toCourseCard, type CourseCardData } from "./catalogue";

export interface EnrolledCourse extends CourseCardData {
  completedLessons: number;
  progress: number;
  lastAccessedAt: Date;
  nextLessonSlug: string | null;
}

/** Enrolments with progress, most recently accessed first. */
export async function getEnrolledCourses(studentId: string): Promise<EnrolledCourse[]> {
  const enrolments = await prisma.enrolment.findMany({
    where: { studentId },
    orderBy: { lastAccessedAt: "desc" },
    select: {
      lastAccessedAt: true,
      course: {
        select: {
          ...courseCardSelect,
          modules: {
            orderBy: { sortOrder: "asc" },
            select: {
              lessons: {
                orderBy: { sortOrder: "asc" },
                select: { id: true, slug: true, durationMinutes: true },
              },
            },
          },
        },
      },
    },
  });
  if (enrolments.length === 0) return [];

  const lessonIds = enrolments.flatMap((e) => e.course.modules.flatMap((m) => m.lessons.map((l) => l.id)));
  const completed = new Set(
    (
      await prisma.lessonProgress.findMany({
        where: { studentId, lessonId: { in: lessonIds } },
        select: { lessonId: true },
      })
    ).map((p) => p.lessonId),
  );

  return enrolments.map(({ course, lastAccessedAt }) => {
    const lessons = course.modules.flatMap((m) => m.lessons);
    const done = lessons.filter((l) => completed.has(l.id)).length;
    const next = lessons.find((l) => !completed.has(l.id)) ?? lessons[0] ?? null;
    return {
      ...toCourseCard(course),
      completedLessons: done,
      progress: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
      lastAccessedAt,
      nextLessonSlug: next?.slug ?? null,
    };
  });
}

export async function getCompletedLessonIds(studentId: string, lessonIds: string[]): Promise<Set<string>> {
  if (lessonIds.length === 0) return new Set();
  const rows = await prisma.lessonProgress.findMany({
    where: { studentId, lessonId: { in: lessonIds } },
    select: { lessonId: true },
  });
  return new Set(rows.map((r) => r.lessonId));
}

export async function getStudentProfile(studentId: string) {
  return prisma.student.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      studentNumber: true,
      title: true,
      firstName: true,
      lastName: true,
      dateOfBirth: true,
      phone: true,
      addressLine1: true,
      addressLine2: true,
      city: true,
      county: true,
      postcode: true,
      country: true,
      marketingOptIn: true,
      membership: true,
      premiumGrantedAt: true,
      premiumExpiresAt: true,
      createdAt: true,
      freeCourseSelectedAt: true,
      freeCourse: { select: { id: true, slug: true, title: true } },
      user: { select: { email: true } },
    },
  });
}

export async function getLatestPremiumRequest(studentId: string) {
  return prisma.premiumRequest.findFirst({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    select: { id: true, status: true, createdAt: true, handledAt: true, message: true, adminNote: true },
  });
}

export async function getFreeCourseSummary(freeCourseId: string | null) {
  if (!freeCourseId) return null;
  const course = await prisma.course.findUnique({ where: { id: freeCourseId }, select: courseCardSelect });
  return course ? toCourseCard(course) : null;
}

export async function getRecommendedCourses(studentId: string, limit = 3) {
  const courses = await prisma.course.findMany({
    where: { isPublished: true, enrolments: { none: { studentId } } },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: courseCardSelect,
  });
  return courses.map(toCourseCard);
}
