import { Brand, Category } from "@prisma/client";

import { createProductAction, deleteProductAction, updateProductAction } from "@/app/admin/products/actions";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { Button } from "@/components/ui/button";

type ProductWithRelations = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  status: string;
  basePrice: unknown;
  compareAtPrice: unknown;
  sku: string | null;
  stockQuantity: number;
  trackInventory: boolean;
  allowBackorder: boolean;
  featuredImage: string | null;
  isFeatured: boolean;
  isActive: boolean;
  brandId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  canonicalUrl: string | null;
  categories: Array<{ categoryId: string }>;
  images: Array<{ url: string }>;
  brand: Pick<Brand, "id" | "name"> | null;
};

export function ProductForm({
  product,
  brands,
  categories,
}: {
  product?: ProductWithRelations;
  brands: Brand[];
  categories: Category[];
}) {
  const selectedCategoryIds = new Set(product?.categories.map((item) => item.categoryId) ?? []);
  const imageUrls = product?.images.map((image) => image.url).join("\n") ?? "";

  return (
    <div className="space-y-6">
      <form action={product ? updateProductAction : createProductAction} className="space-y-6">
        {product ? <input name="productId" type="hidden" value={product.id} /> : null}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <AdminSectionCard description="Core storefront content shown in product cards and detail pages." title="Product Content">
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm">
                <span>Name</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.name ?? ""} name="name" required />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Slug</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.slug ?? ""} name="slug" placeholder="auto-generated if blank" />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Short Description</span>
                <textarea className="min-h-24 rounded-lg border bg-background px-3 py-2" defaultValue={product?.shortDescription ?? ""} name="shortDescription" />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Description</span>
                <textarea className="min-h-40 rounded-lg border bg-background px-3 py-2" defaultValue={product?.description ?? ""} name="description" />
              </label>
            </div>
          </AdminSectionCard>

          <AdminSectionCard description="Pricing, publish status, and inventory." title="Commerce Settings">
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm">
                <span>Status</span>
                <select className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.status ?? "DRAFT"} name="status">
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  <span>Base Price</span>
                  <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product ? Number(product.basePrice) : ""} min="0" name="basePrice" required step="0.01" type="number" />
                </label>
                <label className="grid gap-2 text-sm">
                  <span>Compare At Price</span>
                  <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.compareAtPrice ? Number(product.compareAtPrice) : ""} min="0" name="compareAtPrice" step="0.01" type="number" />
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  <span>SKU</span>
                  <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.sku ?? ""} name="sku" />
                </label>
                <label className="grid gap-2 text-sm">
                  <span>Inventory</span>
                  <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.stockQuantity ?? 0} min="0" name="stockQuantity" type="number" />
                </label>
              </div>
              <div className="grid gap-3 text-sm">
                <label className="flex items-center gap-3">
                  <input defaultChecked={product?.trackInventory ?? true} name="trackInventory" type="checkbox" />
                  Track inventory
                </label>
                <label className="flex items-center gap-3">
                  <input defaultChecked={product?.allowBackorder ?? false} name="allowBackorder" type="checkbox" />
                  Allow backorders
                </label>
                <label className="flex items-center gap-3">
                  <input defaultChecked={product?.isFeatured ?? false} name="isFeatured" type="checkbox" />
                  Featured product
                </label>
                <label className="flex items-center gap-3">
                  <input defaultChecked={product?.isActive ?? true} name="isActive" type="checkbox" />
                  Active on storefront
                </label>
              </div>
            </div>
          </AdminSectionCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <AdminSectionCard description="Assign an existing brand or create one inline by name." title="Brand and Categories">
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm">
                <span>Existing Brand</span>
                <select className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.brandId ?? ""} name="brandId">
                  <option value="">No brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm">
                <span>New Brand Name</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.brand?.name ?? ""} name="brandName" placeholder="Creates or reuses by slug" />
              </label>
              <div className="grid gap-2 text-sm">
                <span>Categories</span>
                <div className="grid gap-2 rounded-lg border bg-background p-3 md:grid-cols-2">
                  {categories.map((category) => (
                    <label className="flex items-center gap-2" key={category.id}>
                      <input defaultChecked={selectedCategoryIds.has(category.id)} name="categoryIds" type="checkbox" value={category.id} />
                      <span>{category.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </AdminSectionCard>

          <AdminSectionCard description="Primary image and gallery URLs stored in the database." title="Images">
            <div className="grid gap-4">
              <label className="grid gap-2 text-sm">
                <span>Featured Image URL</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.featuredImage ?? ""} name="featuredImage" />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Gallery Image URLs</span>
                <textarea className="min-h-40 rounded-lg border bg-background px-3 py-2" defaultValue={imageUrls} name="imageUrls" placeholder="One image URL per line" />
              </label>
            </div>
          </AdminSectionCard>
        </div>

        <AdminSectionCard description="Search-engine fields for product detail pages." title="SEO">
          <div className="grid gap-4">
            <label className="grid gap-2 text-sm">
              <span>Meta Title</span>
              <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.metaTitle ?? ""} name="metaTitle" />
            </label>
            <label className="grid gap-2 text-sm">
              <span>Meta Description</span>
              <textarea className="min-h-24 rounded-lg border bg-background px-3 py-2" defaultValue={product?.metaDescription ?? ""} name="metaDescription" />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                <span>Meta Keywords</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.metaKeywords ?? ""} name="metaKeywords" />
              </label>
              <label className="grid gap-2 text-sm">
                <span>Canonical URL</span>
                <input className="h-10 rounded-lg border bg-background px-3" defaultValue={product?.canonicalUrl ?? ""} name="canonicalUrl" />
              </label>
            </div>
          </div>
        </AdminSectionCard>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">{product ? "Update Product" : "Create Product"}</Button>
          {product ? <input name="slug" type="hidden" value={product.slug} /> : null}
        </div>
      </form>

      {product ? (
        <AdminSectionCard description="Removes the product and dependent images/category joins." title="Danger Zone">
          <form action={deleteProductAction}>
            <input name="productId" type="hidden" value={product.id} />
            <input name="slug" type="hidden" value={product.slug} />
            <Button type="submit" variant="ghost">
              Delete Product
            </Button>
          </form>
        </AdminSectionCard>
      ) : null}
    </div>
  );
}
