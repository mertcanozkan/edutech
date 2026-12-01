import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { CategoryIcon } from "@/components/brand/category-icon";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { PageHero } from "@/components/layout/page-hero";
import { EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { getCategoryBySlug, searchCourses } from "@/server/catalogue";

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  return category ? { title: `${category.name} courses`, description: category.description } : {};
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const result = await searchCourses({ category: slug, page: 1 });
  const free = result.items.filter((c) => c.isFree).length;

  return (
    <>
      <PageHero
        eyebrow="Category"
        title={category.name}
        description={category.description}
        icon={
          <span className="bg-brand-gradient inline-flex size-14 items-center justify-center rounded-2xl text-white shadow-glow">
            <CategoryIcon name={category.icon} className="size-7" />
          </span>
        }
      >
        <p className="mt-6 text-sm font-medium text-ink-200">
          {result.total} {result.total === 1 ? "course" : "courses"} · {free} free
        </p>
      </PageHero>
      <div className="container-page py-12">
        {result.items.length ? (
          <CourseGrid>
            {result.items.map((c) => (
              <CourseCard key={c.id} course={c} headingLevel="h2" />
            ))}
          </CourseGrid>
        ) : (
          <EmptyState
            icon={<BookOpen className="size-6" aria-hidden />}
            title="Courses coming soon"
            action={<ButtonLink href="/courses">Browse all courses</ButtonLink>}
          >
            We&apos;re preparing new courses for this category.
          </EmptyState>
        )}
      </div>
    </>
  );
}
