import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";

export default function AdminBlogsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Blogs" }]}
        description="The public blog is still static. This route reserves the admin surface for future DB-backed blog management."
        title="Blogs"
      />
      <AdminSectionCard description="Static blog content has not been migrated into the database." title="Editorial">
        <AdminEmptyState
          description="Blog CRUD is not implemented yet. Once a blog schema exists, this page can reuse the same admin patterns as products and categories."
          title="Blog management not available yet"
        />
      </AdminSectionCard>
    </div>
  );
}
