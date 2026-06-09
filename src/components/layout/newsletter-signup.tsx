import { SocialLinks } from "@/components/layout/social-links";

export function NewsletterSignup() {
  return (
    <section aria-label="Newsletter signup" className="border-t border-border pt-9 text-center">
      <SocialLinks />
      <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-foreground/80">
        <a className="underline underline-offset-2" href="#">
          Sign up
        </a>{" "}
        today to be the first to explore exclusive collections and receive special offers straight to your inbox!
      </p>
    </section>
  );
}
