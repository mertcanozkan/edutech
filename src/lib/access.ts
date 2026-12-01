/**
 * Course access policy — the single source of truth for who can open what.
 * Pure functions (no I/O) so they can be unit tested exhaustively.
 *
 * Rules
 * - Admins can open everything (including unpublished drafts).
 * - Anonymous visitors can only open lessons marked as previews.
 * - Premium members (with no expiry, or an expiry in the future) can open
 *   every published course.
 * - Free members (and members whose premium has expired) can open exactly one
 *   course: the free course they selected.
 */

export type Tier = "FREE" | "PREMIUM";
export type RoleName = "STUDENT" | "ADMIN";

export interface AccessStudent {
  membership: Tier;
  premiumExpiresAt: Date | null;
  freeCourseId: string | null;
}

export interface AccessViewer {
  role: RoleName;
  student: AccessStudent | null;
}

export interface AccessCourse {
  id: string;
  isFree: boolean;
  isPublished: boolean;
}

export type CourseAccess =
  | { allowed: true; reason: "admin" | "premium" | "free-course" }
  | {
      allowed: false;
      reason:
        | "anonymous"
        | "unpublished"
        | "no-student-profile"
        | "premium-required"
        | "free-course-not-selected"
        | "other-free-course-selected";
    };

export function hasActivePremium(
  student: Pick<AccessStudent, "membership" | "premiumExpiresAt"> | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!student || student.membership !== "PREMIUM") return false;
  return student.premiumExpiresAt === null || student.premiumExpiresAt.getTime() > now.getTime();
}

export function getCourseAccess(
  viewer: AccessViewer | null,
  course: AccessCourse,
  now: Date = new Date(),
): CourseAccess {
  if (viewer?.role === "ADMIN") return { allowed: true, reason: "admin" };
  if (!course.isPublished) return { allowed: false, reason: "unpublished" };
  if (!viewer) return { allowed: false, reason: "anonymous" };

  const student = viewer.student;
  if (!student) return { allowed: false, reason: "no-student-profile" };

  if (hasActivePremium(student, now)) return { allowed: true, reason: "premium" };

  if (!course.isFree) return { allowed: false, reason: "premium-required" };
  if (student.freeCourseId === course.id) return { allowed: true, reason: "free-course" };
  if (student.freeCourseId === null) {
    return { allowed: false, reason: "free-course-not-selected" };
  }
  return { allowed: false, reason: "other-free-course-selected" };
}

export function canAccessCourse(
  viewer: AccessViewer | null,
  course: AccessCourse,
  now: Date = new Date(),
): boolean {
  return getCourseAccess(viewer, course, now).allowed;
}

/** Preview lessons of published courses are open to everyone. */
export function canViewLesson(
  viewer: AccessViewer | null,
  course: AccessCourse,
  lesson: { isPreview: boolean },
  now: Date = new Date(),
): boolean {
  if (lesson.isPreview && (course.isPublished || viewer?.role === "ADMIN")) return true;
  return canAccessCourse(viewer, course, now);
}
