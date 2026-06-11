import { PrismaClient, ProductStatus, ReviewStatus, UserRole } from "@prisma/client";
import { createHash, scryptSync, randomBytes } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

const brands = [
  {
    name: "Eco Era Studio",
    slug: "eco-era-studio",
    description: "Minimal cotton-led essentials with a quiet premium finish.",
    logoUrl: "/images/6191bb201ad854e9c8dbb108dba3ad09ea879162.jpg",
  },
  {
    name: "Ivory Loom",
    slug: "ivory-loom",
    description: "Relaxed tailoring and airy silhouettes in warm neutrals.",
    logoUrl: "/images/61d8659c8614611e5a2c724182c16f2405d1ec42.jpg",
  },
  {
    name: "Petal Form",
    slug: "petal-form",
    description: "Softly structured dresses and occasion pieces.",
    logoUrl: "/images/e8b9022bd29c991ff2cedafee53772f654258d14.jpg",
  },
  {
    name: "Canvas Cotton",
    slug: "canvas-cotton",
    description: "Daywear capsules designed around movement and breathability.",
    logoUrl: "/images/fda197967661d5ea0dc28623be8f1c81b150e1d5.jpg",
  },
  {
    name: "Still Tide",
    slug: "still-tide",
    description: "Limited seasonal drops with understated statement detailing.",
    logoUrl: "/images/de8c61e8d3e0d704736bf3931368a6283f815437.jpg",
  },
];

const categories = [
  { name: "Comfort", slug: "comfort", description: "Everyday cotton essentials for all-day wear.", imageUrl: "/images/cd281513526e0acd158c43cef4c80fa1d16ba0ec.jpg" },
  { name: "Party", slug: "party", description: "Occasion-ready silhouettes with a clean modern finish.", imageUrl: "/images/1bbf0396294deffd697e1ce7ba41148b5c9e0938.jpg" },
  { name: "Sale", slug: "sale", description: "Current markdowns across signature cotton pieces.", imageUrl: "/images/d61d2d5e64614f1cfcec20c6a0e42475a7ac6fb8.jpg" },
  { name: "Limited Edition", slug: "limited-edition", description: "Small-batch seasonal pieces with premium detailing.", imageUrl: "/images/9ae02725f6a32505e931157641e0aad29e276c8c.jpg" },
  { name: "Co-ord Set", slug: "co-ord-set", description: "Matching sets designed for quiet polish.", imageUrl: "/images/d61d2d5e64614f1cfcec20c6a0e42475a7ac6fb8.jpg" },
  { name: "Dresses", slug: "dresses", description: "Fluid cotton dresses for day and evening wear.", imageUrl: "/images/05d39e4e8c6e88b20cde26363187635a093cc8e4.jpg" },
  { name: "Trouser & Skirts", slug: "trouser-skirts", description: "Relaxed bottoms with modern proportions.", imageUrl: "/images/9d8a421fbfaa0e45a85f1281e76525510b4b345b.jpg" },
  { name: "Knitwear", slug: "knitwear", description: "Light layering pieces in tactile natural textures.", imageUrl: "/images/6333ad6af68350a299097dc1113d6e4fd45a981d.jpg" },
  { name: "New Arrivals", slug: "new-arrivals", description: "Fresh additions to the Eco Era catalog.", imageUrl: "/images/54ec55f8ccca1d65c81a8d10b27064a6432b3524.jpg" },
  { name: "Cotton Essentials", slug: "cotton-essentials", description: "The core wardrobe building blocks of the collection.", imageUrl: "/images/7aa441af31263a91ad0613ed416811539ae82d88.jpg" },
];

