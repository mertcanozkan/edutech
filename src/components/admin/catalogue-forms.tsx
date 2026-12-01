"use client";

import { useActionState, useState } from "react";
import { Eye, Pencil, Plus } from "lucide-react";
import { addModuleAction, saveCategoryAction, saveCourseAction, saveLessonAction } from "@/actions/admin";
import { Alert } from "@/components/ui/alert";
import { Checkbox, Field, Input, Select, Textarea, describedBy } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ErrorSummary } from "@/components/forms/error-summary";
import { Markdown } from "@/components/learn/markdown";
import { CategoryIcon, CATEGORY_ICON_NAMES } from "@/components/brand/category-icon";
import { LEVEL_LABELS } from "@/lib/constants";
import { cn, slugify } from "@/lib/utils";
import { initialActionState } from "@/lib/validation/common";

/** Title input that auto-fills the slug until the slug is edited manually. */
function useSlugSync(initialTitle: string, initialSlug: string) {
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [touched, setTouched] = useState(Boolean(initialSlug));
  return {
    title,
    slug,
    onTitle: (v: string) => {
      setTitle(v);
      if (!touched) setSlug(slugify(v));
    },
    onSlug: (v: string) => {
      setTouched(true);
      setSlug(v);
    },
  };
}

// ── Category ─────────────────────────────────────────────────

export interface CategoryValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  sortOrder: number;
}

export function CategoryForm({ initial }: { initial?: CategoryValues }) {
  const [state, action] = useActionState(saveCategoryAction, initialActionState);
  const e = state.errors ?? {};
  const sync = useSlugSync(initial?.name ?? "", initial?.slug ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "book-open");

  return (
    <form action={action} noValidate className="space-y-5">
      {state.ok && state.message && (
        <Alert tone="success" live>
          {state.message}
        </Alert>
      )}
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" required error={e.name}>
          <Input id="name" name="name" value={sync.title} onChange={(ev) => sync.onTitle(ev.target.value)} invalid={Boolean(e.name)} aria-describedby={describedBy("name", { error: e.name })} />
        </Field>
        <Field id="slug" label="URL slug" required hint="Used in the web address" error={e.slug}>
          <Input id="slug" name="slug" value={sync.slug} onChange={(ev) => sync.onSlug(ev.target.value)} invalid={Boolean(e.slug)} aria-describedby={describedBy("slug", { hint: true, error: e.slug })} />
        </Field>
      </div>
      <Field id="description" label="Description" required error={e.description}>
        <Textarea id="description" name="description" defaultValue={state.values?.description ?? initial?.description} invalid={Boolean(e.description)} maxLength={400} />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-fg">Icon</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_ICON_NAMES.map((name) => (
            <label
              key={name}
              className={cn(
                "flex size-11 cursor-pointer items-center justify-center rounded-xl ring-1 ring-inset transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-ring",
                icon === name ? "bg-brand-gradient text-white ring-transparent" : "bg-bg-elevated text-fg-muted ring-line hover:text-fg",
              )}
            >
              <input type="radio" name="icon" value={name} checked={icon === name} onChange={() => setIcon(name)} className="sr-only" />
              <CategoryIcon name={name} className="size-5" />
              <span className="sr-only">{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="sortOrder" label="Sort order" hint="Lower numbers appear first" error={e.sortOrder} className="max-w-40">
        <Input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={state.values?.sortOrder ?? initial?.sortOrder ?? 0} aria-describedby="sortOrder-hint" />
      </Field>
      <SubmitButton pendingLabel="Saving…">{initial?.id ? "Save category" : "Create category"}</SubmitButton>
    </form>
  );
}

// ── Course ───────────────────────────────────────────────────

export interface CourseValues {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  categoryId: string;
  level: string;
  instructorName: string;
  outcomes: string;
  coverImageUrl: string;
  isFree: boolean;
  isPublished: boolean;
  isFeatured: boolean;
}

const COURSE_LABELS: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  subtitle: "Subtitle",
  description: "Description",
  categoryId: "Category",
  level: "Level",
  instructorName: "Instructor",
  coverImageUrl: "Cover image URL",
};

