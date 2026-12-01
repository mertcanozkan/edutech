import { ChevronDown } from "lucide-react";

export function Faq({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-bg-elevated shadow-soft">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-fg hover:bg-bg-subtle [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="size-5 shrink-0 text-fg-subtle transition-transform duration-200 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="px-6 pb-6 text-fg-muted leading-relaxed">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

export function faqItems(cooldownDays: number) {
  return [
    {
      q: "What is a student number?",
      a: "Every member receives a unique six-digit student number (starting from 400000) the moment they register. It identifies you across EduTech and appears on your digital student ID in your dashboard.",
    },
    {
      q: "What can I access as a free member?",
      a: `You can browse every course, watch preview lessons, and choose one course from our free collection to study in full. If you change your mind, you can switch to a different free course once every ${cooldownDays} days.`,
    },
    {
      q: "How do I become a Premium member?",
      a: "Premium is granted by the EduTech team. Sign in, open your account page and send a Premium request — we'll be in touch to arrange it, and your access upgrades as soon as it's approved.",
    },
    {
      q: "Do I lose my progress if I switch free course?",
      a: "No. Your progress is saved against your account. If you switch back to a course later — or upgrade to Premium — you'll pick up exactly where you left off.",
    },
    {
      q: "Is the site accessible?",
      a: "We design to WCAG 2.2 AA: every page works with a keyboard and screen reader, respects your reduced-motion settings, and supports light and dark themes.",
    },
  ];
}
