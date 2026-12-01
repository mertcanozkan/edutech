"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}

const subscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

const ORDER = ["light", "dark", "system"] as const;
const LABEL = { light: "Light", dark: "Dark", system: "System" } as const;

/** Cycles light → dark → system. */
export function ThemeToggle({ className, tone = "auto" }: { className?: string; tone?: "auto" | "light" }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const current = (mounted ? (theme as (typeof ORDER)[number]) : "system") ?? "system";
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-xl transition-colors",
        tone === "light" ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
        className,
      )}
      aria-label={`Colour theme: ${LABEL[current]}. Switch to ${LABEL[next]}`}
      title={`Theme: ${LABEL[current]}`}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
