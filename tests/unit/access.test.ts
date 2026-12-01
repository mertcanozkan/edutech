import { describe, expect, it } from "vitest";
import { canAccessCourse, canViewLesson, getCourseAccess, hasActivePremium, type AccessViewer } from "@/lib/access";

const NOW = new Date("2026-12-01T12:00:00Z");
const freeCourse = { id: "free-1", isFree: true, isPublished: true };
const otherFreeCourse = { id: "free-2", isFree: true, isPublished: true };
const premiumCourse = { id: "prem-1", isFree: false, isPublished: true };
const draftCourse = { id: "draft-1", isFree: true, isPublished: false };

function student(overrides: Partial<NonNullable<AccessViewer["student"]>> = {}): AccessViewer {
  return {
    role: "STUDENT",
    student: { membership: "FREE", premiumExpiresAt: null, freeCourseId: null, ...overrides },
  };
}
const admin: AccessViewer = { role: "ADMIN", student: null };

describe("hasActivePremium", () => {
  it("is false for free members", () => {
    expect(hasActivePremium({ membership: "FREE", premiumExpiresAt: null }, NOW)).toBe(false);
  });
  it("is true for premium with no expiry", () => {
    expect(hasActivePremium({ membership: "PREMIUM", premiumExpiresAt: null }, NOW)).toBe(true);
  });
  it("is true before the expiry date and false after it", () => {
    expect(hasActivePremium({ membership: "PREMIUM", premiumExpiresAt: new Date("2026-12-02T00:00:00Z") }, NOW)).toBe(true);
    expect(hasActivePremium({ membership: "PREMIUM", premiumExpiresAt: new Date("2026-11-30T00:00:00Z") }, NOW)).toBe(false);
  });
});

describe("getCourseAccess", () => {
  const cases: [string, AccessViewer | null, typeof freeCourse, boolean, string][] = [
    ["anonymous → free course", null, freeCourse, false, "anonymous"],
    ["anonymous → premium course", null, premiumCourse, false, "anonymous"],
    ["free member without selection → free course", student(), freeCourse, false, "free-course-not-selected"],
    ["free member → their selected free course", student({ freeCourseId: "free-1" }), freeCourse, true, "free-course"],
    ["free member → a different free course", student({ freeCourseId: "free-1" }), otherFreeCourse, false, "other-free-course-selected"],
    ["free member → premium course", student({ freeCourseId: "free-1" }), premiumCourse, false, "premium-required"],
    ["premium member → premium course", student({ membership: "PREMIUM" }), premiumCourse, true, "premium"],
    ["premium member → any free course", student({ membership: "PREMIUM" }), otherFreeCourse, true, "premium"],
    [
      "expired premium → premium course",
      student({ membership: "PREMIUM", premiumExpiresAt: new Date("2026-01-01T00:00:00Z") }),
      premiumCourse,
      false,
      "premium-required",
    ],
    [
      "expired premium keeps their free course",
      student({ membership: "PREMIUM", premiumExpiresAt: new Date("2026-01-01T00:00:00Z"), freeCourseId: "free-1" }),
      freeCourse,
      true,
      "free-course",
    ],
    ["premium member → unpublished course", student({ membership: "PREMIUM" }), draftCourse, false, "unpublished"],
    ["admin → premium course", admin, premiumCourse, true, "admin"],
    ["admin → unpublished course", admin, draftCourse, true, "admin"],
    ["account without student profile", { role: "STUDENT", student: null }, freeCourse, false, "no-student-profile"],
  ];

  it.each(cases)("%s", (_name, viewer, course, allowed, reason) => {
    const result = getCourseAccess(viewer, course, NOW);
    expect(result.allowed).toBe(allowed);
    expect(result.reason).toBe(reason);
    expect(canAccessCourse(viewer, course, NOW)).toBe(allowed);
  });
});

describe("canViewLesson", () => {
  it("lets anyone view a preview lesson of a published course", () => {
    expect(canViewLesson(null, premiumCourse, { isPreview: true }, NOW)).toBe(true);
  });
  it("does not expose preview lessons of unpublished courses to students", () => {
    expect(canViewLesson(student(), draftCourse, { isPreview: true }, NOW)).toBe(false);
  });
  it("requires course access for non-preview lessons", () => {
    expect(canViewLesson(null, freeCourse, { isPreview: false }, NOW)).toBe(false);
    expect(canViewLesson(student({ freeCourseId: "free-1" }), freeCourse, { isPreview: false }, NOW)).toBe(true);
  });
});
