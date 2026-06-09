import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";
import { Container } from "@/components/layout/container";

export default function RegisterPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-3xl font-medium">Create account</h1>
        <p className="mt-3 text-sm text-foreground/70">Register to save wishlists, manage your cart, and track orders.</p>
      </div>
      <div className="mt-10">
        <RegisterForm />
      </div>
      <p className="mt-6 text-center text-sm text-foreground/70">
        Already have an account? <Link className="underline" href="/login">Sign in</Link>
      </p>
    </Container>
  );
}
