import { notFound, redirect } from "next/navigation";
import { getCourseBySlug } from "@/server/catalogue";

export default async function LearnIndex({ params }: PageProps<"/courses/[slug]/learn">) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course?.firstLesson) notFound();
  redirect(`/courses/${slug}/learn/${course.firstLesson.slug}`);
}
