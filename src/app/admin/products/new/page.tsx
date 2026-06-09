import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";

export default async function NewProductPage() {
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/products", label: "Products" },
          { label: "New" },
        ]}
        description="The route and admin shell are ready. Product CRUD form wiring is the next implementation phase."
        title="New Product"
      />
      <ProductForm brands={brands} categories={categories} />
    </div>
  );
}
