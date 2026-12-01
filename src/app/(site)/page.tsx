import Link from "next/link";
import { ArrowRight, BadgeCheck, Compass, GraduationCap, IdCard, LineChart, MonitorSmartphone } from "lucide-react";
import { Hero } from "@/components/marketing/hero";
import { MembershipComparison } from "@/components/marketing/membership-comparison";
import { Faq, faqItems } from "@/components/marketing/faq";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { CategoryIcon } from "@/components/brand/category-icon";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/misc";
import { getCurrentUser } from "@/lib/auth/dal";
import { getFreeCourseCooldownDays } from "@/lib/constants";
import { getCategoriesWithCounts, getFeaturedCourses, getSiteStats } from "@/server/catalogue";

export default async function HomePage() {
  const [user, stats, categories, featured] = await Promise.all([
    getCurrentUser(),
    getSiteStats(),
    getCategoriesWithCounts(),
    getFeaturedCourses(6),
  ]);
  const cooldownDays = getFreeCourseCooldownDays();

  return (
    <>
      <Hero stats={stats} categories={categories.slice(0, 6)} signedIn={Boolean(user)} />

      {/* Categories */}
      <section aria-labelledby="categories-heading" className="container-page py-20 sm:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="categories-heading"
            eyebrow="Explore"
            title="Find your next skill"
            description="Courses organised into focused topic areas, from your first line of code to production-ready engineering."
          />
          <ButtonLink href="/courses" variant="secondary">
            Browse all courses <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/categories/${c.slug}`}
                className="group relative flex h-full flex-col rounded-3xl border border-line bg-bg-elevated p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-700"
              >
                <span className="bg-brand-gradient flex size-12 items-center justify-center rounded-2xl text-white shadow-[0_10px_24px_-10px_rgb(84_70_232/0.8)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <CategoryIcon name={c.icon} className="size-6" />
                </span>
                <span className="mt-5 font-display text-lg font-bold text-fg">{c.name}</span>
                <span className="mt-1.5 line-clamp-2 text-sm text-fg-muted">{c.description}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-link">
                  {c.courseCount} {c.courseCount === 1 ? "course" : "courses"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured courses */}
      <section aria-labelledby="featured-heading" className="border-y border-line bg-bg-elevated/60 py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            id="featured-heading"
            eyebrow="Featured"
            title="Courses learners love"
            description="Hand-picked courses to get you started. Look for the Free badge to begin at no cost."
          />
          <div className="mt-12">
            <CourseGrid>
              {featured.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
            </CourseGrid>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="container-page py-20 sm:py-24">
        <SectionHeading
          id="how-heading"
          align="center"
          eyebrow="How it works"
          title="From sign-up to skilled in four steps"
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: IdCard,
              title: "Register in minutes",
              text: "Create your account and receive your unique six-digit student number instantly.",
            },
            {
              icon: Compass,
              title: "Choose a free course",
              text: `Pick any course from our free collection. Switch once every ${cooldownDays} days if you change your mind.`,
            },
            {
              icon: LineChart,
              title: "Learn and track progress",
              text: "Short lessons, practical exercises and progress tracking keep you moving forward.",
            },
            {
              icon: GraduationCap,
              title: "Unlock everything",
              text: "Go Premium to access every course across every category.",
            },
          ].map((s, i) => (
            <li key={s.title} className="card-surface relative p-6">
              <span className="absolute right-5 top-5 font-display text-5xl font-extrabold text-bg-subtle" aria-hidden>
                {i + 1}
              </span>
              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-950 dark:text-brand-300 dark:ring-brand-900">
                <s.icon className="size-6" aria-hidden />
              </span>
              <h3 className="relative mt-5 text-lg font-bold text-fg">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-fg-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Membership */}
      <section aria-labelledby="membership-heading" className="bg-dots border-y border-line py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            id="membership-heading"
            align="center"
            eyebrow="Membership"
            title="Start free. Go further with Premium."
            description="Two simple ways to learn with EduTech."
          />
          <div className="mx-auto mt-12 max-w-5xl">
            <MembershipComparison cooldownDays={cooldownDays} />
          </div>
        </div>
      </section>

      {/* Why EduTech */}
      <section aria-labelledby="why-heading" className="container-page grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHeading
            id="why-heading"
            eyebrow="Why EduTech"
            title="Premium learning, designed for everyone"
            description="We obsess over the details so you can focus on learning."
          />
          <ul className="mt-8 space-y-5">
            {[
              { icon: BadgeCheck, title: "Practical, expert-led content", text: "Every lesson ends with something you can do, not just something to read." },
              { icon: MonitorSmartphone, title: "Learn on any device", text: "Responsive by design, with light and dark themes to suit you." },
              { icon: GraduationCap, title: "Accessible to all", text: "Built to WCAG 2.2 AA — keyboard, screen reader and reduced-motion friendly." },
            ].map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  <f.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-bold text-fg">{f.title}</h3>
                  <p className="mt-1 text-sm text-fg-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div id="faq">
          <h2 className="mb-6 text-2xl font-extrabold text-fg">Frequently asked questions</h2>
          <Faq items={faqItems(cooldownDays)} />
        </div>
      </section>

      {/* Final CTA */}
      <section aria-labelledby="cta-heading" className="container-page pb-24">
        <div className="bg-midnight relative overflow-hidden rounded-[2rem] px-6 py-16 text-center text-white shadow-glow sm:px-16">
          <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
          <div className="animate-aurora pointer-events-none absolute -bottom-24 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
          <h2 id="cta-heading" className="relative text-3xl font-extrabold sm:text-5xl">
            Your student number is <span className="text-gradient">waiting</span>.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-ink-200">
            Join EduTech today, choose your free course and start learning in minutes.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={user ? "/dashboard" : "/register"} size="lg">
              {user ? "Continue learning" : "Create my free account"} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/courses" variant="outline-light" size="lg">
              Browse courses
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
