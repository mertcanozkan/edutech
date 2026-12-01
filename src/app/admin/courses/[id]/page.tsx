import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Eye, Pencil, Plus, Video } from "lucide-react";
import { getCategoryOptions, getCourseForAdmin } from "@/server/admin";
import {
  deleteCourseAction,
  deleteLessonAction,
  deleteModuleAction,
  moveLessonAction,
  moveModuleAction,
  renameModuleAction,
} from "@/actions/admin";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { AddModuleForm, CourseForm } from "@/components/admin/catalogue-forms";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ConfirmForm } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/misc";
import { formatDuration } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit course" };

function MoveButton({
  action,
  idField,
  id,
  direction,
  label,
  disabled,
}: {
  action: (fd: FormData) => Promise<void>;
  idField: string;
  id: string;
  direction: "up" | "down";
  label: string;
  disabled: boolean;
}) {
  const Icon = direction === "up" ? ArrowUp : ArrowDown;
  return (
    <form action={action}>
      <input type="hidden" name={idField} value={id} />
      <input type="hidden" name="direction" value={direction} />
      <button
        type="submit"
        disabled={disabled}
        className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted hover:bg-bg-subtle hover:text-fg disabled:opacity-30"
      >
        <Icon className="size-4" aria-hidden />
        <span className="sr-only">{label}</span>
      </button>
    </form>
  );
}

