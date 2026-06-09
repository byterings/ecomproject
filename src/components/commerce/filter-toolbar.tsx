import { ChevronDown } from "lucide-react";

const filters = ["Category", "Colour", "Size", "Materials"];

export function FilterToolbar({ count }: { count: number }) {
  return (
    <div className="mx-auto max-w-grid border-y border-border py-3 text-xs">
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <p className="font-normal">{count} Products</p>
        <div className="flex flex-wrap justify-center gap-x-12 gap-y-3 text-foreground/75">
          {filters.map((filter) => (
            <button className="inline-flex items-center gap-1 transition hover:text-foreground" key={filter}>
              {filter}
              <ChevronDown className="size-4" />
            </button>
          ))}
        </div>
        <button className="inline-flex items-center justify-start gap-1 text-foreground/75 transition hover:text-foreground md:justify-end">
          Best Selling
          <ChevronDown className="size-4" />
        </button>
      </div>
    </div>
  );
}
