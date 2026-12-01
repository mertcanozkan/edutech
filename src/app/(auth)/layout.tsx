import Link from "next/link";
import { ArrowLeft, BadgeCheck, Gift, Infinity as InfinityIcon, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { StudentIdCard } from "@/components/student/student-id-card";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex flex-col">
        <header className="container-page flex h-18 items-center justify-between lg:px-10!">
          <Logo />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-fg-muted hover:bg-bg-subtle hover:text-fg"
            >
              <ArrowLeft className="size-4" aria-hidden /> Back to site
            </Link>
          </div>
        </header>
        <main id="main-content" className="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:px-6 lg:items-center lg:px-10">
          <div className="w-full max-w-xl">{children}</div>
        </main>
      </div>

      <aside
        className="bg-midnight relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-center"
        aria-label="Why join EduTech"
      >
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="animate-aurora pointer-events-none absolute -left-32 top-1/4 size-[28rem] rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-md px-10 py-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/15">
            <Sparkles className="size-3.5 text-gold-300" aria-hidden /> Learn at your own pace
          </p>
          <h2 className="mt-5 text-4xl font-extrabold leading-tight">
            Your learning journey starts with a <span className="text-gradient">student number</span>.
          </h2>
          <p className="mt-4 text-ink-200">
            Every member gets a unique six-digit student ID the moment they register.
          </p>

          <div className="animate-float mt-10">
            <StudentIdCard firstName="Alex" lastName="Morgan" studentNumber={400128} membership="PREMIUM" />
          </div>

          <ul className="mt-10 space-y-3 text-sm text-ink-200">
            <li className="flex items-center gap-3">
              <Gift className="size-5 text-emerald-300" aria-hidden /> Choose one free course, free forever
            </li>
            <li className="flex items-center gap-3">
              <InfinityIcon className="size-5 text-gold-300" aria-hidden /> Premium unlocks the entire catalogue
            </li>
            <li className="flex items-center gap-3">
              <BadgeCheck className="size-5 text-brand-300" aria-hidden /> Track progress across every lesson
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