const imagePool = [
  "/images/05d39e4e8c6e88b20cde26363187635a093cc8e4.jpg",
  "/images/0b8802bf46a4a3e081b6f0fa280b8f3bc7c6f195.jpg",
  "/images/1462111debe391306fec4193f572488f79234678.jpg",
  "/images/1bbf0396294deffd697e1ce7ba41148b5c9e0938.jpg",
  "/images/29a88ce6942412ece3682547a135b27910631cce.jpg",
  "/images/2c4303ecfaf73061fe46001defff273ddbecbf45.jpg",
  "/images/3719a7e8985bb6b6572256b27183ac8568042212.jpg",
  "/images/5328c55264d443556f3c127d0801497236e12589.jpg",
  "/images/54ec55f8ccca1d65c81a8d10b27064a6432b3524.jpg",
  "/images/61d8659c8614611e5a2c724182c16f2405d1ec42.jpg",
  "/images/6808f0188314463b7dde1f7b47b078b03f5235c3.jpg",
  "/images/7aa441af31263a91ad0613ed416811539ae82d88.jpg",
  "/images/856bcdf5419cf5bed3ebb6b738b5139d54c8aa19.jpg",
  "/images/9ae02725f6a32505e931157641e0aad29e276c8c.jpg",
  "/images/9d8a421fbfaa0e45a85f1281e76525510b4b345b.jpg",
  "/images/b5e5533572a962d1911a33ea18e0733949877027.jpg",
  "/images/c70fbb1c267020bd03dc8c787f48733adf9da622.jpg",
  "/images/cd281513526e0acd158c43cef4c80fa1d16ba0ec.jpg",
  "/images/d61d2d5e64614f1cfcec20c6a0e42475a7ac6fb8.jpg",
  "/images/de8c61e8d3e0d704736bf3931368a6283f815437.jpg",
  "/images/e51b033cb8b5ee5d49f0371d78777d1cdb7d1110.jpg",
  "/images/e8b9022bd29c991ff2cedafee53772f654258d14.jpg",
  "/images/f804b811d7c6a178eb4a4d1c077444c913a84a9b.jpg",
];

const productBlueprints = [
  ["SolBlush Shirt", "solblush-shirt", 2499, 2999, ["comfort", "new-arrivals", "cotton-essentials"], 0, true, true],
  ["LemonLush Tee", "lemonlush-tee", 1499, null, ["comfort", "cotton-essentials"], 1, false, false],
  ["BreezeBloom Top", "breezebloom-top", 1999, 2399, ["comfort", "sale", "new-arrivals"], 2, true, false],
  ["AzureDawn Overshirt", "azuredawn-overshirt", 1899, null, ["comfort", "cotton-essentials"], 3, false, false],
  ["Quiet Tide Kurta", "quiet-tide-kurta", 2799, 3299, ["comfort", "new-arrivals"], 4, true, false],
  ["Twilight Bloom Dress", "twilight-bloom-dress", 3500, 3999, ["party", "dresses", "limited-edition"], 5, true, true],
  ["Summer Dusk Dress", "summer-dusk-dress", 3099, 3599, ["party", "dresses"], 6, false, false],
  ["PetalWhirl Gown", "petalwhirl-gown", 3999, null, ["party", "limited-edition", "dresses"], 7, true, false],
  ["Elan Dress", "elan-dress", 2299, null, ["party", "sale", "dresses"], 8, false, false],
  ["Noor Slip Dress", "noor-slip-dress", 2699, 3199, ["party", "new-arrivals", "dresses"], 9, true, false],
  ["Linen Arc Co-ord", "linen-arc-coord", 3299, 3799, ["co-ord-set", "comfort"], 10, true, false],
  ["Daybreak Set", "daybreak-set", 2999, null, ["co-ord-set", "sale"], 11, false, false],
  ["Canvas Bloom Set", "canvas-bloom-set", 3599, null, ["co-ord-set", "new-arrivals"], 12, true, false],
  ["Mellow Stripe Set", "mellow-stripe-set", 2899, 3399, ["co-ord-set", "sale"], 13, false, false],
  ["Still Form Set", "still-form-set", 3199, null, ["co-ord-set", "limited-edition"], 14, true, false],
  ["Drift Trousers", "drift-trousers", 1899, null, ["trouser-skirts", "cotton-essentials"], 15, false, false],
  ["Ease Wide Leg Pants", "ease-wide-leg-pants", 2199, 2599, ["trouser-skirts", "sale"], 16, true, false],
  ["Softline Skirt", "softline-skirt", 1999, null, ["trouser-skirts", "new-arrivals"], 17, false, false],
  ["Harbor Wrap Skirt", "harbor-wrap-skirt", 2499, 2899, ["trouser-skirts", "limited-edition"], 18, true, false],
  ["Calm Pleat Pants", "calm-pleat-pants", 2399, null, ["trouser-skirts", "comfort"], 19, false, false],
  ["Loom Knit Shell", "loom-knit-shell", 1799, null, ["knitwear", "new-arrivals"], 20, false, false],
  ["Textured Ease Knit", "textured-ease-knit", 2299, 2599, ["knitwear", "sale"], 21, true, false],
  ["Soft Harbour Knit", "soft-harbour-knit", 2499, null, ["knitwear", "limited-edition"], 22, true, false],
  ["Cloudline Cardigan", "cloudline-cardigan", 2799, null, ["knitwear", "comfort"], 0, false, false],
  ["Whisper Knit Top", "whisper-knit-top", 1899, 2299, ["knitwear", "new-arrivals"], 1, false, false],
  ["Studio Cotton Dress", "studio-cotton-dress", 2599, null, ["dresses", "comfort"], 2, false, false],
  ["Evening Form Dress", "evening-form-dress", 3799, 4299, ["dresses", "party", "limited-edition"], 3, true, false],
  ["Sundown Tier Dress", "sundown-tier-dress", 2899, 3399, ["dresses", "sale"], 4, false, false],
  ["Cotton Ritual Top", "cotton-ritual-top", 1699, null, ["cotton-essentials", "comfort"], 5, false, false],
  ["New Light Shirt", "new-light-shirt", 2099, 2499, ["new-arrivals", "comfort"], 6, true, false],
];

