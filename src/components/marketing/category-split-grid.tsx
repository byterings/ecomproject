import { CategoryTile } from "@/components/marketing/category-tile";
import { categoryTiles } from "@/data/categories";

export function CategorySplitGrid() {
  return (
    <section aria-label="Shop by category" className="mx-auto grid max-w-grid md:grid-cols-2">
      {categoryTiles.map((tile) => (
        <CategoryTile key={tile.title} {...tile} />
      ))}
    </section>
  );
}
