import { z } from "zod";

/** Field-level error map returned by server actions to forms. */
export type FieldErrors = Record<string, string[] | undefined>;

export type ActionState<T = undefined> = {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
  /** Echo of submitted values so forms can repopulate after an error. */
  values?: Record<string, string>;
  data?: T;
};

export const initialActionState: ActionState = { ok: false };

/** Converts FormData into a plain object; checkboxes become booleans. */
export function formDataToObject(
  formData: FormData,
  booleanFields: string[] = [],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION")) continue;
    if (typeof value !== "string") continue;
    if (key in out) {
      const prev = out[key];
      out[key] = Array.isArray(prev) ? [...prev, value] : [prev, value];
    } else {
      out[key] = value;
    }
  }
  for (const field of booleanFields) {
    const v = out[field];
    out[field] = v === "on" || v === "true" || v === "1";
  }
  return out;
}

/** Echo string values back to the form (never echo passwords). */
export function echoValues(
  input: Record<string, unknown>,
  omit: string[] = ["password", "confirmPassword", "currentPassword", "newPassword"],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (omit.includes(k)) continue;
    if (typeof v === "string") out[k] = v;
    if (typeof v === "boolean") out[k] = v ? "on" : "";
  }
  return out;
}

export function zodFieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}

export const trimmed = (label: string, max = 120) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, { error: `${label} is required` })
    .max(max, { error: `${label} must be ${max} characters or fewer` });

export const optionalTrimmed = (max = 120) =>
  z
    .string()
    .trim()
    .max(max, { error: `Must be ${max} characters or fewer` })
    .optional()
    .transform((v) => (v ? v : undefined));

export const slugField = z
  .string({ error: "Slug is required" })
  .trim()
  .toLowerCase()
  .min(2, { error: "Slug must be at least 2 characters" })
  .max(80, { error: "Slug must be 80 characters or fewer" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: "Use lower-case letters, numbers and single hyphens only",
  });
