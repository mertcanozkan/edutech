import "server-only";
import { cache } from "react";
import { Prisma, type CourseLevel } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { COURSES_PAGE_SIZE } from "@/lib/constants";

/** Shape used by <CourseCard>. */
export const courseCardSelect = {
  id: true,
  slug: true,
  title: true,
  subtitle: true,
  level: true,
  isFree: true,
  isPublished: true,
  isFeatured: true,
  coverImageUrl: true,
  instructorName: true,
  category: { select: { name: true, slug: true, icon: true } },
  modules: { select: { lessons: { select: { durationMinutes: true } } } },
} satisfies Prisma.CourseSelect;

type RawCard = Prisma.CourseGetPayload<{ select: typeof courseCardSelect }>;

export interface CourseCardData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  level: CourseLevel;
  isFree: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  coverImageUrl: string | null;
  instructorName: string;
  category: { name: string; slug: string; icon: string };
  lessonCount: number;
  durationMinutes: number;
}

export function toCourseCard(c: RawCard): CourseCardData {
  const lessons = c.modules.flatMap((m) => m.lessons);
  const { modules: _modules, ...rest } = c;
  void _modules;
  return {
    ...rest,
    lessonCount: lessons.length,
    durationMinutes: lessons.reduce((sum, l) => sum + l.durationMinutes, 0),
  };
}

export const getCategoriesWithCounts = cache(async () => {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      icon: true,
      _count: { select: { courses: { where: { isPublished: true } } } },
    },
  });
  return categories.map(({ _count, ...c }) => ({ ...c, courseCount: _count.courses }));
});

export const getSiteStats = cache(async () => {
  const [courses, categories, students, lessons] = await Promise.all([
    prisma.course.count({ where: { isPublished: true } }),
    prisma.category.count(),
    prisma.student.count(),
    prisma.lesson.count(),
  ]);
  return { courses, categories, students, lessons };
});

export async function getFeaturedCourses(limit = 6) {
  const courses = await prisma.course.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: courseCardSelect,
  });
  return courses.map(toCourseCard);
}

export async function getFreeCourses(limit = 12) {
  const courses = await prisma.course.findMany({
    where: { isPublished: true, isFree: true },
    orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
    take: limit,
    select: courseCardSelect,
  });
  return courses.map(toCourseCard);
}

export interface CourseSearchParams {
  q?: string;
  category?: string;
  level?: string;
  access?: string;
  page?: number;
}

export async function searchCourses(params: CourseSearchParams) {
  const page = Math.max(1, params.page ?? 1);
  const where: Prisma.CourseWhereInput = { isPublished: true };

  const q = params.q?.trim();
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { subtitle: { contains: q, mode: "insensitive" } },
      { instructorName: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (params.category) where.category = { slug: params.category };
  if (params.level && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(params.level)) {
    where.level = params.level as CourseLevel;
  }
  if (params.access === "free") where.isFree = true;
  if (params.access === "premium") where.isFree = false;

  const [total, courses] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
      skip: (page - 1) * COURSES_PAGE_SIZE,
      take: COURSES_PAGE_SIZE,
      select: courseCardSelect,
    }),
  ]);

  return {
    items: courses.map(toCourseCard),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / COURSES_PAGE_SIZE)),
  };
}

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.category.findUnique({
    where: { slug },
    select: { id: true, slug: true, name: true, description: true, icon: true },
  });
});

/** Course + curriculum outline. Lesson bodies are NOT loaded here. */
export const getCourseBySlug = cache(async (slug: string) => {
  const course = await prisma.course.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      description: true,
      level: true,
      isFree: true,
      isPublished: true,
      isFeatured: true,
      coverImageUrl: true,
      instructorName: true,
      outcomes: true,
      updatedAt: true,
      category: { select: { name: true, slug: true, icon: true } },
      modules: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          lessons: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              slug: true,
              title: true,
              durationMinutes: true,
              isPreview: true,
            },
          },
        },
      },
    },
  });
  if (!course) return null;
  const lessons = course.modules.flatMap((m) => m.lessons);
  return {
    ...course,
    lessonCount: lessons.length,
    durationMinutes: lessons.reduce((s, l) => s + l.durationMinutes, 0),
    firstLesson: lessons[0] ?? null,
    flatLessons: lessons,
  };
});

export type CourseDetail = NonNullable<Awaited<ReturnType<typeof getCourseBySlug>>>;

/**
 * Lesson body (content + video). Only call AFTER an access check has passed.
 */
export async function getLessonBody(lessonId: string) {
  return prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, content: true, videoUrl: true, updatedAt: true },
  });
}

export async function getRelatedCourses(categorySlug: string, excludeId: string, limit = 3) {
  const courses = await prisma.course.findMany({
    where: { isPublished: true, category: { slug: categorySlug }, NOT: { id: excludeId } },
    take: limit,
    orderBy: { isFeatured: "desc" },
    select: courseCardSelect,
  });
  return courses.map(toCourseCard);
}

/** Lightweight data for the navigation mega-menu. */
export const getNavData = cache(async () => {
  const [categories, freeCourses] = await Promise.all([
    getCategoriesWithCounts(),
    prisma.course.findMany({
      where: { isPublished: true, isFree: true },
      orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
      take: 3,
      select: { slug: true, title: true, category: { select: { name: true } } },
    }),
  ]);
  return { categories, freeCourses };
});
