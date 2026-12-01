import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { LessonForm } from "@/components/admin/catalogue-forms";

export const metadata: Metadata = { title: "New lesson" };

const TEMPLATE = `Introduce the lesson in a sentence or two.

## Key ideas

- First idea
- Second idea

## Try it yourself

Describe a short practical exercise.
`;

export default async function NewLessonPage({ params, searchParams }: PageProps<"/admin/courses/[id]/lessons/new">) {
  const { id } = await params;
  const { moduleId } = await searchParams;
  if (typeof moduleId !== "string") notFound();
  const mod = await prisma.module.findFirst({
    where: { id: moduleId, courseId: id },
    select: { id: true, title: true, course: { select: { id: true, title: true } } },
  });
  if (!mod) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href={`/admin/courses/${id}#curriculum`} className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> {mod.course.title}
          </Link>
        }
        title="New lesson"
        description={`Module: ${mod.title}`}
      />
      <Panel>
        <LessonForm
          initial={{
            moduleId: mod.id,
            title: "",
            slug: "",
            durationMinutes: 10,
            videoUrl: "",
            content: TEMPLATE,
            isPreview: false,
          }}
        />
      </Panel>
    </>
  );
}
