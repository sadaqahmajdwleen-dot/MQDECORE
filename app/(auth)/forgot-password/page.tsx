import type { Metadata } from "next";
import Link from "next/link";
import AuthHeading from "@/components/account/AuthHeading";
import { ForgotPasswordForm } from "@/components/account/PasswordLinkForms";

export const metadata: Metadata = { title: "Forgot Password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Forgot your password?">Enter your email address and we will send you a link to choose a new one.</AuthHeading>
      <ForgotPasswordForm />
      <Link href="/login" className="mt-6 inline-block text-[15px] font-bold text-gold-dark underline-offset-4 hover:underline">
        Back to login
      </Link>
    </>
  );
}
