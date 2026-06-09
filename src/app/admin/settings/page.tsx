import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Settings" }]}
        description="Reserved for commerce settings, store metadata, operational defaults, and coupon rules."
        title="Settings"
      />
      <AdminSectionCard description="This route is intentionally present now so later settings work lands in a stable admin shell." title="Store Settings">
        <AdminEmptyState description="Settings models are not implemented yet. This page is ready for the next schema/content pass." title="Settings not configured yet" />
      </AdminSectionCard>
    </div>
  );
}
