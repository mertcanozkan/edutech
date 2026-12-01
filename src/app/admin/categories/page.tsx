import type { Metadata } from "next";
import Link from "next/link";
import { listCategoriesForAdmin } from "@/server/admin";
import { AdminPageHeader, DataTable, Panel, td, th } from "@/components/admin/admin-ui";
import { CategoryForm } from "@/components/admin/catalogue-forms";
import { CategoryIcon } from "@/components/brand/category-icon";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  const sp = await searchParams;
  const categories = await listCategoriesForAdmin();

  return (
    <>
      <AdminPageHeader title="Categories" description="Organise courses into topic areas." />
      {sp.created && (
        <Alert tone="success" className="mb-6" live>
          Category created.
        </Alert>
      )}
      {sp.deleted && (
        <Alert tone="success" className="mb-6" live>
          Category deleted.
        </Alert>
      )}
      <div className="grid gap-8 xl:grid-cols-[1fr_26rem]">
        <DataTable caption="Categories">
          <thead>
            <tr>
              <th scope="col" className={th}>Category</th>
              <th scope="col" className={th}>Slug</th>
              <th scope="col" className={th}>Courses</th>
              <th scope="col" className={th}>Order</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-bg-subtle/60">
                <td className={td}>
                  <Link href={`/admin/categories/${c.id}`} className="flex items-center gap-3 font-semibold text-link hover:underline">
                    <span className="bg-brand-gradient flex size-9 items-center justify-center rounded-xl text-white">
                      <CategoryIcon name={c.icon} className="size-4" />
                    </span>
                    {c.name}
                  </Link>
                </td>
                <td className={`${td} font-mono text-xs text-fg-muted`}>{c.slug}</td>
                <td className={td}>{c._count.courses}</td>
                <td className={`${td} text-fg-muted`}>{c.sortOrder}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
        <Panel title="Add a category">
          <CategoryForm />
        </Panel>
      </div>
    </>
  );
}