export function CourseForm({
  initial,
  categories,
}: {
  initial?: CourseValues;
  categories: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(saveCourseAction, initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  const sync = useSlugSync(initial?.title ?? "", initial?.slug ?? "");
  const bool = (k: "isFree" | "isPublished" | "isFeatured") => (v ? v[k] === "on" : Boolean(initial?.[k]));

  return (
    <form action={action} noValidate className="space-y-5">
      {state.ok && state.message && (
        <Alert tone="success" live>
          {state.message}
        </Alert>
      )}
      <ErrorSummary errors={e} labels={COURSE_LABELS} />
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="title" label="Title" required error={e.title}>
          <Input id="title" name="title" value={sync.title} onChange={(ev) => sync.onTitle(ev.target.value)} invalid={Boolean(e.title)} />
        </Field>
        <Field id="slug" label="URL slug" required error={e.slug}>
          <Input id="slug" name="slug" value={sync.slug} onChange={(ev) => sync.onSlug(ev.target.value)} invalid={Boolean(e.slug)} />
        </Field>
      </div>
      <Field id="subtitle" label="Subtitle" required error={e.subtitle}>
        <Input id="subtitle" name="subtitle" defaultValue={v?.subtitle ?? initial?.subtitle} invalid={Boolean(e.subtitle)} />
      </Field>
      <Field id="description" label="Description" required hint="Markdown supported" error={e.description}>
        <Textarea id="description" name="description" className="min-h-40" defaultValue={v?.description ?? initial?.description} invalid={Boolean(e.description)} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field id="categoryId" label="Category" required error={e.categoryId}>
          <Select id="categoryId" name="categoryId" defaultValue={v?.categoryId ?? initial?.categoryId ?? ""} invalid={Boolean(e.categoryId)}>
            <option value="">Select…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="level" label="Level" required error={e.level}>
          <Select id="level" name="level" defaultValue={v?.level ?? initial?.level ?? "BEGINNER"}>
            {Object.entries(LEVEL_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="instructorName" label="Instructor" required error={e.instructorName}>
          <Input id="instructorName" name="instructorName" defaultValue={v?.instructorName ?? initial?.instructorName} invalid={Boolean(e.instructorName)} />
        </Field>
      </div>
      <Field id="outcomes" label="Learning outcomes" optional hint="One per line (up to 12)" error={e.outcomes}>
        <Textarea id="outcomes" name="outcomes" defaultValue={v?.outcomes ?? initial?.outcomes} aria-describedby="outcomes-hint" />
      </Field>
      <Field id="coverImageUrl" label="Cover image URL" optional hint="Leave blank to use generated artwork" error={e.coverImageUrl}>
        <Input id="coverImageUrl" name="coverImageUrl" type="url" defaultValue={v?.coverImageUrl ?? initial?.coverImageUrl} invalid={Boolean(e.coverImageUrl)} aria-describedby="coverImageUrl-hint" />
      </Field>
      <fieldset className="grid gap-4 rounded-2xl border border-line p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-semibold text-fg">Visibility & access</legend>
        <Checkbox id="isPublished" name="isPublished" defaultChecked={bool("isPublished")} label="Published" description="Visible in the catalogue" />
        <Checkbox id="isFree" name="isFree" defaultChecked={bool("isFree")} label="Free course" description="Free members can choose it" />
        <Checkbox id="isFeatured" name="isFeatured" defaultChecked={bool("isFeatured")} label="Featured" description="Shown on the home page" />
      </fieldset>
      <SubmitButton pendingLabel="Saving…">{initial?.id ? "Save course" : "Create course"}</SubmitButton>
    </form>
  );
}

// ── Module ───────────────────────────────────────────────────

export function AddModuleForm({ courseId }: { courseId: string }) {
  const [state, action] = useActionState(addModuleAction, initialActionState);
  return (
    // React resets uncontrolled fields after the action completes.
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <input type="hidden" name="courseId" value={courseId} />
      <Field id="new-module-title" label="New module title" error={state.errors?.title} className="flex-1">
        <Input id="new-module-title" name="title" placeholder="e.g. Getting started" invalid={Boolean(state.errors?.title)} />
      </Field>
      <SubmitButton variant="secondary" pendingLabel="Adding…">
        <Plus className="size-4" aria-hidden /> Add module
      </SubmitButton>
    </form>
  );
}

// ── Lesson ───────────────────────────────────────────────────

export interface LessonValues {
  lessonId?: string;
  moduleId: string;
  title: string;
  slug: string;
  durationMinutes: number;
  videoUrl: string;
  content: string;
  isPreview: boolean;
}

export function LessonForm({ initial }: { initial: LessonValues }) {
  const [state, action] = useActionState(saveLessonAction, initialActionState);
  const e = state.errors ?? {};
  const v = state.values;
  const sync = useSlugSync(initial.title, initial.slug);
  const [content, setContent] = useState(initial.content);
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <form action={action} noValidate className="space-y-5">
      <ErrorSummary errors={e} labels={{ title: "Title", slug: "Slug", durationMinutes: "Duration", videoUrl: "Video URL", content: "Content" }} />
      {initial.lessonId && <input type="hidden" name="lessonId" value={initial.lessonId} />}
      <input type="hidden" name="moduleId" value={initial.moduleId} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="title" label="Lesson title" required error={e.title}>
          <Input id="title" name="title" value={sync.title} onChange={(ev) => sync.onTitle(ev.target.value)} invalid={Boolean(e.title)} />
        </Field>
        <Field id="slug" label="URL slug" required error={e.slug}>
          <Input id="slug" name="slug" value={sync.slug} onChange={(ev) => sync.onSlug(ev.target.value)} invalid={Boolean(e.slug)} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
        <Field id="durationMinutes" label="Minutes" required error={e.durationMinutes}>
          <Input id="durationMinutes" name="durationMinutes" type="number" min={1} max={600} defaultValue={v?.durationMinutes ?? initial.durationMinutes} invalid={Boolean(e.durationMinutes)} />
        </Field>
        <Field id="videoUrl" label="Video URL" optional hint="YouTube or Vimeo link" error={e.videoUrl}>
          <Input id="videoUrl" name="videoUrl" type="url" defaultValue={v?.videoUrl ?? initial.videoUrl} invalid={Boolean(e.videoUrl)} aria-describedby="videoUrl-hint" />
        </Field>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="content" className="text-sm font-semibold text-fg">
            Content <span className="font-normal text-fg-subtle">(Markdown)</span>
          </label>
          <div role="tablist" aria-label="Editor mode" className="inline-flex rounded-xl bg-bg-subtle p-1">
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold",
                  tab === t ? "bg-bg-elevated text-fg shadow-sm" : "text-fg-muted",
                )}
              >
                {t === "write" ? <Pencil className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
                {t === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          id="content"
          name="content"
          value={content}
          onChange={(ev) => setContent(ev.target.value)}
          className={cn("min-h-96 font-mono text-sm", tab !== "write" && "hidden")}
          invalid={Boolean(e.content)}
        />
        {tab === "preview" && (
          <div className="min-h-96 rounded-xl border border-line bg-bg-elevated p-5">
            <Markdown>{content || "_Nothing to preview yet._"}</Markdown>
          </div>
        )}
        {e.content && <p className="mt-1.5 text-sm font-medium text-rose-700 dark:text-rose-400">{e.content[0]}</p>}
      </div>

      <Checkbox
        id="isPreview"
        name="isPreview"
        defaultChecked={v ? v.isPreview === "on" : initial.isPreview}
        label="Free preview"
        description="Anyone can view this lesson, even without access to the course."
      />
      <SubmitButton pendingLabel="Saving…">{initial.lessonId ? "Save lesson" : "Create lesson"}</SubmitButton>
    </form>
  );
}
