type FilterOption = {
  label: string;
  value: string;
};

export function CatalogToolbar({
  count,
  categories,
  brands,
  selectedCategory,
  selectedBrand,
  selectedSort,
  query,
}: {
  count: number;
  categories: FilterOption[];
  brands: FilterOption[];
  selectedCategory?: string;
  selectedBrand?: string;
  selectedSort?: string;
  query?: string;
}) {
  return (
    <form className="mx-auto max-w-grid border-y border-border py-3 text-xs" method="GET">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_repeat(3,180px)_180px_auto] lg:items-center">
        <input className="h-10 rounded-md border bg-background px-3 text-sm" defaultValue={query || ""} name="q" placeholder="Search products" />
        <select className="h-10 rounded-md border bg-background px-3 text-sm" defaultValue={selectedCategory || ""} name="category">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
        <select className="h-10 rounded-md border bg-background px-3 text-sm" defaultValue={selectedBrand || ""} name="brand">
          <option value="">All brands</option>
          {brands.map((brand) => (
            <option key={brand.value} value={brand.value}>
              {brand.label}
            </option>
          ))}
        </select>
        <select className="h-10 rounded-md border bg-background px-3 text-sm" defaultValue={selectedSort || "newest"} name="sort">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <div className="flex items-center text-sm text-foreground/72">{count} Products</div>
        <button className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground" type="submit">
          Apply
        </button>
      </div>
    </form>
  );
}