const reviewBodies = [
  "The fabric feels breathable and polished enough for repeat wear through long days.",
  "Exactly the kind of relaxed fit I wanted. The finish feels more premium in person.",
  "Comfortable, easy to style, and the texture holds up well through washing.",
  "The silhouette is elegant without being overdone. Feels light and well-balanced.",
];

async function main() {
  const adminEmail = "admin@ecoera.com";
  const customerEmail = "customer@ecoera.com";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "EcoEra Admin",
      role: UserRole.ADMIN,
    },
    create: {
      name: "EcoEra Admin",
      email: adminEmail,
      passwordHash: hashPassword("Admin@12345"),
      role: UserRole.ADMIN,
    },
  });

  const reviewer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: {
      name: "Aarohi Mehta",
      role: UserRole.CUSTOMER,
    },
    create: {
      name: "Aarohi Mehta",
      email: customerEmail,
      passwordHash: hashPassword("Customer@12345"),
      role: UserRole.CUSTOMER,
    },
  });

  const brandMap = new Map();
  for (const brand of brands) {
    const record = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: brand,
      create: brand,
    });
    brandMap.set(brand.slug, record.id);
  }

  const categoryMap = new Map();
  for (const [index, category] of categories.entries()) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        ...category,
        sortOrder: index,
        isActive: true,
      },
      create: {
        ...category,
        sortOrder: index,
        isActive: true,
      },
    });
    categoryMap.set(category.slug, record.id);
  }

  for (const [index, blueprint] of productBlueprints.entries()) {
    const [name, slug, basePrice, compareAtPrice, categorySlugs, imageOffset, isFeatured, isLimitedHero] = blueprint;
    const brandSlug = brands[index % brands.length].slug;
    const featuredImage = imagePool[imageOffset % imagePool.length];
    const gallery = [
      imagePool[imageOffset % imagePool.length],
      imagePool[(imageOffset + 1) % imagePool.length],
      imagePool[(imageOffset + 2) % imagePool.length],
    ];

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        shortDescription: `${name} in breathable cotton with a calm, elevated silhouette.`,
        description: `${name} is designed for a quiet premium wardrobe with breathable cotton, light structure, and effortless styling through day-to-evening wear.`,
        brandId: brandMap.get(brandSlug),
        status: ProductStatus.PUBLISHED,
        basePrice,
        compareAtPrice,
        sku: `ECO-${String(index + 1).padStart(4, "0")}`,
        stockQuantity: 10 + index,
        trackInventory: true,
        allowBackorder: false,
        featuredImage,
        isFeatured,
        isActive: true,
        publishedAt: new Date(),
        metaTitle: `${name} | EcoEra`,
        metaDescription: `${name} by EcoEra. Premium cotton styling with an easy, modern fit.`,
        metaKeywords: categorySlugs.join(", "),
        canonicalUrl: `https://ecoera.example/products/${slug}`,
      },
      create: {
        name,
        slug,
        shortDescription: `${name} in breathable cotton with a calm, elevated silhouette.`,
        description: `${name} is designed for a quiet premium wardrobe with breathable cotton, light structure, and effortless styling through day-to-evening wear.`,
        brandId: brandMap.get(brandSlug),
        status: ProductStatus.PUBLISHED,
        basePrice,
        compareAtPrice,
        currency: "INR",
        sku: `ECO-${String(index + 1).padStart(4, "0")}`,
        stockQuantity: 10 + index,
        trackInventory: true,
        allowBackorder: false,
        featuredImage,
        isFeatured,
        isActive: true,
        publishedAt: new Date(),
        metaTitle: `${name} | EcoEra`,
        metaDescription: `${name} by EcoEra. Premium cotton styling with an easy, modern fit.`,
        metaKeywords: categorySlugs.join(", "),
        canonicalUrl: `https://ecoera.example/products/${slug}`,
      },
    });

    await prisma.productCategory.deleteMany({ where: { productId: product.id } });
    await prisma.productCategory.createMany({
      data: categorySlugs.map((categorySlug) => ({
        productId: product.id,
        categoryId: categoryMap.get(categorySlug),
      })),
      skipDuplicates: true,
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: gallery.map((url, position) => ({
        productId: product.id,
        url,
        alt: name,
        position,
      })),
    });

    if (index < 8 || isLimitedHero) {
      const order = await prisma.order.upsert({
        where: { orderNumber: `SEEDED-ORDER-${String(index + 1).padStart(3, "0")}` },
        update: {
          totalAmount: basePrice,
          subtotalAmount: basePrice,
          email: reviewer.email,
        },
        create: {
          orderNumber: `SEEDED-ORDER-${String(index + 1).padStart(3, "0")}`,
          userId: reviewer.id,
          email: reviewer.email,
          phone: "9999999999",
          subtotalAmount: basePrice,
          totalAmount: basePrice,
          shippingName: reviewer.name,
          shippingLine1: "12 Cotton Street",
          shippingCity: "Pune",
          shippingState: "Maharashtra",
          shippingPostalCode: "411001",
          shippingCountry: "India",
        },
      });

      const reviewTitle = index % 2 === 0 ? "Beautiful fit and fabric" : "Exactly what I expected";
      const reviewBody = reviewBodies[index % reviewBodies.length];
      const reviewKey = createHash("sha1").update(`${reviewer.id}:${product.id}:${order.id}`).digest("hex").slice(0, 24);

      await prisma.review.upsert({
        where: { id: reviewKey },
        update: {
          rating: 4 + (index % 2),
          title: reviewTitle,
          body: reviewBody,
          status: ReviewStatus.APPROVED,
        },
        create: {
          id: reviewKey,
          userId: reviewer.id,
          productId: product.id,
          orderId: order.id,
          rating: 4 + (index % 2),
          title: reviewTitle,
          body: reviewBody,
          status: ReviewStatus.APPROVED,
        },
      });
    }
  }

  console.log("Seed complete:", {
    adminEmail,
    customerEmail,
    brands: brands.length,
    categories: categories.length,
    products: productBlueprints.length,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
