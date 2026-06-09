import Link from "next/link";

import { Container } from "@/components/layout/container";
import { IconActions } from "@/components/layout/icon-actions";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNavSheet } from "@/components/layout/mobile-nav-sheet";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/92 backdrop-blur supports-[backdrop-filter]:bg-background/72">
      <Container className="grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-20">
        <Link className="justify-self-start text-3xl font-semibold text-foreground/70 md:text-4xl" href="/">
          EcoEra
        </Link>
        <MainNav />
        <div className="flex items-center justify-end gap-2">
          <div className="hidden md:block">
            <IconActions />
          </div>
          <MobileNavSheet />
        </div>
      </Container>
    </header>
  );
}
