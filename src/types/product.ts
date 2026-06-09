export type Product = {
  id: string;
  name: string;
  price: string;
  image: string;
  alt: string;
  category: "comfort" | "party" | "limited" | "sale";
  badge?: string;
};
