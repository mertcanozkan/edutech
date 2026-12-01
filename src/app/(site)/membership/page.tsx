import type { Metadata } from "next";
import { Crown, Mail, Send, ShieldCheck, UserPlus } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { MembershipComparison } from "@/components/marketing/membership-comparison";
import { Faq, faqItems } from "@/components/marketing/faq";
import { SectionHeading } from "@/components/ui/misc";
import { getCurrentUser } from "@/lib/auth/dal";
import { getFreeCourseCooldownDays } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Membership",
  description: "Compare Free and Premium membership at EduTech.",
};

export default async function MembershipPage() {
  const user = await getCurrentUser();
  const cooldownDays = getFreeCourseCooldownDays();

  return (
    <>
      <PageHero
        eyebrow="Membership"
        title={
          <>
            Learn free. Unlock <span className="text-gradient">everything</span> with Premium.
          </>
        }
        description="Every member gets a student number and one free course. Premium members get the whole catalogue."
      />

      <section className="container-page py-16" aria-label="Compare memberships">
        <div className="mx-auto max-w-5xl">
          <MembershipComparison
            cooldownDays={cooldownDays}
            ctaFree={user ? { href: "/dashboard", label: "Go to my dashboard" } : undefined}
            ctaPremium={
              user?.student ? { href: "/account#premium", label: "Request Premium" } : { href: "#how-premium-works", label: "How to get Premium" }
            }
          />
        </div>
      </section>

      <section id="how-premium-works" aria-labelledby="premium-steps" className="scroll-mt-24 border-y border-line bg-bg-elevated/60 py-16">
        <div className="container-page">
          <SectionHeading
            id="premium-steps"
            align="center"
            eyebrow="Premium"
            title="How Premium works"
            description="Premium membership is arranged directly with our team and activated on your account."
          />
          <ol className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-4">
            {[
              { icon: UserPlus, title: "Create an account", text: "Register and receive your student number." },
              { icon: Send, title: "Send a request", text: "Request Premium from your account page." },
              { icon: Mail, title: "We get in touch", text: "Our team contacts you to arrange your membership." },
              { icon: Crown, title: "Access everything", text: "Premium is activated instantly on your account." },
            ].map((s, i) => (
              <li key={s.title} className="card-surface p-6 text-center">
                <span className="bg-gold-gradient mx-auto flex size-12 items-center justify-center rounded-2xl text-ink-950">
                  <s.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-bold text-fg">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-fg-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-fg-muted">
            <ShieldCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            No payment details are ever collected on this website.
          </p>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="container-page scroll-mt-24 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 id="faq-heading" className="mb-6 text-3xl font-extrabold text-fg">
            Frequently asked questions
          </h2>
          <Faq items={faqItems(cooldownDays)} />
        </div>
      </section>
    </>
  );
}
