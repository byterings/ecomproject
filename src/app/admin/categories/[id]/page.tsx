import { notFound } from "next/navigation";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { prisma } from "@/lib/prisma";

export default async function CategoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let category:
    | {
        id: string;
        name: string;
        slug: string;
        description: string | null;
        imageUrl: string | null;
        isActive: boolean;
        sortOrder: number;
        parent: { name: string } | null;
        children: Array<{ id: string; name: string }>;
      }
    | null = null;
  let databaseAvailable = true;

  try {
    category = await prisma.category.findUnique({
      where: { id },
      include: {
        parent: {
          select: {
            name: true,
          },
        },
        children: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  } catch {
    databaseAvailable = false;
  }

  if (!databaseAvailable) {
    return (
      <AdminEmptyState description="The database is currently unavailable for category detail lookup." title="Database unavailable" />
    );
  }

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/categories", label: "Categories" },
          { label: category.name },
        ]}
        description="Read-only category detail view using the current schema."
        title={category.name}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <AdminSectionCard title="Core Details">
          <dl className="grid gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Slug</dt>
              <dd className="mt-1 text-foreground">{category.slug}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Parent</dt>
              <dd className="mt-1 text-foreground">{category.parent?.name || "Root"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Sort Order</dt>
              <dd className="mt-1 text-foreground">{category.sortOrder}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">State</dt>
              <dd className="mt-1 text-foreground">{category.isActive ? "Active" : "Inactive"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-foreground/72">{category.description || "No description added yet."}</p>
        </AdminSectionCard>
        <AdminSectionCard title="Children">
          {category.children.length ? (
            <div className="space-y-2 text-sm text-foreground/72">
              {category.children.map((child) => (
                <p key={child.id}>{child.name}</p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-foreground/72">No child categories linked.</p>
          )}
        </AdminSectionCard>
      </div>
    </div>
  );
}
