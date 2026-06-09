import { notFound } from "next/navigation";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export default async function AdminProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let product:
    | {
        id: string;
        name: string;
        slug: string;
        status: string;
        sku: string | null;
        shortDescription: string | null;
        description: string | null;
        basePrice: unknown;
        compareAtPrice: unknown;
        isActive: boolean;
        featuredImage: string | null;
        isFeatured: boolean;
        brandId: string | null;
        metaTitle: string | null;
        metaDescription: string | null;
        metaKeywords: string | null;
        canonicalUrl: string | null;
        stockQuantity: number;
        trackInventory: boolean;
        allowBackorder: boolean;
        brand: { id: string; name: string } | null;
        images: Array<{ id: string; url: string; alt: string | null }>;
        categories: Array<{ categoryId: string; category: { id: string; name: string } }>;
        variants: Array<{ id: string; name: string; sku: string; stockQuantity: number }>;
      }
    | null = null;
  let databaseAvailable = true;
  let brands: Array<{ id: string; name: string; slug: string; description: string | null; logoUrl: string | null; isActive: boolean; createdAt: Date; updatedAt: Date }> = [];
  let categories: Array<{ id: string; name: string; slug: string; description: string | null; imageUrl: string | null; parentId: string | null; sortOrder: number; isActive: boolean; createdAt: Date; updatedAt: Date }> = [];

  try {
    [product, brands, categories] = await Promise.all([
      prisma.product.findUnique({
        where: { id },
        include: {
          brand: {
            select: {
              id: true,
              name: true,
            },
          },
          images: {
            orderBy: { position: "asc" },
          },
          categories: {
            include: {
              category: true,
            },
          },
          variants: {
            orderBy: { createdAt: "asc" },
          },
        },
      }),
      prisma.brand.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    ]);
  } catch {
    databaseAvailable = false;
  }

  if (!databaseAvailable) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          breadcrumbs={[
            { href: "/admin/dashboard", label: "Admin" },
            { href: "/admin/products", label: "Products" },
            { label: "Detail" },
          ]}
        description="Database connectivity is required for record-level inspection."
        title="Product Detail"
      />
        <AdminEmptyState
          description="The route is ready, but the current database connection is unavailable."
          title="Database unavailable"
        />
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/products", label: "Products" },
          { label: product.name },
        ]}
        description="Edit core product data, merchandising, categories, media, and SEO without changing the storefront design."
        title={product.name}
      />
      <ProductForm brands={brands} categories={categories} product={product} />
    </div>
  );
}
