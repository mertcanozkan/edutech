import "server-only";
import type { MembershipTier, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";

export async function getAdminStats() {
  const now = new Date();
  const [students, premium, pendingRequests, publishedCourses, draftCourses, enrolments, completions] = await Promise.all([
    prisma.student.count(),
    prisma.student.count({
      where: { membership: "PREMIUM", OR: [{ premiumExpiresAt: null }, { premiumExpiresAt: { gt: now } }] },
    }),
    prisma.premiumRequest.count({ where: { status: "PENDING" } }),
    prisma.course.count({ where: { isPublished: true } }),
    prisma.course.count({ where: { isPublished: false } }),
    prisma.enrolment.count(),
    prisma.lessonProgress.count(),
  ]);
  return { students, premium, free: students - premium, pendingRequests, publishedCourses, draftCourses, enrolments, completions };
}

export async function getPendingRequestCount() {
  return prisma.premiumRequest.count({ where: { status: "PENDING" } });
}

const studentRowSelect = {
  id: true,
  studentNumber: true,
  firstName: true,
  lastName: true,
  membership: true,
  premiumExpiresAt: true,
  createdAt: true,
  user: { select: { email: true } },
  freeCourse: { select: { title: true, slug: true } },
} satisfies Prisma.StudentSelect;

export async function getRecentStudents(limit = 6) {
  return prisma.student.findMany({ orderBy: { createdAt: "desc" }, take: limit, select: studentRowSelect });
}

export async function listStudents(params: { q?: string; tier?: string; page?: number }) {
  const page = Math.max(1, params.page ?? 1);
  const where: Prisma.StudentWhereInput = {};
  const q = params.q?.trim();
  if (q) {
    const asNumber = /^\d{6}$/.test(q) ? Number(q) : null;
    where.OR = [
      ...(asNumber ? [{ studentNumber: asNumber }] : []),
      { firstName: { contains: q, mode: "insensitive" } },
      { lastName: { contains: q, mode: "insensitive" } },
      { user: { email: { contains: q, mode: "insensitive" } } },
      { postcode: { contains: q, mode: "insensitive" } },
    ];
  }
  if (params.tier === "FREE" || params.tier === "PREMIUM") where.membership = params.tier as MembershipTier;

  const [total, items] = await Promise.all([
    prisma.student.count({ where }),
    prisma.student.findMany({
      where,
      orderBy: { studentNumber: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: studentRowSelect,
    }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export async function getStudentForAdmin(id: string) {
  return prisma.student.findUnique({
    where: { id },
    include: {
      user: { select: { email: true, createdAt: true } },
      freeCourse: { select: { id: true, title: true, slug: true } },
      enrolments: {
        orderBy: { lastAccessedAt: "desc" },
        select: {
          id: true,
          enrolledAt: true,
          lastAccessedAt: true,
          course: { select: { id: true, title: true, slug: true, isFree: true } },
        },
      },
      membershipChanges: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { changedBy: { select: { email: true } } },
      },
      premiumRequests: { orderBy: { createdAt: "desc" }, take: 10 },
      freeCourseSelections: {
        orderBy: { selectedAt: "desc" },
        take: 10,
        include: { course: { select: { title: true } } },
      },
      _count: { select: { lessonProgress: true } },
    },
  });
}

export async function listPremiumRequests(status?: "PENDING" | "APPROVED" | "DECLINED") {
  return prisma.premiumRequest.findMany({
    where: status ? { status } : {},
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      student: {
        select: {
          id: true,
          studentNumber: true,
          firstName: true,
          lastName: true,
          membership: true,
          phone: true,
          user: { select: { email: true } },
        },
      },
      handledBy: { select: { email: true } },
    },
  });
}

export async function listCategoriesForAdmin() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { courses: true } } },
  });
}

export async function getCategoryForAdmin(id: string) {
  return prisma.category.findUnique({ where: { id }, include: { _count: { select: { courses: true } } } });
}

export async function listCoursesForAdmin(params: { q?: string; category?: string }) {
  const where: Prisma.CourseWhereInput = {};
  if (params.q?.trim()) where.title = { contains: params.q.trim(), mode: "insensitive" };
  if (params.category) where.categoryId = params.category;
  return prisma.course.findMany({
    where,
    orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      level: true,
      isFree: true,
      isPublished: true,
      isFeatured: true,
      updatedAt: true,
      category: { select: { name: true } },
      _count: { select: { enrolments: true, modules: true } },
    },
  });
}

export async function getCourseForAdmin(id: string) {
  return prisma.course.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      modules: {
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            orderBy: { sortOrder: "asc" },
            select: { id: true, slug: true, title: true, durationMinutes: true, isPreview: true, videoUrl: true },
          },
        },
      },
      _count: { select: { enrolments: true } },
    },
  });
}

export async function getLessonForAdmin(id: string) {
  return prisma.lesson.findUnique({
    where: { id },
    include: { module: { select: { id: true, title: true, courseId: true } } },
  });
}

export async function getCategoryOptions() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
}