export default async function AdminCoursePage({ params, searchParams }: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const [course, categories] = await Promise.all([getCourseForAdmin(id), getCategoryOptions()]);
  if (!course) notFound();
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href="/admin/courses" className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Courses
          </Link>
        }
        title={course.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {course.isPublished ? <Badge tone="success">Published</Badge> : <Badge tone="warning">Draft</Badge>}
            {course.isFree ? <Badge tone="success">Free</Badge> : <Badge tone="gold">Premium</Badge>}
            <span>
              {course.modules.length} modules · {lessonCount} lessons · {course._count.enrolments} students
            </span>
          </span>
        }
        actions={
          <ButtonLink href={`/courses/${course.slug}`} variant="secondary" size="sm">
            <Eye className="size-4" aria-hidden /> View on site
          </ButtonLink>
        }
      />

      {sp.created && (
        <Alert tone="success" className="mb-6" live>
          Course created. Now add modules and lessons below.
        </Alert>
      )}
      {sp.lessonSaved && (
        <Alert tone="success" className="mb-6" live>
          Lesson saved.
        </Alert>
      )}

      <div className="space-y-8">
        <Panel id="curriculum" title="Curriculum" description="Modules and lessons, in the order students see them.">
          {course.modules.length === 0 ? (
            <EmptyState title="No modules yet" className="mb-6">
              Add your first module to start building the course.
            </EmptyState>
          ) : (
            <ol className="mb-6 space-y-4">
              {course.modules.map((m, mi) => (
                <li key={m.id} className="rounded-2xl border border-line bg-bg">
                  <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                      {mi + 1}
                    </span>
                    <form action={renameModuleAction} className="flex min-w-0 flex-1 items-center gap-2">
                      <input type="hidden" name="moduleId" value={m.id} />
                      <label htmlFor={`module-${m.id}`} className="sr-only">
                        Module {mi + 1} title
                      </label>
                      <input
                        id={`module-${m.id}`}
                        name="title"
                        defaultValue={m.title}
                        required
                        className="h-9 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 font-semibold text-fg hover:border-line focus:border-brand-500 focus:bg-bg-elevated"
                      />
                      <button type="submit" className="h-8 rounded-lg px-2.5 text-xs font-semibold text-link hover:bg-bg-subtle">
                        Save<span className="sr-only"> module title</span>
                      </button>
                    </form>
                    <div className="flex items-center">
                      <MoveButton action={moveModuleAction} idField="moduleId" id={m.id} direction="up" label={`Move module ${m.title} up`} disabled={mi === 0} />
                      <MoveButton action={moveModuleAction} idField="moduleId" id={m.id} direction="down" label={`Move module ${m.title} down`} disabled={mi === course.modules.length - 1} />
                      <ConfirmForm
                        action={deleteModuleAction}
                        fields={{ moduleId: m.id }}
                        trigger={<span className="text-xs">Delete</span>}
                        triggerVariant="ghost"
                        title={`Delete module “${m.title}”?`}
                        description={`This permanently deletes the module and its ${m.lessons.length} lessons, including student progress on them.`}
                        confirmLabel="Delete module"
                      />
                    </div>
                  </div>
                  <ul className="divide-y divide-line">
                    {m.lessons.map((l, li) => (
                      <li key={l.id} className="flex flex-wrap items-center gap-2 px-3 py-2 pl-12">
                        <span className="min-w-0 flex-1">
                          <span className="font-medium text-fg">{l.title}</span>
                          <span className="ml-2 inline-flex flex-wrap items-center gap-1.5 align-middle text-xs text-fg-muted">
                            {formatDuration(l.durationMinutes)}
                            {l.isPreview && <Badge tone="brand">Preview</Badge>}
                            {l.videoUrl && <Video className="size-3.5" aria-label="Has video" />}
                          </span>
                        </span>
                        <div className="flex items-center">
                          <MoveButton action={moveLessonAction} idField="lessonId" id={l.id} direction="up" label={`Move ${l.title} up`} disabled={li === 0} />
                          <MoveButton action={moveLessonAction} idField="lessonId" id={l.id} direction="down" label={`Move ${l.title} down`} disabled={li === m.lessons.length - 1} />
                          <Link
                            href={`/admin/courses/${course.id}/lessons/${l.id}`}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted hover:bg-bg-subtle hover:text-fg"
                          >
                            <Pencil className="size-4" aria-hidden />
                            <span className="sr-only">Edit {l.title}</span>
                          </Link>
                          <ConfirmForm
                            action={deleteLessonAction}
                            fields={{ lessonId: l.id }}
                            trigger={<span className="text-xs">Delete</span>}
                            triggerVariant="ghost"
                            title={`Delete lesson “${l.title}”?`}
                            description="This permanently deletes the lesson and any student progress on it."
                            confirmLabel="Delete lesson"
                          />
                        </div>
                      </li>
                    ))}
                    <li className="px-3 py-2 pl-12">
                      <Link
                        href={`/admin/courses/${course.id}/lessons/new?moduleId=${m.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-link hover:bg-bg-subtle"
                      >
                        <Plus className="size-4" aria-hidden /> Add lesson<span className="sr-only"> to {m.title}</span>
                      </Link>
                    </li>
                  </ul>
                </li>
              ))}
            </ol>
          )}
          <AddModuleForm courseId={course.id} />
        </Panel>

        <Panel title="Course details">
          <CourseForm
            categories={categories}
            initial={{
              id: course.id,
              title: course.title,
              slug: course.slug,
              subtitle: course.subtitle,
              description: course.description,
              categoryId: course.categoryId,
              level: course.level,
              instructorName: course.instructorName,
              outcomes: course.outcomes.join("\n"),
              coverImageUrl: course.coverImageUrl ?? "",
              isFree: course.isFree,
              isPublished: course.isPublished,
              isFeatured: course.isFeatured,
            }}
          />
        </Panel>

        <Panel title="Danger zone">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-fg-muted">
              Deleting a course removes all modules, lessons, enrolments and progress. Consider unpublishing instead.
            </p>
            <ConfirmForm
              action={deleteCourseAction}
              fields={{ id: course.id }}
              trigger="Delete course"
              triggerVariant="danger"
              title={`Delete “${course.title}”?`}
              description={`This permanently deletes the course and affects ${course._count.enrolments} enrolled students. This cannot be undone.`}
              confirmLabel="Delete course permanently"
            />
          </div>
        </Panel>
      </div>
    </>
  );
}
