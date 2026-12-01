/**
 * Free-course selection rules (pure, unit tested).
 *
 * A free member may hold exactly one free course at a time. The first pick is
 * immediate; switching to a different free course is allowed once the
 * cooldown (default 30 days) since the last selection has passed. Switching
 * removes access to the previous course, but lesson progress is kept so it is
 * restored if they ever switch back.
 */
import { addDays } from "./utils";
import { hasActivePremium, type AccessStudent } from "./access";

export interface FreeCourseStudent extends AccessStudent {
  freeCourseSelectedAt: Date | null;
}

export interface FreeCourseTarget {
  id: string;
  isFree: boolean;
  isPublished: boolean;
}

export type FreeCourseDecision =
  | { ok: true; kind: "first-pick" | "switch" }
  | {
      ok: false;
      reason: "not-free" | "unpublished" | "same-course" | "premium-active" | "cooldown";
      nextAllowedAt?: Date;
    };

/** When can this student next switch? `null` means "now" (or never picked). */
export function nextFreeCourseSwitchAt(
  student: Pick<FreeCourseStudent, "freeCourseId" | "freeCourseSelectedAt">,
  cooldownDays: number,
): Date | null {
  if (!student.freeCourseId || !student.freeCourseSelectedAt) return null;
  return addDays(student.freeCourseSelectedAt, cooldownDays);
}

export function canSwitchFreeCourseNow(
  student: Pick<FreeCourseStudent, "freeCourseId" | "freeCourseSelectedAt">,
  cooldownDays: number,
  now: Date = new Date(),
): boolean {
  const next = nextFreeCourseSwitchAt(student, cooldownDays);
  return next === null || next.getTime() <= now.getTime();
}

export function evaluateFreeCourseChange(
  student: FreeCourseStudent,
  target: FreeCourseTarget,
  cooldownDays: number,
  now: Date = new Date(),
): FreeCourseDecision {
  if (!target.isPublished) return { ok: false, reason: "unpublished" };
  if (!target.isFree) return { ok: false, reason: "not-free" };
  if (hasActivePremium(student, now)) return { ok: false, reason: "premium-active" };
  if (student.freeCourseId === target.id) return { ok: false, reason: "same-course" };
  if (!student.freeCourseId) return { ok: true, kind: "first-pick" };

  const nextAllowedAt = nextFreeCourseSwitchAt(student, cooldownDays);
  if (nextAllowedAt && nextAllowedAt.getTime() > now.getTime()) {
    return { ok: false, reason: "cooldown", nextAllowedAt };
  }
  return { ok: true, kind: "switch" };
}
