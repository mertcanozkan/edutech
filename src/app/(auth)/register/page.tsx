import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms/register-form";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Register for EduTech and receive your student number instantly.",
};

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-fg sm:text-4xl">Create your student account</h1>
      <p className="mb-8 mt-2 text-fg-muted">
        Already registered?{" "}
        <Link href="/login" className="link font-semibold">
          Sign in
        </Link>
      </p>
      <RegisterForm />
    </div>
  );
}
