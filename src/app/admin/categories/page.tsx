import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage() {
  let categories: Array<{
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    parent: { name: string } | null;
    _count: { products: number; children: number };
  }> = [];
  let databaseAvailable = true;

  try {
    categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        parent: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            products: true,
            children: true,
          },
        },
      },
    });
  } catch {
    databaseAvailable = false;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        action={
          <Button asChild>
            <Link href="/admin/categories/new">New Category</Link>
          </Button>
        }
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Categories" }]}
        description="Category tree inspection using the existing schema."
        title="Categories"
      />

      <AdminSectionCard description={`${categories.length} category records`} title="Category List">
        {!databaseAvailable ? (
          <AdminEmptyState description="Database connectivity is required to inspect categories." title="Database unavailable" />
        ) : categories.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Parent</th>
                  <th className="pb-3 font-medium">Products</th>
                  <th className="pb-3 font-medium">Children</th>
                  <th className="pb-3 font-medium">State</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr className="border-t" key={category.id}>
                    <td className="py-4">
                      <Link className="font-medium text-foreground" href={`/admin/categories/${category.id}`}>
                        {category.name}
                      </Link>
                      <p className="mt-1 text-xs text-foreground/60">{category.slug}</p>
                    </td>
                    <td className="py-4 text-foreground/72">{category.parent?.name || "Root"}</td>
                    <td className="py-4 text-foreground/72">{category._count.products}</td>
                    <td className="py-4 text-foreground/72">{category._count.children}</td>
                    <td className="py-4 text-foreground/72">{category.isActive ? "Active" : "Inactive"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmptyState description="No categories exist yet." title="No categories found" />
        )}
      </AdminSectionCard>
    </div>
  );
}
