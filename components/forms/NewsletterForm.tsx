"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { subscribeNewsletter, type NewsletterState } from "@/lib/form-actions";
import { validateEmail } from "@/lib/validation";

type NewsletterFormProps = {
  /** `footer`: dark outlined field. `banner`: larger white field. */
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
        className={`flex overflow-hidden ring-1 transition-shadow focus-within:ring-2 focus-within:ring-gold ${
          isError ? "ring-red-400" : banner ? "ring-transparent" : "ring-gold/70"
        } ${banner ? "max-w-[460px] rounded-[6px]" : "max-w-[360px] rounded-lg"}`}
      >
        <label htmlFor={inputId} className="sr-only">
          {/* Different in the footer, which shares pages with forms that ask for an email address. */}
          {banner ? "Email address" : "Newsletter email"}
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
          className={`min-w-0 flex-1 px-4 focus:outline-none ${
            banner ? "h-[50px] bg-white text-base text-espresso placeholder:text-ink-soft" : "h-11 bg-transparent text-[15px] text-white placeholder:text-white/70"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`flex shrink-0 items-center justify-center gap-2 bg-gold font-semibold text-on-gold transition-colors hover:bg-gold-light focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-espresso disabled:cursor-wait disabled:opacity-80 ${
            banner ? "h-[50px] px-5 text-[15px]" : "h-11 rounded-r-lg px-4 text-[15px]"
          }`}
        >
          {pending ? "Subscribing…" : "Subscribe"}
          {banner && <ArrowRightIcon className="size-4" strokeWidth={2} />}
        </button>
      </div>
      <p id={messageId} role="status" aria-live="polite" className={`mt-1.5 min-h-6 text-sm leading-6 ${tone}`}>
        {message}
      </p>
    </form>
  );
}
