"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "@/lib/auth/password";
import { createSession, invalidateAllUserSessions, invalidateCurrentSession } from "@/lib/auth/session";
import { generateToken, hashToken } from "@/lib/auth/tokens";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { appUrl, sendMail } from "@/lib/mail";
import { PASSWORD_RESET_TTL_MINUTES, SESSION_COOKIE } from "@/lib/constants";
import { safeRedirectPath } from "@/lib/utils";
import {
  echoValues,
  formDataToObject,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validation/common";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { createStudentAccount, EmailTakenError } from "@/server/registration";

const MINUTE = 60 * 1000;

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formDataToObject(formData, ["acceptTerms", "marketingOptIn"]);
  const values = echoValues(raw);

  const ip = await clientIp();
  if (!rateLimit(`register:${ip}`, 10, 60 * MINUTE).ok) {
    return { ok: false, message: "Too many registration attempts. Please try again later.", values };
  }

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      errors: zodFieldErrors(parsed.error),
      values,
    };
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password);
    const { userId } = await createStudentAccount(parsed.data, passwordHash);
    await createSession(userId);
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return {
        ok: false,
        message: "An account with this email address already exists.",
        errors: { email: ["An account with this email address already exists. Try signing in instead."] },
        values,
      };
    }
    throw error;
  }

  redirect("/welcome");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const values = echoValues(raw);
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: zodFieldErrors(parsed.error), values };
  }
  const { email, password, next } = parsed.data;

  const ip = await clientIp();
  const limited =
    !rateLimit(`login:ip:${ip}`, 30, 15 * MINUTE).ok || !rateLimit(`login:email:${email}`, 8, 15 * MINUTE).ok;
  if (limited) {
    return {
      ok: false,
      message: "Too many sign-in attempts. Please wait 15 minutes and try again.",
      values,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, passwordHash: true },
  });
  const valid = user ? await verifyPassword(user.passwordHash, password) : await verifyAgainstDummy(password);

  if (!user || !valid) {
    return {
      ok: false,
      message: "The email address or password is incorrect.",
      values,
    };
  }

  await createSession(user.id);
  redirect(safeRedirectPath(next, user.role === "ADMIN" ? "/admin" : "/dashboard"));
}

export async function logoutAction(): Promise<void> {
  await invalidateCurrentSession();
  redirect("/");
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: zodFieldErrors(parsed.error), values: echoValues(raw) };
  }
  const { email } = parsed.data;
  const genericMessage =
    "If an account exists for that email address, we've sent a link to reset your password. It expires in 60 minutes.";

  const ip = await clientIp();
  if (!rateLimit(`forgot:ip:${ip}`, 10, 60 * MINUTE).ok || !rateLimit(`forgot:email:${email}`, 3, 60 * MINUTE).ok) {
    return { ok: true, message: genericMessage };
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (user) {
    const token = generateToken();
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await prisma.passwordResetToken.create({
      data: {
        id: hashToken(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MINUTES * MINUTE),
      },
    });
    const link = appUrl(`/reset-password/${token}`);
    await sendMail({
      to: email,
      subject: "Reset your EduTech password",
      text: `We received a request to reset your EduTech password.\n\nReset it here (valid for ${PASSWORD_RESET_TTL_MINUTES} minutes): ${link}\n\nIf you didn't ask for this, you can ignore this email.`,
    });
  }

  return { ok: true, message: genericMessage };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formDataToObject(formData);
  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, errors: zodFieldErrors(parsed.error) };
  }

  const tokenId = hashToken(parsed.data.token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { id: tokenId },
    select: { userId: true, expiresAt: true, usedAt: true },
  });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    return {
      ok: false,
      message: "This reset link is invalid or has expired. Please request a new one.",
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: tokenId }, data: { usedAt: new Date() } }),
  ]);
  // Sign out everywhere, then sign in on this device.
  await invalidateAllUserSessions(record.userId);
  (await cookies()).delete(SESSION_COOKIE);
  await createSession(record.userId);
  redirect("/dashboard?passwordReset=1");
}
