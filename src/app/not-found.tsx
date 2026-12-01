import Link from "next/link";
import { Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main-content" className="bg-midnight relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center text-white">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">
        <Logo tone="light" />
        <p className="mt-12 font-display text-8xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-3xl font-extrabold">We couldn&apos;t find that page</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-200">
          The page may have moved, or the link might be incorrect. Let&apos;s get you back on track.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/courses" size="lg">
            <Compass className="size-4" aria-hidden /> Explore courses
          </ButtonLink>
          <ButtonLink href="/" variant="outline-light" size="lg">
            Go to home page
          </ButtonLink>
        </div>
        <p className="mt-8 text-sm text-ink-300">
          Need help? <Link href="/membership#faq" className="underline hover:text-white">Read our FAQs</Link>
        </p>
      </div>
    </main>
  );
}
