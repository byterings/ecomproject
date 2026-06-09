import { Container } from "@/components/layout/container";
import { NewsletterSignup } from "@/components/layout/newsletter-signup";
import { footerColumns } from "@/data/navigation";

export function SiteFooter() {
  return (
    <footer className="mt-20 pb-14 md:mt-28">
      <Container>
        <NewsletterSignup />
        <div className="mt-16 grid gap-10 text-center sm:grid-cols-3">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-semibold">{column.title}</h2>
              <ul className="mt-5 grid gap-2 text-sm text-foreground/75">
                {column.links.map((link) => (
                  <li key={link}>
                    <a className="transition hover:text-foreground" href="#">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </footer>
  );
}
