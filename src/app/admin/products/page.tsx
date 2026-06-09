import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { Button } from "@/components/ui/button";
import { buildSearchHref, readPageParam, readStringParam, type SearchParams } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const pageSize = 10;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolved = await searchParams;
  const q = readStringParam(resolved.q);
  const status = readStringParam(resolved.status);
  const page = readPageParam(resolved.page);
  const queryString = new URLSearchParams();

  if (q) {
    queryString.set("q", q);
  }

  if (status) {
    queryString.set("status", status);
  }

  let products: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    basePrice: unknown;
    isActive: boolean;
    updatedAt: Date;
    _count: { variants: number; categories: number };
  }> = [];
  let total = 0;
  let databaseAvailable = true;

  try {
    const where = {
      ...(q
        ? {
            OR: [{ name: { contains: q } }, { slug: { contains: q } }, { sku: { contains: q } }],
          }
        : {}),
      ...(status ? { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {}),
    };

    [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          basePrice: true,
          isActive: true,
          updatedAt: true,
          _count: {
            select: {
              variants: true,
              categories: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);
  } catch {
    databaseAvailable = false;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        action={
          <Button asChild>
            <Link href="/admin/products/new">New Product</Link>
          </Button>
        }
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Products" }]}
        description="Catalog listing with server-side search, status filter, and pagination."
        title="Products"
      />

      <AdminSectionCard description="Use the current schema to inspect catalog coverage before full CRUD lands." title="Filters">
        <form className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_auto]" method="GET">
          <input className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={q} name="q" placeholder="Search name, slug, or SKU" />
          <select className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={status} name="status">
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <div className="flex gap-2">
            <Button type="submit">Apply</Button>
            <Button asChild type="button" variant="ghost">
              <Link href="/admin/products">Reset</Link>
            </Button>
          </div>
        </form>
      </AdminSectionCard>

      <AdminSectionCard description={`${total} matching product records`} title="Catalog">
        {!databaseAvailable ? (
          <AdminEmptyState
            description="The admin shell is ready, but the database is currently unavailable. Once MySQL is healthy, this table will show live products."
            title="Database unavailable"
          />
        ) : products.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">Product</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Price</th>
                  <th className="pb-3 font-medium">Coverage</th>
                  <th className="pb-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr className="border-t" key={product.id}>
                    <td className="py-4">
                      <Link className="font-medium text-foreground" href={`/admin/products/${product.id}`}>
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-foreground/60">{product.slug}</p>
                    </td>
                    <td className="py-4 text-foreground/72">{product.status}</td>
                    <td className="py-4 text-foreground/72">Rs. {Number(product.basePrice).toLocaleString("en-IN")}</td>
                    <td className="py-4 text-foreground/72">
                      {product._count.variants} variants · {product._count.categories} categories
                    </td>
                    <td className="py-4 text-foreground/72">{product.updatedAt.toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmptyState
            action={
              <Button asChild>
                <Link href="/admin/products/new">Create First Product</Link>
              </Button>
            }
            description="No products match the current filters yet."
            title="No products found"
          />
        )}
      </AdminSectionCard>

      <AdminPagination page={page} pathname="/admin/products" searchParams={queryString} totalPages={totalPages} />
    </div>
  );
}
