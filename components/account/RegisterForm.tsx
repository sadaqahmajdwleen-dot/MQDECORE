"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { authenticate, flashNext } from "@/components/shop/store";
import { validateRegister } from "@/lib/account-validation";
import { loadPage } from "@/lib/load-page";
import { Checkbox, focusFirstError, FormMessage, SubmitButton, TextField } from "./fields";

export default function RegisterForm({ next }: { next: string }) {
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const showErrors = (found: Record<string, string | undefined>) => {
    setErrors(found);
    requestAnimationFrame(() => focusFirstError(formRef.current));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? "");
    const fields = {
      firstName: read("firstName"),
      lastName: read("lastName"),
      email: read("email"),
      phone: read("phone"),
      password: read("password"),
      confirmPassword: read("confirmPassword"),
      terms: data.get("terms") === "on",
    };
    setMessage("");
    const found = validateRegister(fields);
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    setPending(true);
    const result = await authenticate("register", fields);
    if (result.ok) {
      flashNext(`Welcome to MQ Modern Decor, ${result.firstName}. Your account is ready.`);
      loadPage(next);
      return;
    }
    setPending(false);
    setMessage(result.message ?? "");
    showErrors(result.errors ?? {});
  };
  const field = (name: string) => ({
    name,
    error: errors[name],
    onChange: () => errors[name] && setErrors({ ...errors, [name]: undefined }),
  });

  return (
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-4">
      {message && <FormMessage tone="error">{message}</FormMessage>}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField {...field("firstName")} label="First name" autoComplete="given-name" />
        <TextField {...field("lastName")} label="Last name" autoComplete="family-name" />
      </div>
      <TextField {...field("email")} type="email" label="Email address" autoComplete="email" />
      <TextField {...field("phone")} type="tel" label="Phone number" autoComplete="tel" hint="With country code, so our team can reach you about orders." />
      <TextField {...field("password")} type="password" label="Password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
      <TextField {...field("confirmPassword")} type="password" label="Confirm password" autoComplete="new-password" />
      <Checkbox {...field("terms")}>
        I accept the{" "}
        <Link href="/terms" target="_blank" className="font-bold text-gold-dark underline underline-offset-4 hover:text-espresso">
          Terms &amp; Conditions
        </Link>
      </Checkbox>
      <SubmitButton pending={pending} pendingLabel="Creating your account…" className="w-full">
        Create Account
      </SubmitButton>
    </form>
  );
}
