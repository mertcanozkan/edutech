import { Crown } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { cn, formatDate } from "@/lib/utils";

/** A "digital student ID" — shows the issued six-digit student number. */
export function StudentIdCard({
  firstName,
  lastName,
  studentNumber,
  membership,
  memberSince,
  className,
}: {
  firstName: string;
  lastName: string;
  studentNumber: number;
  membership: "FREE" | "PREMIUM";
  memberSince?: Date;
  className?: string;
}) {
  const premium = membership === "PREMIUM";
  return (
    <figure
      aria-label={`Student ID card for ${firstName} ${lastName}, student number ${studentNumber}`}
      className={cn(
        "relative isolate w-full max-w-sm overflow-hidden rounded-3xl p-6 text-white shadow-lift",
        "bg-midnight ring-1 ring-white/10",
        className,
      )}
    >
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden />
      <div
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 -z-10 size-48 rounded-full blur-3xl",
          premium ? "bg-gold-400/40" : "bg-brand-500/50",
        )}
        aria-hidden
      />
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <LogoMark className="size-8" />
          <span className="font-display text-sm font-bold tracking-wide text-white/90">EduTech Student</span>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
            premium ? "bg-gold-gradient text-ink-950" : "bg-white/12 text-white ring-1 ring-white/20",
          )}
        >
          {premium && <Crown className="size-3.5" aria-hidden />}
          {premium ? "Premium" : "Free"}
        </span>
      </div>

      <div className="mt-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">Student number</p>
        <p className="mt-1 font-mono text-4xl font-bold tracking-[0.18em] tabular-nums" data-testid="student-number">
          {studentNumber}
        </p>
      </div>

      <figcaption className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/80">Name</p>
          <p className="font-display text-lg font-bold">
            {firstName} {lastName}
          </p>
        </div>
        {memberSince && (
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.2em] text-white/80">Since</p>
            <p className="text-sm font-semibold">{formatDate(memberSince)}</p>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
