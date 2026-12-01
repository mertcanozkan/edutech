import {
  BookOpen,
  BrainCircuit,
  Briefcase,
  Camera,
  Cloud,
  CodeXml,
  Cpu,
  Database,
  Globe,
  Lightbulb,
  Network,
  Palette,
  Rocket,
  ShieldCheck,
  SquareTerminal,
  Video,
  type LucideIcon,
} from "lucide-react";

/** Icons admins can choose for categories. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "code-xml": CodeXml,
  terminal: SquareTerminal,
  "brain-circuit": BrainCircuit,
  network: Network,
  "shield-check": ShieldCheck,
  cloud: Cloud,
  palette: Palette,
  camera: Camera,
  video: Video,
  briefcase: Briefcase,
  database: Database,
  cpu: Cpu,
  globe: Globe,
  rocket: Rocket,
  lightbulb: Lightbulb,
  "book-open": BookOpen,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICONS);

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = CATEGORY_ICONS[name] ?? BookOpen;
  return <Icon className={className} aria-hidden />;
}

/** Deterministic gradient per category for generated course covers. */
const GRADIENTS = [
  ["#5446e8", "#7c3aed"],
  ["#0e7490", "#4f46e5"],
  ["#7c3aed", "#db2777"],
  ["#1d4ed8", "#0891b2"],
  ["#4338ca", "#0f766e"],
  ["#9333ea", "#ea580c"],
  ["#be123c", "#7c3aed"],
  ["#0f766e", "#65a30d"],
] as const;

export function categoryGradient(slug: string): readonly [string, string] {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}
