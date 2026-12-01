import { z } from "zod";
import { optionalTrimmed, slugField, trimmed } from "./common";

export const categorySchema = z.object({
  name: trimmed("Name", 80),
  slug: slugField,
  description: trimmed("Description", 400),
  icon: trimmed("Icon", 40),
  sortOrder: z.coerce.number().int().min(0).max(10000).default(0),
});

const urlOrEmpty = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => !v || /^https:\/\/.+/i.test(v), { error: "Enter a full https:// URL" });

export const courseSchema = z.object({
  title: trimmed("Title", 120),
  slug: slugField,
  subtitle: trimmed("Subtitle", 200),
  description: trimmed("Description", 10000),
  categoryId: z.string().min(1, { error: "Select a category" }),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"], { error: "Select a level" }),
  instructorName: trimmed("Instructor name", 80),
  outcomes: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    ),
  coverImageUrl: urlOrEmpty,
  isFree: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
});

export const moduleSchema = z.object({
  title: trimmed("Module title", 120),
});

export const lessonSchema = z.object({
  title: trimmed("Lesson title", 120),
  slug: slugField,
  durationMinutes: z.coerce
    .number({ error: "Enter a duration in minutes" })
    .int({ error: "Enter whole minutes" })
    .min(1, { error: "Duration must be at least 1 minute" })
    .max(600, { error: "Duration must be 600 minutes or fewer" }),
  videoUrl: urlOrEmpty.refine(
    (v) => !v || /(youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com)/i.test(v),
    { error: "Only YouTube or Vimeo links are supported" },
  ),
  content: trimmed("Lesson content", 50000),
  isPreview: z.boolean().default(false),
});

export const grantPremiumSchema = z.object({
  studentId: z.string().min(1),
  expiresAt: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v) return null;
      const d = new Date(`${v}T23:59:59.000Z`);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({ code: "custom", message: "Enter a real date" });
        return z.NEVER;
      }
      if (d.getTime() <= Date.now()) {
        ctx.addIssue({ code: "custom", message: "Expiry date must be in the future" });
        return z.NEVER;
      }
      return d;
    }),
  note: optionalTrimmed(500),
});

export const premiumRequestSchema = z.object({
  message: optionalTrimmed(1000),
});
