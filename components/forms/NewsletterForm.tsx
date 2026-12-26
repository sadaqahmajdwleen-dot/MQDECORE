"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { subscribeNewsletter, type NewsletterState } from "@/lib/form-actions";
import { validateEmail } from "@/lib/validation";

type NewsletterFormProps = {
  /** `footer`: compact field + arrow. `banner`: larger field + labelled button. */
  variant?: "footer" | "banner";
  className?: string;
};

const initialState: NewsletterState = { status: "idle" };

export default function NewsletterForm({ variant = "footer", className = "" }: NewsletterFormProps) {
  const [state, formAction, pending] = useActionState(subscribeNewsletter, initialState);
  const [clientError, setClientError] = useState<string>();
  const inputId = useId();
  const messageId = `${inputId}-message`;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const email = new FormData(event.currentTarget).get("email");
    const error = validateEmail(typeof email === "string" ? email : "");
    setClientError(error);
    if (error) event.preventDefault();
  };

  const message = clientError ?? state.message;
  const isError = Boolean(clientError) || state.status === "error";
  const tone = isError
    ? "text-red-300"
    : state.status === "success"
      ? "text-emerald-300"
      : "text-white/80";

  const banner = variant === "banner";

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className={className}>
      <div
        className={`flex overflow-hidden rounded-[6px] ring-1 transition-shadow focus-within:ring-2 focus-within:ring-gold ${
          isError ? "ring-red-400" : "ring-transparent"
        } ${banner ? "max-w-[460px]" : "max-w-[300px]"}`}
      >
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your email address…"
          spellCheck={false}
          aria-invalid={isError || undefined}
          aria-describedby={message ? messageId : undefined}
          onChange={() => clientError && setClientError(undefined)}
          className={`min-w-0 flex-1 bg-white px-4 text-espresso placeholder:text-ink-soft focus:outline-none ${
            banner ? "h-[50px] text-base" : "h-10 text-[13px]"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          aria-label={banner ? undefined : "Subscribe"}
          className={`flex shrink-0 items-center justify-center gap-2 bg-gold font-semibold text-on-gold transition-colors hover:bg-gold-light disabled:cursor-wait disabled:opacity-80 ${
            banner ? "h-[50px] px-5 text-[15px]" : "h-10 w-11"
          }`}
        >
          {banner && (pending ? "Subscribing…" : "Subscribe")}
          {pending && !banner ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <ArrowRightIcon className="size-4" strokeWidth={2} />
          )}
        </button>
      </div>
      <p id={messageId} role="status" aria-live="polite" className={`mt-1.5 min-h-6 text-sm leading-6 ${tone}`}>
        {message}
      </p>
    </form>
  );
}
