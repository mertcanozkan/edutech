"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/dal";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { invalidateAllUserSessions } from "@/lib/auth/session";
import { SESSION_COOKIE } from "@/lib/constants";
import { echoValues, formDataToObject, zodFieldErrors, type ActionState } from "@/lib/validation/common";
import { changePasswordSchema, profileSchema } from "@/lib/validation/auth";

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.student) return { ok: false, message: "Only student accounts have a profile." };

  const raw = formDataToObject(formData, ["marketingOptIn"]);
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      errors: zodFieldErrors(parsed.error),
      values: echoValues(raw),
    };
  }
  const d = parsed.data;
  await prisma.student.update({
    where: { id: user.student.id },
    data: {
      title: d.title ?? null,
      firstName: d.firstName,
      lastName: d.lastName,
      dateOfBirth: d.dateOfBirth,
      phone: d.phone,
      addressLine1: d.addressLine1,
      addressLine2: d.addressLine2 ?? null,
      city: d.city,
      county: d.county ?? null,
      postcode: d.postcode,
      country: d.country,
      marketingOptIn: d.marketingOptIn,
    },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Your details have been updated." };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = changePasswordSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: zodFieldErrors(parsed.error) };

  const record = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(record.passwordHash, parsed.data.currentPassword))) {
    return { ok: false, errors: { currentPassword: ["Your current password is incorrect"] } };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });
  // Keep this device signed in; sign out everywhere else.
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await invalidateAllUserSessions(user.id, token);
  return { ok: true, message: "Your password has been changed. Other devices have been signed out." };
}
