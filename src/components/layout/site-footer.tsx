import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { getCategoriesWithCounts } from "@/server/catalogue";

export async function SiteFooter() {
  const categories = (await getCategoriesWithCounts()).slice(0, 6);
  const year = new Date().getFullYear();

  const heading = "text-sm font-bold uppercase tracking-[0.14em] text-white";
  const link = "text-sm text-ink-300 transition-colors hover:text-white";

  return (
    <footer className="bg-midnight relative overflow-hidden text-ink-300" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="container-page relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo tone="light" />
            <p className="mt-4 text-sm leading-relaxed">
              Expert-led online courses designed to take you from curious to confident. Start with a free course, then
              unlock everything with Premium.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-brand-300" aria-hidden /> London, United Kingdom
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-brand-300" aria-hidden />
                <a href="mailto:hello@edutech.local" className={link}>
                  hello@edutech.local
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Categories">
            <p className={heading}>Categories</p>
            <ul className="mt-4 space-y-2.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/categories/${c.slug}`} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Learning">
            <p className={heading}>Learning</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/courses" className={link}>
                  All courses
                </Link>
              </li>
              <li>
                <Link href="/courses?access=free" className={link}>
                  Free courses
                </Link>
              </li>
              <li>
                <Link href="/membership" className={link}>
                  Membership & Premium
                </Link>
              </li>
              <li>
                <Link href="/register" className={link}>
                  Create an account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className={link}>
                  Student dashboard
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <p className={heading}>Company</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/membership#faq" className={link}>
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={link}>
                  Privacy notice
                </Link>
              </li>
              <li>
                <Link href="/terms" className={link}>
                  Terms of use
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className={link}>
                  Accessibility statement
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} EduTech Learning Ltd. All rights reserved.</p>
          <p className="text-ink-300">Made in London · Built for every learner</p>
        </div>
      </div>
    </footer>
  );
}
