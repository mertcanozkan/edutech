"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";
import { cn } from "@/lib/utils";

type Pref = "light" | "dark" | "system";

const listeners = new Set<() => void>();

function readPref(): Pref {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function setPref(pref: Pref) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* storage unavailable (private mode) — still apply for this page */
  }
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  listeners.forEach((l) => l());
}

const ORDER: Pref[] = ["light", "dark", "system"];
const LABEL: Record<Pref, string> = { light: "Light", dark: "Dark", system: "System" };

/** Cycles light → dark → system. */
export function ThemeToggle({ className, tone = "auto" }: { className?: string; tone?: "auto" | "light" }) {
  const current = useSyncExternalStore(subscribe, readPref, () => "system" as Pref);
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => setPref(next)}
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
