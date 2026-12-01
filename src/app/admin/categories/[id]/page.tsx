import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCategoryForAdmin } from "@/server/admin";
import { deleteCategoryAction } from "@/actions/admin";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { CategoryForm } from "@/components/admin/catalogue-forms";
import { Alert } from "@/components/ui/alert";
import { ConfirmForm } from "@/components/ui/confirm-dialog";

export const metadata: Metadata = { title: "Edit category" };

export default async function AdminCategoryPage({ params, searchParams }: PageProps<"/admin/categories/[id]">) {
  const { id } = await params;
  const { error } = await searchParams;
  const category = await getCategoryForAdmin(id);
  if (!category) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href="/admin/categories" className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Categories
          </Link>
        }
        title={category.name}
        description={`${category._count.courses} courses`}
        actions={
          <Link href={`/categories/${category.slug}`} className="text-sm font-semibold text-link hover:underline">
            View on site
          </Link>
        }
      />
      {error === "has-courses" && (
        <Alert tone="error" className="mb-6" live>
          This category still contains courses. Move or delete them before deleting the category.
        </Alert>
      )}
      <div className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <Panel title="Details">
          <CategoryForm initial={category} />
        </Panel>
        <Panel title="Danger zone">
          <p className="mb-4 text-sm text-fg-muted">Categories can only be deleted when they have no courses.</p>
          <ConfirmForm
            action={deleteCategoryAction}
            fields={{ id: category.id }}
            trigger="Delete category"
            triggerVariant="danger"
            title={`Delete “${category.name}”?`}
            description="This cannot be undone."
            confirmLabel="Delete category"
          />
        </Panel>
      </div>
    </>
  );
}
