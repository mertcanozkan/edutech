export const SITE_NAME = "EduTech";
export const SITE_TAGLINE = "Learn without limits";
export const SITE_DESCRIPTION =
  "Premium online courses in web development, programming, data, networking, design and more. Start free, go further with Premium.";

export const SESSION_COOKIE = "edutech_session";
export const SESSION_TTL_DAYS = 30;
/** Extend the session in the database once fewer than this many days remain. */
export const SESSION_REFRESH_THRESHOLD_DAYS = 15;

export const PASSWORD_RESET_TTL_MINUTES = 60;

/** Six-digit student numbers start here (enforced by the database too). */
export const STUDENT_NUMBER_START = 400000;
export const STUDENT_NUMBER_MAX = 999999;

/** Minimum age to register (UK GDPR digital-consent age is 13; we use 16). */
export const MIN_STUDENT_AGE = 16;

export function getFreeCourseCooldownDays(): number {
  const raw = Number(process.env.FREE_COURSE_SWITCH_COOLDOWN_DAYS);
  return Number.isFinite(raw) && raw >= 0 ? raw : 30;
}

export const COURSES_PAGE_SIZE = 12;
export const ADMIN_PAGE_SIZE = 20;

export const TITLES = ["Mr", "Mrs", "Ms", "Miss", "Mx", "Dr", "Prof"] as const;

export const COUNTRIES = [
  "United Kingdom",
  "Ireland",
  "Türkiye",
  "France",
  "Germany",
  "Spain",
  "Italy",
  "Netherlands",
  "Belgium",
  "Portugal",
  "Poland",
  "Sweden",
  "Norway",
  "Denmark",
  "Switzerland",
  "United States",
  "Canada",
  "Australia",
  "New Zealand",
  "India",
  "Pakistan",
  "Nigeria",
  "South Africa",
  "United Arab Emirates",
  "Other",
] as const;

export const LEVEL_LABELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;
