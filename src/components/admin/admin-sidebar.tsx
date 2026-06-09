import Link from "next/link";

const navSections = [
  {
    title: "Overview",
    items: [{ href: "/admin/dashboard", label: "Dashboard" }],
  },
  {
    title: "Catalog",
    items: [
      { href: "/admin/products", label: "Products" },
      { href: "/admin/categories", label: "Categories" },
      { href: "/admin/pages", label: "Pages" },
      { href: "/admin/blogs", label: "Blogs" },
    ],
  },
  {
    title: "Commerce",
    items: [
      { href: "/admin/orders", label: "Orders" },
      { href: "/admin/customers", label: "Customers" },
      { href: "/admin/coupons", label: "Coupons" },
    ],
  },
  {
    title: "System",
    items: [{ href: "/admin/settings", label: "Settings" }],
  },
];

export function AdminSidebar() {
  return (
    <aside className="overflow-hidden rounded-2xl border bg-card">
      <div className="border-b px-5 py-4">
        <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">EcoEra Admin</p>
        <p className="mt-2 text-xl font-semibold text-foreground">Operations</p>
      </div>
      <div className="space-y-6 p-5">
        {navSections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground">{section.title}</p>
            <nav className="space-y-1">
              {section.items.map((item) => (
                <Link
                  className="block rounded-lg px-3 py-2 text-sm text-foreground/72 transition-colors hover:bg-secondary hover:text-foreground"
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}
