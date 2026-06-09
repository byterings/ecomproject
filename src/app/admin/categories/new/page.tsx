import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/categories", label: "Categories" },
          { label: "New" },
        ]}
        description="Route scaffold for upcoming category CRUD."
        title="New Category"
      />
      <AdminSectionCard description="Reserved for the category creation form." title="Draft Form">
        <AdminEmptyState description="Phase 5 will add full category create/edit workflow here." title="Category form not implemented yet" />
      </AdminSectionCard>
    </div>
  );
}
