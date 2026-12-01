import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-extrabold text-fg">Forgotten your password?</h1>
      <p className="mb-8 mt-2 text-fg-muted">
        Enter the email address you registered with and we&apos;ll send you a link to choose a new password.
      </p>
      <ForgotPasswordForm />
      <p className="mt-8 text-sm text-fg-muted">
        Remembered it?{" "}
        <Link href="/login" className="link font-semibold">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
