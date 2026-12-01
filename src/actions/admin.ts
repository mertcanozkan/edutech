"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/dal";
import { echoValues, formDataToObject, zodFieldErrors, type ActionState } from "@/lib/validation/common";
import {
  categorySchema,
  courseSchema,
  grantPremiumSchema,
  lessonSchema,
  moduleSchema,
} from "@/lib/validation/catalogue";
import { optionalTrimmed } from "@/lib/validation/common";

/** Every admin action re-checks the role on the server. */
async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

function isUniqueViolation(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "");
}

function revalidateCatalogue() {
  revalidatePath("/", "layout");
}

// ── Membership ───────────────────────────────────────────────

export async function grantPremiumAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const parsed = grantPremiumSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: zodFieldErrors(parsed.error) };
  const { studentId, expiresAt, note } = parsed.data;

  await prisma.$transaction(async (tx) => {
    const student = await tx.student.findUniqueOrThrow({ where: { id: studentId }, select: { membership: true } });
    await tx.student.update({
      where: { id: studentId },
      data: { membership: "PREMIUM", premiumGrantedAt: new Date(), premiumExpiresAt: expiresAt },
    });
    await tx.membershipChange.create({
      data: { studentId, from: student.membership, to: "PREMIUM", expiresAt, note: note ?? null, changedById: admin.id },
    });
    // Approve any pending request from this student.
    await tx.premiumRequest.updateMany({
      where: { studentId, status: "PENDING" },
      data: { status: "APPROVED", handledById: admin.id, handledAt: new Date(), adminNote: note ?? null },
    });
  });

  revalidatePath("/admin", "layout");
  revalidateCatalogue();
  const redirectTo = str(formData, "redirectTo");
  if (redirectTo.startsWith("/admin/")) redirect(redirectTo);
  return { ok: true, message: "Premium membership granted." };
}

export async function revokePremiumAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const studentId = str(formData, "studentId");
  const note = optionalTrimmed(500).safeParse(formData.get("note") ?? undefined);
  await prisma.$transaction(async (tx) => {
    const student = await tx.student.findUniqueOrThrow({ where: { id: studentId }, select: { membership: true } });
    await tx.student.update({
      where: { id: studentId },
      data: { membership: "FREE", premiumExpiresAt: null },
    });
    await tx.membershipChange.create({
      data: {
        studentId,
        from: student.membership,
        to: "FREE",
        note: note.success ? (note.data ?? null) : null,
        changedById: admin.id,
      },
    });
  });
  revalidatePath("/admin", "layout");
  revalidateCatalogue();
}

export async function resetFreeCourseCooldownAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const studentId = str(formData, "studentId");
  // A null selection date means "can switch now" while keeping the course.
  await prisma.student.update({ where: { id: studentId }, data: { freeCourseSelectedAt: null } });
  revalidatePath(`/admin/students/${studentId}`);
  revalidateCatalogue();
}

export async function clearFreeCourseAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const studentId = str(formData, "studentId");
  await prisma.$transaction([
    prisma.student.update({ where: { id: studentId }, data: { freeCourseId: null, freeCourseSelectedAt: null } }),
    prisma.freeCourseSelection.updateMany({ where: { studentId, endedAt: null }, data: { endedAt: new Date() } }),
  ]);
  revalidatePath(`/admin/students/${studentId}`);
  revalidateCatalogue();
}

export async function declineRequestAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const requestId = str(formData, "requestId");
  const note = optionalTrimmed(500).safeParse(formData.get("note") ?? undefined);
  await prisma.premiumRequest.update({
    where: { id: requestId },
    data: {
      status: "DECLINED",
      handledById: admin.id,
      handledAt: new Date(),
      adminNote: note.success ? (note.data ?? null) : null,
    },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/account");
}

// ── Categories ───────────────────────────────────────────────

export async function saveCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const raw = formDataToObject(formData);
  const id = str(formData, "id");
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: zodFieldErrors(parsed.error), values: echoValues(raw) };
  try {
    if (id) await prisma.category.update({ where: { id }, data: parsed.data });
    else await prisma.category.create({ data: parsed.data });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, errors: { slug: ["This slug is already in use"] }, values: echoValues(raw) };
    throw e;
  }
  revalidateCatalogue();
  if (id) return { ok: true, message: "Category saved." };
  redirect("/admin/categories?created=1");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = str(formData, "id");
  const count = await prisma.course.count({ where: { categoryId: id } });
  if (count > 0) redirect(`/admin/categories/${id}?error=has-courses`);
  await prisma.category.delete({ where: { id } });
  revalidateCatalogue();
  redirect("/admin/categories?deleted=1");
}

// ── Courses ──────────────────────────────────────────────────

