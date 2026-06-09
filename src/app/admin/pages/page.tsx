import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";

export default function AdminPagesPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Pages" }]}
        description="Homepage/content management will land here once page and page_section tables are added."
        title="Pages"
      />
      <AdminSectionCard description="Prepared for the database-driven homepage/content management phase." title="Content Pages">
        <AdminEmptyState
          description="No database-backed pages exist yet. The next schema phase will add page management for hero, featured products, categories, testimonials, FAQ, and CTA sections."
          title="Page management not available yet"
        />
      </AdminSectionCard>
    </div>
  );
}
