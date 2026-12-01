import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/auth-forms";
import { getCurrentUser } from "@/lib/auth/dal";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? safeRedirectPath(next, "") : "";
  const user = await getCurrentUser();
  if (user) redirect(nextPath || (user.role === "ADMIN" ? "/admin" : "/dashboard"));

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-extrabold text-fg sm:text-4xl">Welcome back</h1>
      <p className="mb-8 mt-2 text-fg-muted">
        New to EduTech?{" "}
        <Link href="/register" className="link font-semibold">
          Create a free account
        </Link>
      </p>
      <LoginForm next={nextPath || undefined} />
    </div>
  );
}
