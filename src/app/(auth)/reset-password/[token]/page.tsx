import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPasswordPage({ params }: PageProps<"/reset-password/[token]">) {
  const { token } = await params;
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-extrabold text-fg">Choose a new password</h1>
      <p className="mb-8 mt-2 text-fg-muted">For your security, you&apos;ll be signed out on all other devices.</p>
      <ResetPasswordForm token={token} />
    </div>
  );
}