export async function saveCourseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const raw = formDataToObject(formData, ["isFree", "isPublished", "isFeatured"]);
  const id = str(formData, "id");
  const parsed = courseSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", errors: zodFieldErrors(parsed.error), values: echoValues(raw) };
  }
  const data = { ...parsed.data, coverImageUrl: parsed.data.coverImageUrl ?? null };
  let courseId = id;
  try {
    if (id) {
      await prisma.course.update({ where: { id }, data });
    } else {
      courseId = (await prisma.course.create({ data, select: { id: true } })).id;
    }
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, errors: { slug: ["This slug is already in use"] }, values: echoValues(raw) };
    throw e;
  }
  revalidateCatalogue();
  if (id) return { ok: true, message: "Course saved." };
  redirect(`/admin/courses/${courseId}?created=1`);
}

export async function deleteCourseAction(formData: FormData): Promise<void> {
  await assertAdmin();
  await prisma.course.delete({ where: { id: str(formData, "id") } });
  revalidateCatalogue();
  redirect("/admin/courses?deleted=1");
}

// ── Modules ──────────────────────────────────────────────────

export async function addModuleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const courseId = str(formData, "courseId");
  const parsed = moduleSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: zodFieldErrors(parsed.error) };
  const max = await prisma.module.aggregate({ where: { courseId }, _max: { sortOrder: true } });
  await prisma.module.create({
    data: { courseId, title: parsed.data.title, sortOrder: (max._max.sortOrder ?? -1) + 1 },
  });
  revalidatePath(`/admin/courses/${courseId}`);
  revalidateCatalogue();
  return { ok: true, message: "Module added." };
}

export async function renameModuleAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const parsed = moduleSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return;
  const m = await prisma.module.update({
    where: { id: str(formData, "moduleId") },
    data: { title: parsed.data.title },
    select: { courseId: true },
  });
  revalidatePath(`/admin/courses/${m.courseId}`);
  revalidateCatalogue();
}

export async function deleteModuleAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const m = await prisma.module.delete({ where: { id: str(formData, "moduleId") }, select: { courseId: true } });
  revalidatePath(`/admin/courses/${m.courseId}`);
  revalidateCatalogue();
}

/** Swap an item with its neighbour and renumber siblings 0..n. */
async function reorder(
  ids: string[],
  id: string,
  direction: "up" | "down",
  update: (id: string, sortOrder: number) => Prisma.PrismaPromise<unknown>,
) {
  const index = ids.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ids.length) return;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  await prisma.$transaction(next.map((itemId, i) => update(itemId, i)));
}

export async function moveModuleAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const moduleId = str(formData, "moduleId");
  const direction = str(formData, "direction") === "up" ? "up" : "down";
  const m = await prisma.module.findUniqueOrThrow({ where: { id: moduleId }, select: { courseId: true } });
  const siblings = await prisma.module.findMany({
    where: { courseId: m.courseId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  await reorder(
    siblings.map((s) => s.id),
    moduleId,
    direction,
    (id, sortOrder) => prisma.module.update({ where: { id }, data: { sortOrder } }),
  );
  revalidatePath(`/admin/courses/${m.courseId}`);
  revalidateCatalogue();
}

// ── Lessons ──────────────────────────────────────────────────

export async function saveLessonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertAdmin();
  const raw = formDataToObject(formData, ["isPreview"]);
  const lessonId = str(formData, "lessonId");
  const moduleId = str(formData, "moduleId");
  const parsed = lessonSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", errors: zodFieldErrors(parsed.error), values: echoValues(raw) };
  }
  const mod = await prisma.module.findUniqueOrThrow({ where: { id: moduleId }, select: { courseId: true } });
  const data = { ...parsed.data, videoUrl: parsed.data.videoUrl ?? null };
  try {
    if (lessonId) {
      await prisma.lesson.update({ where: { id: lessonId }, data });
    } else {
      const max = await prisma.lesson.aggregate({ where: { moduleId }, _max: { sortOrder: true } });
      await prisma.lesson.create({
        data: { ...data, moduleId, courseId: mod.courseId, sortOrder: (max._max.sortOrder ?? -1) + 1 },
      });
    }
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, errors: { slug: ["Another lesson in this course already uses this slug"] }, values: echoValues(raw) };
    }
    throw e;
  }
  revalidatePath(`/admin/courses/${mod.courseId}`);
  revalidateCatalogue();
  redirect(`/admin/courses/${mod.courseId}?lessonSaved=1#curriculum`);
}

export async function deleteLessonAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const lesson = await prisma.lesson.delete({ where: { id: str(formData, "lessonId") }, select: { courseId: true } });
  revalidatePath(`/admin/courses/${lesson.courseId}`);
  revalidateCatalogue();
}

export async function moveLessonAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const lessonId = str(formData, "lessonId");
  const direction = str(formData, "direction") === "up" ? "up" : "down";
  const lesson = await prisma.lesson.findUniqueOrThrow({
    where: { id: lessonId },
    select: { moduleId: true, courseId: true },
  });
  const siblings = await prisma.lesson.findMany({
    where: { moduleId: lesson.moduleId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  await reorder(
    siblings.map((s) => s.id),
    lessonId,
    direction,
    (id, sortOrder) => prisma.lesson.update({ where: { id }, data: { sortOrder } }),
  );
  revalidatePath(`/admin/courses/${lesson.courseId}`);
  revalidateCatalogue();
}
