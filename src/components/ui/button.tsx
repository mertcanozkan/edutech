import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "premium" | "outline-light" | "danger" | "link";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60 select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-gradient text-white shadow-[0_8px_24px_-8px_rgb(84_70_232/0.7)] hover:shadow-[0_12px_32px_-8px_rgb(84_70_232/0.85)] hover:brightness-110 active:brightness-95",
  secondary:
    "bg-bg-elevated text-fg border border-line-strong hover:bg-bg-subtle hover:border-ink-400 dark:hover:border-ink-500",
  ghost: "text-fg-muted hover:text-fg hover:bg-bg-subtle",
  premium:
    "bg-gold-gradient text-ink-950 shadow-[0_8px_24px_-8px_rgb(231_154_18/0.65)] hover:brightness-105 active:brightness-95",
  "outline-light":
    "border border-white/25 bg-white/5 text-white backdrop-blur hover:bg-white/10 hover:border-white/40",
  danger: "bg-rose-700 text-white hover:bg-rose-800",
  link: "text-link underline underline-offset-4 hover:decoration-2 px-0! h-auto!",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
