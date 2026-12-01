import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLessonForAdmin } from "@/server/admin";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { LessonForm } from "@/components/admin/catalogue-forms";

export const metadata: Metadata = { title: "Edit lesson" };

export default async function EditLessonPage({ params }: PageProps<"/admin/courses/[id]/lessons/[lessonId]">) {
  const { id, lessonId } = await params;
  const lesson = await getLessonForAdmin(lessonId);
  if (!lesson || lesson.module.courseId !== id) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href={`/admin/courses/${id}#curriculum`} className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Back to curriculum
          </Link>
        }
        title={lesson.title}
        description={`Module: ${lesson.module.title}`}
      />
      <Panel>
        <LessonForm
          initial={{
            lessonId: lesson.id,
            moduleId: lesson.moduleId,
            title: lesson.title,
            slug: lesson.slug,
            durationMinutes: lesson.durationMinutes,
            videoUrl: lesson.videoUrl ?? "",
            content: lesson.content,
            isPreview: lesson.isPreview,
          }}
        />
      </Panel>
    </>
  );
}
