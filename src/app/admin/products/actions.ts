"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ProductStatus, Prisma } from "@prisma/client";

import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(formData: FormData, key: string) {
  const value = readString(formData, key);
  return value || null;
}

function readBoolean(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function readNumber(formData: FormData, key: string, fallback = 0) {
  const raw = readString(formData, key);
  if (!raw) {
    return fallback;
  }

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readStatus(formData: FormData) {
  const status = readString(formData, "status");
  return status === "PUBLISHED" || status === "ARCHIVED" ? status : "DRAFT";
}

function readImageUrls(formData: FormData) {
  return readString(formData, "imageUrls")
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

async function resolveBrandId(formData: FormData) {
  const newBrandName = readString(formData, "brandName");
  const selectedBrandId = readOptionalString(formData, "brandId");

  if (newBrandName) {
    const slug = slugify(newBrandName);
    const brand = await prisma.brand.upsert({
      where: { slug },
      update: {
        name: newBrandName,
        isActive: true,
      },
      create: {
        name: newBrandName,
        slug,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    return brand.id;
  }

  return selectedBrandId || null;
}

function revalidateProductPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/sale");
  revalidatePath("/limited-edition");
  revalidatePath("/search");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/products");

  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

async function buildProductPayload(formData: FormData) {
  const name = readString(formData, "name");
  const slug = slugify(readString(formData, "slug") || name);

  if (!name || !slug) {
    throw new Error("Name and slug are required.");
  }

  const categoryIds = formData
    .getAll("categoryIds")
    .filter((value): value is string => typeof value === "string" && Boolean(value.trim()));

  const imageUrls = readImageUrls(formData);
  const featuredImage = readOptionalString(formData, "featuredImage") || imageUrls[0] || null;
  const brandId = await resolveBrandId(formData);
  const status = readStatus(formData);
  const basePrice = readNumber(formData, "basePrice");

  if (basePrice <= 0) {
    throw new Error("Base price must be greater than zero.");
  }

  const compareAtPrice = readString(formData, "compareAtPrice");
  const payload = {
    name,
    slug,
    shortDescription: readOptionalString(formData, "shortDescription"),
    description: readOptionalString(formData, "description"),
    brandId,
    status: status as ProductStatus,
    basePrice: new Prisma.Decimal(basePrice),
    compareAtPrice: compareAtPrice ? new Prisma.Decimal(readNumber(formData, "compareAtPrice")) : null,
    currency: "INR",
    sku: readOptionalString(formData, "sku"),
    stockQuantity: Math.max(0, Math.round(readNumber(formData, "stockQuantity"))),
    trackInventory: readBoolean(formData, "trackInventory"),
    allowBackorder: readBoolean(formData, "allowBackorder"),
    featuredImage,
    isFeatured: readBoolean(formData, "isFeatured"),
    isActive: readBoolean(formData, "isActive"),
    publishedAt: status === "PUBLISHED" ? new Date() : null,
    metaTitle: readOptionalString(formData, "metaTitle"),
    metaDescription: readOptionalString(formData, "metaDescription"),
    metaKeywords: readOptionalString(formData, "metaKeywords"),
    canonicalUrl: readOptionalString(formData, "canonicalUrl"),
    categoryIds,
    imageUrls,
  };

  return payload;
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();

  const payload = await buildProductPayload(formData);

  const product = await prisma.product.create({
    data: {
      name: payload.name,
      slug: payload.slug,
      shortDescription: payload.shortDescription,
      description: payload.description,
      brandId: payload.brandId,
      status: payload.status,
      basePrice: payload.basePrice,
      compareAtPrice: payload.compareAtPrice,
      currency: payload.currency,
      sku: payload.sku,
      stockQuantity: payload.stockQuantity,
      trackInventory: payload.trackInventory,
      allowBackorder: payload.allowBackorder,
      featuredImage: payload.featuredImage,
      isFeatured: payload.isFeatured,
      isActive: payload.isActive,
      publishedAt: payload.publishedAt,
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      metaKeywords: payload.metaKeywords,
      canonicalUrl: payload.canonicalUrl,
      categories: payload.categoryIds.length
        ? {
            create: payload.categoryIds.map((categoryId) => ({
              categoryId,
            })),
          }
        : undefined,
      images: payload.imageUrls.length
        ? {
            create: payload.imageUrls.map((url, index) => ({
              url,
              position: index,
              alt: payload.name,
            })),
          }
        : undefined,
    },
    select: {
      id: true,
      slug: true,
    },
  });

  revalidateProductPaths(product.slug);
  redirect(`/admin/products/${product.id}`);
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();

  const productId = readString(formData, "productId");

  if (!productId) {
    throw new Error("Product id is required.");
  }

  const payload = await buildProductPayload(formData);

  const product = await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      data: {
        name: payload.name,
        slug: payload.slug,
        shortDescription: payload.shortDescription,
        description: payload.description,
        brandId: payload.brandId,
        status: payload.status,
        basePrice: payload.basePrice,
        compareAtPrice: payload.compareAtPrice,
        sku: payload.sku,
        stockQuantity: payload.stockQuantity,
        trackInventory: payload.trackInventory,
        allowBackorder: payload.allowBackorder,
        featuredImage: payload.featuredImage,
        isFeatured: payload.isFeatured,
        isActive: payload.isActive,
        publishedAt: payload.status === "PUBLISHED" ? new Date() : null,
        metaTitle: payload.metaTitle,
        metaDescription: payload.metaDescription,
        metaKeywords: payload.metaKeywords,
        canonicalUrl: payload.canonicalUrl,
      },
      select: {
        slug: true,
      },
    });

    await tx.productCategory.deleteMany({
      where: { productId },
    });

    if (payload.categoryIds.length) {
      await tx.productCategory.createMany({
        data: payload.categoryIds.map((categoryId) => ({
          productId,
          categoryId,
        })),
      });
    }

    await tx.productImage.deleteMany({
      where: { productId },
    });

    if (payload.imageUrls.length) {
      await tx.productImage.createMany({
        data: payload.imageUrls.map((url, index) => ({
          productId,
          url,
          position: index,
          alt: payload.name,
        })),
      });
    }

    return tx.product.findUniqueOrThrow({
      where: { id: productId },
      select: {
        id: true,
        slug: true,
      },
    });
  });

  revalidateProductPaths(product.slug);
  redirect(`/admin/products/${product.id}`);
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();

  const productId = readString(formData, "productId");
  const slug = readString(formData, "slug");

  if (!productId) {
    throw new Error("Product id is required.");
  }

  try {
    await prisma.product.delete({
      where: { id: productId },
    });
  } catch {
    await prisma.product.update({
      where: { id: productId },
      data: {
        status: "ARCHIVED",
        isActive: false,
      },
    });
  }

  revalidateProductPaths(slug || undefined);
  redirect("/admin/products");
}
