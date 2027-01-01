"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { authenticate, flashNext } from "@/components/shop/store";
import { validateLogin } from "@/lib/account-validation";
import { loadPage } from "@/lib/load-page";
import { Checkbox, focusFirstError, FormMessage, SubmitButton, TextField } from "./fields";

export default function LoginForm({ next }: { next: string }) {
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
    const fields = { identifier: String(data.get("identifier")), password: String(data.get("password")) };
    setMessage("");
    const found = validateLogin(fields);
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    setPending(true);
    const result = await authenticate("login", { ...fields, remember: data.get("remember") === "on" });
    if (result.ok) {
      flashNext(`Welcome back, ${result.firstName}.`);
      // A full load clears every page that was prepared for a guest.
      loadPage(next);
      return;
    }
    setPending(false);
    setMessage(result.message ?? "");
    showErrors(result.errors ?? {});
  };
  const clear = (name: string) => () => errors[name] && setErrors({ ...errors, [name]: undefined });

  return (
    // method="post": if JavaScript has not loaded yet, the password can never end up in the address bar.
    <form ref={formRef} method="post" onSubmit={onSubmit} noValidate className="space-y-4">
      {message && <FormMessage tone="error">{message}</FormMessage>}
      <TextField name="identifier" label="Email or username" autoComplete="username" error={errors.identifier} onChange={clear("identifier")} />
      <TextField name="password" type="password" label="Password" autoComplete="current-password" error={errors.password} onChange={clear("password")} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Checkbox name="remember">Remember me</Checkbox>
        <Link href="/forgot-password" className="rounded-sm text-[15px] font-bold text-gold-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
          Forgot password?
        </Link>
      </div>
      <SubmitButton pending={pending} pendingLabel="Logging in…" className="w-full">
        Log In
      </SubmitButton>
    </form>
  );
}
