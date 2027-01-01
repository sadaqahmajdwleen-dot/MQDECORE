"use client";

import Link from "next/link";
import { useEffect } from "react";
import { confirmEmail, requestPasswordReset, resetPassword } from "@/lib/account-actions";
import { validatePasswordPair } from "@/lib/account-validation";
import { loadPage } from "@/lib/load-page";
import { validateEmail } from "@/lib/validation";
import { SubmitButton, TextField, useActionForm } from "./fields";

const linkClass = "font-bold text-gold-dark underline-offset-4 hover:underline";

export function ForgotPasswordForm() {
  const form = useActionForm(requestPasswordReset, (read) => {
    const email = validateEmail(read("email"));
    return email ? { email } : {};
  });
  return (
    <form {...form.formProps} className="space-y-4">
      {form.message}
      {form.state.status === "unavailable" && (
        <Link href="/contact#contact-form" className={`inline-block ${linkClass}`}>
          Contact our team
        </Link>
      )}
      <TextField {...form.field("email")} type="email" label="Email address" autoComplete="email" />
      <SubmitButton pending={form.pending} pendingLabel="Sending…" className="w-full">
        Send Reset Link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const form = useActionForm(resetPassword, (read) =>
    validatePasswordPair({ password: read("password"), confirmPassword: read("confirmPassword") }),
  );
  const done = form.state.status === "success";
  useEffect(() => {
    if (done) loadPage("/login?reason=reset");
  }, [done]);

  return (
    <form {...form.formProps} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {form.message}
      <TextField {...form.field("password")} type="password" label="New password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
      <TextField {...form.field("confirmPassword")} type="password" label="Confirm new password" autoComplete="new-password" />
      <SubmitButton pending={form.pending || done} pendingLabel="Saving…" className="w-full">
        Save New Password
      </SubmitButton>
    </form>
  );
}

/** A button instead of confirming on load, because email scanners open links automatically. */
export function ConfirmEmailForm({ token }: { token: string }) {
  const form = useActionForm(confirmEmail);
  return (
    <form {...form.formProps} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {form.message}
      {form.state.status === "idle" ? (
        <SubmitButton pending={form.pending} pendingLabel="Confirming…" className="w-full">
          Confirm Email
        </SubmitButton>
      ) : (
        <Link href="/account" className={`inline-block ${linkClass}`}>
          Go to My Account
        </Link>
      )}
    </form>
  );
}
