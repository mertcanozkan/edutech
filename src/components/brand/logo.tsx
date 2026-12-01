import Link from "next/link";
import { cn } from "@/lib/utils";
import { SITE_NAME } from "@/lib/constants";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6764f5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fad67a" />
          <stop offset="1" stopColor="#e79a12" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#logo-g)" />
      <path d="M9 16.5 20 11l11 5.5-11 5.5L9 16.5Z" fill="#fff" />
      <path d="M13.5 19.2v5.3c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-5.3L20 22.4l-6.5-3.2Z" fill="#fff" fillOpacity=".78" />
      <circle cx="31" cy="25" r="2.6" fill="url(#logo-gold)" />
      <path d="M31 16.5v6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, tone = "auto" }: { className?: string; tone?: "auto" | "light" }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 rounded-lg", className)}
      aria-label={`${SITE_NAME} home`}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          tone === "light" ? "text-white" : "text-fg",
        )}
      >
        Edu<span className={tone === "light" ? "text-brand-300" : "text-gradient-brand"}>Tech</span>
      </span>
    </Link>
  );
}
