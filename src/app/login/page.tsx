import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";
import { Container } from "@/components/layout/container";

export default function LoginPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-3xl font-medium">Sign in</h1>
        <p className="mt-3 text-sm text-foreground/70">Access your cart, wishlist, and orders.</p>
      </div>
      <div className="mt-10">
        <LoginForm />
      </div>
      <p className="mt-6 text-center text-sm text-foreground/70">
        New here? <Link className="underline" href="/register">Create an account</Link>
      </p>
    </Container>
  );
}
