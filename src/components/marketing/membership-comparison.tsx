import { Check, Crown, Gift, Minus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES: { label: string; free: boolean | string; premium: boolean | string }[] = [
  { label: "Personal student number", free: true, premium: true },
  { label: "Browse the full course catalogue", free: true, premium: true },
  { label: "Preview lessons from every course", free: true, premium: true },
  { label: "Courses you can study", free: "1 free course", premium: "Every course" },
  { label: "Premium-only courses", free: false, premium: true },
  { label: "Progress tracking & dashboard", free: true, premium: true },
  { label: "Switch your free course", free: "Every 30 days", premium: "Not needed" },
  { label: "New courses as they launch", free: false, premium: true },
];

function Cell({ value }: { value: boolean | string }) {
  if (typeof value === "string") return <span className="text-sm font-semibold text-fg">{value}</span>;
  return value ? (
    <>
      <Check className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus className="size-5 text-fg-subtle" aria-hidden />
      <span className="sr-only">Not included</span>
    </>
  );
}

export function MembershipComparison({
  cooldownDays,
  ctaFree = { href: "/register", label: "Create free account" },
  ctaPremium = { href: "/membership#how-premium-works", label: "How to get Premium" },
}: {
  cooldownDays: number;
  ctaFree?: { href: string; label: string };
  ctaPremium?: { href: string; label: string };
}) {
  const features = FEATURES.map((f) =>
    f.label === "Switch your free course" ? { ...f, free: `Every ${cooldownDays} days` } : f,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Free */}
      <article className="card-surface flex flex-col p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25">
            <Gift className="size-5" aria-hidden />
          </span>
          <h3 className="text-2xl font-extrabold text-fg">Free</h3>
        </div>
        <p className="mt-3 text-fg-muted">Everything you need to start learning — choose one free course and make it yours.</p>
        <p className="mt-6 font-display text-4xl font-extrabold text-fg">
          £0 <span className="text-base font-semibold text-fg-muted">forever</span>
        </p>
        <ul className="mt-8 flex-1 space-y-3">
          {features.map((f) => (
            <li key={f.label} className="flex items-center justify-between gap-4 border-b border-line pb-3 text-sm">
              <span className="text-fg-muted">{f.label}</span>
              <span className="flex shrink-0 items-center">
                <Cell value={f.free} />
              </span>
            </li>
          ))}
        </ul>
        <ButtonLink href={ctaFree.href} variant="secondary" size="lg" className="mt-8 w-full">
          {ctaFree.label}
        </ButtonLink>
      </article>

      {/* Premium */}
      <article className="bg-midnight relative flex flex-col overflow-hidden rounded-3xl p-8 text-white shadow-glow ring-1 ring-white/10">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-gold-400/25 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-3">
          <span className="bg-gold-gradient flex size-11 items-center justify-center rounded-2xl text-ink-950">
            <Crown className="size-5" aria-hidden />
          </span>
          <h3 className="text-2xl font-extrabold">Premium</h3>
          <span className="ml-auto rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-gold-300 ring-1 ring-gold-300/30">
            Most popular
          </span>
        </div>
        <p className="relative mt-3 text-ink-200">Unlimited access to every course in every category, including new releases.</p>
        <p className="relative mt-6 font-display text-4xl font-extrabold">
          All access <span className="text-base font-semibold text-ink-300">granted by our team</span>
        </p>
        <ul className="relative mt-8 flex-1 space-y-3">
          {features.map((f) => (
            <li key={f.label} className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 text-sm">
              <span className="text-ink-200">{f.label}</span>
              <span className={cn("flex shrink-0 items-center", "[&_span]:text-white [&_svg]:text-gold-300")}>
                <Cell value={f.premium} />
              </span>
            </li>
          ))}
        </ul>
        <ButtonLink href={ctaPremium.href} variant="premium" size="lg" className="relative mt-8 w-full">
          <Crown className="size-4" aria-hidden /> {ctaPremium.label}
        </ButtonLink>
      </article>
    </div>
  );
}
