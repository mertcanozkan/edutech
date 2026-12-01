import { prisma } from "@/lib/prisma";
import { evaluateFreeCourseChange, type FreeCourseDecision } from "@/lib/free-course";

export class ConcurrentChangeError extends Error {
  constructor() {
    super("Your free course was changed in another window. Please try again.");
  }
}

/**
 * Applies a free-course pick/switch atomically:
 * - re-evaluates the rules inside the transaction (never trust the client);
 * - uses a conditional update so two simultaneous requests can't both win;
 * - closes the previous selection, records the new one and enrols the student.
 */
export async function applyFreeCourseSelection(
  studentId: string,
  courseId: string,
  cooldownDays: number,
  now: Date = new Date(),
): Promise<FreeCourseDecision> {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findUniqueOrThrow({
      where: { id: studentId },
      select: {
        membership: true,
        premiumExpiresAt: true,
        freeCourseId: true,
        freeCourseSelectedAt: true,
      },
    });
    const course = await tx.course.findUnique({
      where: { id: courseId },
      select: { id: true, isFree: true, isPublished: true },
    });
    if (!course) return { ok: false, reason: "unpublished" } as const;

    const decision = evaluateFreeCourseChange(student, course, cooldownDays, now);
    if (!decision.ok) return decision;

    const updated = await tx.student.updateMany({
      where: {
        id: studentId,
        freeCourseId: student.freeCourseId,
        freeCourseSelectedAt: student.freeCourseSelectedAt,
      },
      data: { freeCourseId: courseId, freeCourseSelectedAt: now },
    });
    if (updated.count !== 1) throw new ConcurrentChangeError();

    await tx.freeCourseSelection.updateMany({
      where: { studentId, endedAt: null },
      data: { endedAt: now },
    });
    await tx.freeCourseSelection.create({ data: { studentId, courseId, selectedAt: now } });
    await tx.enrolment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      create: { studentId, courseId, enrolledAt: now, lastAccessedAt: now },
      update: { lastAccessedAt: now },
    });

    return decision;
  });
}
