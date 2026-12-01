import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCategoryOptions } from "@/server/admin";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { CourseForm } from "@/components/admin/catalogue-forms";

export const metadata: Metadata = { title: "New course" };

export default async function NewCoursePage() {
  const categories = await getCategoryOptions();
  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href="/admin/courses" className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Courses
          </Link>
        }
        title="New course"
        description="Create the course, then add modules and lessons."
      />
      <Panel>
        <CourseForm categories={categories} />
      </Panel>
    </>
  );
}
