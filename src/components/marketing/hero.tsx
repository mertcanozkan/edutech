import Link from "next/link";
import { ArrowRight, CheckCircle2, Crown, PlayCircle, Sparkles, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CategoryIcon } from "@/components/brand/category-icon";
import { LogoMark } from "@/components/brand/logo";
import { formatNumber } from "@/lib/utils";

interface HeroProps {
  stats: { courses: number; categories: number; students: number; lessons: number };
  categories: { slug: string; name: string; icon: string }[];
  signedIn: boolean;
}

export function Hero({ stats, categories, signedIn }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-midnight relative isolate -mt-18 overflow-hidden pt-18 text-white"
    >
      {/* Decorative layers */}
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="animate-aurora pointer-events-none absolute -top-40 left-1/2 -z-10 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,#5446e8_0deg,#7c3aed_120deg,#0e7490_240deg,#5446e8_360deg)] opacity-25 blur-3xl"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-ink-950/60" aria-hidden />

      <div className="container-page grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:pb-28 lg:pt-24">
        {/* Copy */}
        <div className="animate-fade-up">
          <Link
            href="/membership"
            className="group inline-flex items-center gap-2 rounded-full bg-white/8 py-1 pl-1 pr-3 text-sm font-medium text-ink-100 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/12"
          >
            <span className="bg-gold-gradient inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-ink-950">
              <Crown className="size-3" aria-hidden /> New
            </span>
            Premium membership now available
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>

          <h1 id="hero-heading" className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.1rem]">
            Learn the skills that <span className="text-gradient">shape tomorrow</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-200 sm:text-xl">
            Expert-led courses in web development, programming, data, networking, design and more. Start with a free
            course today — upgrade to Premium for unlimited access to everything.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={signedIn ? "/dashboard" : "/register"} size="lg">
              {signedIn ? "Go to my dashboard" : "Start learning free"}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/courses" variant="outline-light" size="lg">
              <PlayCircle className="size-5" aria-hidden /> Explore courses
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-200">
            {["No card required", "Instant student number", "Learn at your own pace"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-400" aria-hidden /> {t}
              </li>
            ))}
          </ul>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {[
              { label: "Expert courses", value: stats.courses },
              { label: "Bite-size lessons", value: stats.lessons },
              { label: "Topic areas", value: stats.categories },
            ].map((s) => (
              <div key={s.label}>
                <dt className="text-sm text-ink-300">{s.label}</dt>
                <dd className="font-display text-3xl font-extrabold tracking-tight text-white">{formatNumber(s.value)}+</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Visual */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none" aria-hidden>
          <div className="absolute -inset-10 -z-10 rounded-full bg-brand-600/25 blur-3xl" />

          {/* Main course preview card */}
          <div className="glass animate-float-slow relative rounded-3xl p-5 shadow-glow">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-rose-400/80" />
                <span className="size-3 rounded-full bg-amber-300/80" />
                <span className="size-3 rounded-full bg-emerald-400/80" />
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[0.7rem] font-semibold text-ink-100">
                Lesson 4 of 9
              </span>
            </div>
            <div className="relative mt-4 aspect-video overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-violet-accent to-[#0e7490]">
              <div className="bg-grid absolute inset-0 opacity-70" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/40 backdrop-blur">
                  <PlayCircle className="size-9 text-white" />
                </span>
              </div>
              <div className="absolute bottom-3 left-3 right-3 h-1.5 rounded-full bg-white/25">
                <div className="h-full w-[44%] rounded-full bg-white" />
              </div>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-brand-300">Web Development</p>
            <p className="mt-1 font-display text-xl font-bold">React & Next.js: Building Production Apps</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {["Server Components", "Server Actions", "Deployment"].map((t, i) => (
                <span
                  key={t}
                  className={
                    i === 0
                      ? "rounded-xl bg-emerald-400/15 px-2 py-2 font-semibold text-emerald-200 ring-1 ring-emerald-300/30"
                      : "rounded-xl bg-white/5 px-2 py-2 text-ink-200 ring-1 ring-white/10"
                  }
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Floating: progress */}
          <div className="glass-strong animate-float absolute -left-4 top-1/3 hidden w-56 rounded-2xl p-4 shadow-lift sm:block lg:-left-14">
            <p className="text-xs font-semibold text-ink-200">Weekly progress</p>
            <div className="mt-3 flex h-16 items-end gap-1.5">
              {[35, 55, 40, 75, 60, 90, 70].map((h, i) => (
                <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-brand-500 to-violet-accent" style={{ height: `${h}%` }} />
              ))}
            </div>
            <p className="mt-2 text-sm font-bold">+38% this week</p>
          </div>

          {/* Floating: mini student ID */}
          <div className="glass-strong animate-float absolute -bottom-10 -right-2 w-72 rounded-2xl p-4 shadow-lift [animation-delay:1.2s] lg:-right-10">
            <div className="flex items-center gap-3">
              <LogoMark className="size-9" />
              <div>
                <p className="whitespace-nowrap text-[0.68rem] uppercase tracking-[0.14em] text-ink-300">Student number</p>
                <p className="font-mono text-xl font-bold tracking-[0.16em]">400128</p>
              </div>
              <span className="bg-gold-gradient ml-auto rounded-full px-2 py-0.5 text-[0.65rem] font-bold text-ink-950">PREMIUM</span>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-gold-300">
              <Star className="size-3.5 fill-current" />
              <span className="text-xs text-ink-200">12-day learning streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category chips */}
      <div className="relative border-t border-white/10 bg-ink-950/40 backdrop-blur">
        <div className="container-page flex flex-col gap-4 py-6 md:flex-row md:items-center">
          <p className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-ink-200">
            <Sparkles className="size-4 text-gold-300" aria-hidden /> Popular topics
          </p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/categories/${c.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-sm font-medium text-ink-100 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
                >
                  <CategoryIcon name={c.icon} className="size-4 text-brand-300" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
