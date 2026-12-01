"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/dal";
import { canAccessCourse, hasActivePremium } from "@/lib/access";
import { getFreeCourseCooldownDays } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { FreeCourseDecision } from "@/lib/free-course";
import { formDataToObject, zodFieldErrors, type ActionState } from "@/lib/validation/common";
import { premiumRequestSchema } from "@/lib/validation/catalogue";
import { applyFreeCourseSelection, ConcurrentChangeError } from "@/server/free-course";

function freeCourseMessage(d: Extract<FreeCourseDecision, { ok: false }>): string {
  switch (d.reason) {
    case "cooldown":
      return `You can switch your free course again on ${formatDate(d.nextAllowedAt)}.`;
    case "not-free":
      return "This is a Premium course, so it can't be chosen as your free course.";
    case "unpublished":
      return "This course isn't available.";
    case "same-course":
      return "This is already your free course.";
    case "premium-active":
      return "You're a Premium member — you already have access to every course.";
  }
}

export async function selectFreeCourseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.student) return { ok: false, message: "Only student accounts can choose a free course." };

  const courseId = String(formData.get("courseId") ?? "");
  let decision: FreeCourseDecision;
  try {
    decision = await applyFreeCourseSelection(user.student.id, courseId, getFreeCourseCooldownDays());
  } catch (error) {
    if (error instanceof ConcurrentChangeError) return { ok: false, message: error.message };
    throw error;
  }
  if (!decision.ok) return { ok: false, message: freeCourseMessage(decision) };

  const course = await prisma.course.findUniqueOrThrow({
    where: { id: courseId },
    select: {
      slug: true,
      modules: {
        orderBy: { sortOrder: "asc" },
        take: 1,
        select: { lessons: { orderBy: { sortOrder: "asc" }, take: 1, select: { slug: true } } },
      },
    },
  });
  revalidatePath("/", "layout");
  const first = course.modules[0]?.lessons[0]?.slug;
  redirect(first ? `/courses/${course.slug}/learn/${first}` : `/courses/${course.slug}`);
}

/** Marks a lesson complete/incomplete; optionally continues to the next lesson. */
export async function setLessonCompleteAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.student) return;

  const lessonId = String(formData.get("lessonId") ?? "");
  const complete = formData.get("complete") === "1";
  const nextSlug = String(formData.get("nextSlug") ?? "");

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      slug: true,
      module: { select: { course: { select: { id: true, slug: true, isFree: true, isPublished: true } } } },
    },
  });
  if (!lesson) return;
  const course = lesson.module.course;
  if (!canAccessCourse(user, course)) return;

  const studentId = user.student.id;
  if (complete) {
    await prisma.lessonProgress.upsert({
      where: { studentId_lessonId: { studentId, lessonId } },
      create: { studentId, lessonId },
      update: {},
    });
  } else {
    await prisma.lessonProgress.deleteMany({ where: { studentId, lessonId } });
  }
  await prisma.enrolment.upsert({
    where: { studentId_courseId: { studentId, courseId: course.id } },
    create: { studentId, courseId: course.id },
    update: { lastAccessedAt: new Date() },
  });

  revalidatePath(`/courses/${course.slug}/learn`, "layout");
  revalidatePath("/dashboard", "layout");
  if (complete && nextSlug) redirect(`/courses/${course.slug}/learn/${nextSlug}`);
}

export async function requestPremiumAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.student) return { ok: false, message: "Only student accounts can request Premium." };
  if (hasActivePremium(user.student)) return { ok: false, message: "You already have Premium membership." };

  const parsed = premiumRequestSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: zodFieldErrors(parsed.error) };

  const pending = await prisma.premiumRequest.findFirst({
    where: { studentId: user.student.id, status: "PENDING" },
    select: { id: true },
  });
  if (pending) {
    return { ok: false, message: "You already have a pending request. We'll be in touch soon." };
  }

  await prisma.premiumRequest.create({
    data: { studentId: user.student.id, message: parsed.data.message ?? null },
  });
  revalidatePath("/account");
  revalidatePath("/dashboard");
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: "Thanks! Your Premium request has been sent. Our team will contact you to arrange your upgrade.",
  };
}
