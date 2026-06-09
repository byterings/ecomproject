export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  image: string;
  alt: string;
  badge?: string | null;
  brand?: string | null;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  isFeatured?: boolean;
};
