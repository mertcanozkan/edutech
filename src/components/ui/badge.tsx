import { Crown, Gift, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "gold" | "success" | "warning" | "danger" | "dark";

const tones: Record<Tone, string> = {
  neutral: "bg-bg-subtle text-fg-muted ring-line",
  brand: "bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-950/60 dark:text-brand-200 dark:ring-brand-800",
  gold: "bg-gold-100 text-gold-700 ring-gold-300 dark:bg-gold-400/15 dark:text-gold-300 dark:ring-gold-400/30",
  success:
    "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25",
  warning: "bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-400/25",
  danger: "bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/25",
  dark: "bg-ink-950/70 text-white ring-white/15 backdrop-blur",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AccessBadge({ isFree, className }: { isFree: boolean; className?: string }) {
  return isFree ? (
    <Badge tone="success" className={className}>
      <Gift className="size-3.5" aria-hidden /> Free
    </Badge>
  ) : (
    <Badge tone="gold" className={className}>
      <Crown className="size-3.5" aria-hidden /> Premium
    </Badge>
  );
}

export function MembershipBadge({
  tier,
  className,
}: {
  tier: "FREE" | "PREMIUM";
  className?: string;
}) {
  return tier === "PREMIUM" ? (
    <Badge tone="gold" className={className}>
      <Crown className="size-3.5" aria-hidden /> Premium member
    </Badge>
  ) : (
    <Badge tone="brand" className={className}>
      Free member
    </Badge>
  );
}

export function LockedBadge({ className }: { className?: string }) {
  return (
    <Badge tone="dark" className={className}>
      <Lock className="size-3.5" aria-hidden /> Locked
    </Badge>
  );
}
