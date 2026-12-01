import { CategoryIcon, categoryGradient } from "@/components/brand/category-icon";
import { cn } from "@/lib/utils";

/** Generated artwork used when a course has no cover image. */
export function CourseCover({
  title,
  categorySlug,
  icon,
  coverImageUrl,
  className,
  size = "md",
}: {
  title: string;
  categorySlug: string;
  icon: string;
  coverImageUrl?: string | null;
  className?: string;
  size?: "md" | "lg";
}) {
  const [from, to] = categoryGradient(categorySlug);
  if (coverImageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin-supplied remote URL
      <img src={coverImageUrl} alt="" className={cn("h-full w-full object-cover", className)} loading="lazy" />
    );
  }
  return (
    <div
      aria-hidden
      className={cn("relative isolate flex h-full w-full items-center justify-center overflow-hidden", className)}
      style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <div className="bg-grid absolute inset-0 -z-10 opacity-60" />
      <div className="absolute -right-10 -top-10 -z-10 size-40 rounded-full bg-white/20 blur-2xl" />
      <div className="absolute -bottom-12 -left-6 -z-10 size-40 rounded-full bg-black/20 blur-2xl" />
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-white/15 text-white shadow-lg ring-1 ring-white/30 backdrop-blur",
          size === "lg" ? "size-24" : "size-16",
        )}
      >
        <CategoryIcon name={icon} className={size === "lg" ? "size-12" : "size-8"} />
      </div>
      <span className="sr-only">{title}</span>
    </div>
  );
}
