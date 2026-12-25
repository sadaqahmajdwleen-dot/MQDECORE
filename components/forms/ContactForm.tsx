"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useRef, useState, type FormEvent } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { CheckCircleIcon, ChevronDownIcon, SendIcon } from "@/components/ui/Icons";
import { getProduct } from "@/lib/catalog";
import { projectTypes } from "@/lib/company";
import { submitContact, type ContactState } from "@/lib/form-actions";
import { validateContact, type ContactErrors, type ContactFields } from "@/lib/validation";

const initialState: ContactState = { status: "idle" };

const fieldBase =
  "w-full rounded-md border bg-white px-4 text-sm text-espresso placeholder:text-neutral-400 transition-colors focus:ring-2 focus:outline-none";
const fieldState = (invalid: boolean) =>
  invalid
    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
    : "border-neutral-200 hover:border-gold/60 focus:border-gold focus:ring-gold/25";

/** Pre-fills the message from product-page quote links (?product=&finish=&qty=). */
export function ContactFormFromUrl() {
  const params = useSearchParams();
  const product = getProduct(params.get("product") ?? "");
  const finish = params.get("finish");
  const qty = Number(params.get("qty"));

  const prefill = product
    ? [
        `I'd like a quote for ${product.name}${product.code ? ` (item code ${product.code})` : ""}.`,
        finish ? `Finish: ${finish}.` : "",
        Number.isFinite(qty) && qty > 0 ? `Quantity: ${Math.round(qty)}.` : "",
      ]
        .filter(Boolean)
        .join(" ")
    : undefined;

  return <ContactForm prefillMessage={prefill} />;
}

export default function ContactForm({ prefillMessage }: { prefillMessage?: string }) {
  const [state, formAction, pending] = useActionState(submitContact, initialState);
  const [clientErrors, setClientErrors] = useState<ContactErrors | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = clientErrors ?? state.errors ?? {};
  const values = state.values;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const fields: ContactFields = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      projectType: String(data.get("projectType") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    const found = validateContact(fields);
    if (Object.keys(found).length > 0) {
      event.preventDefault();
      setClientErrors(found);
      const first = Object.keys(found)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors(null);
  };

  const clearError = (field: keyof ContactFields) => {
    if (clientErrors?.[field]) setClientErrors({ ...clientErrors, [field]: undefined });
  };

  const describedBy = (field: keyof ContactFields) => (errors[field] ? `${field}-error` : undefined);

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-lg bg-emerald-50 p-7 ring-1 ring-emerald-200">
        <CheckCircleIcon className="size-9 text-emerald-600" />
        <h3 className="font-display text-xl font-semibold text-espresso">Message sent</h3>
        <p className="text-sm leading-6 text-neutral-700">{state.message}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className="space-y-5">
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-[13px] font-semibold text-espresso">
            Full Name <span aria-hidden="true" className="text-gold-dark">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            defaultValue={values?.name}
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={describedBy("name")}
            onChange={() => clearError("name")}
            className={`mt-1.5 h-12 ${fieldBase} ${fieldState(Boolean(errors.name))}`}
          />
          {errors.name && (
            <p id="name-error" className="mt-1.5 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="text-[13px] font-semibold text-espresso">
            Email Address <span aria-hidden="true" className="text-gold-dark">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={values?.email}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={describedBy("email")}
            onChange={() => clearError("email")}
            className={`mt-1.5 h-12 ${fieldBase} ${fieldState(Boolean(errors.email))}`}
          />
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-xs text-red-600">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="projectType" className="text-[13px] font-semibold text-espresso">
          Project Type <span aria-hidden="true" className="text-gold-dark">*</span>
        </label>
        <div className="relative mt-1.5">
          <select
            id="projectType"
            name="projectType"
            required
            defaultValue={values?.projectType ?? ""}
            aria-invalid={Boolean(errors.projectType) || undefined}
            aria-describedby={describedBy("projectType")}
            onChange={() => clearError("projectType")}
            className={`h-12 appearance-none pr-10 ${fieldBase} ${fieldState(Boolean(errors.projectType))}`}
          >
            <option value="" disabled>
              Select a project type
            </option>
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-neutral-500" />
        </div>
        {errors.projectType && (
          <p id="projectType-error" className="mt-1.5 text-xs text-red-600">
            {errors.projectType}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="text-[13px] font-semibold text-espresso">
          Your Message <span aria-hidden="true" className="text-gold-dark">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          defaultValue={values?.message ?? prefillMessage}
          placeholder="Tell us about your space, preferred finishes and timeline…"
          aria-invalid={Boolean(errors.message) || undefined}
          aria-describedby={describedBy("message")}
          onChange={() => clearError("message")}
          className={`mt-1.5 resize-y py-3 leading-6 ${fieldBase} ${fieldState(Boolean(errors.message))}`}
        />
        {errors.message && (
          <p id="message-error" className="mt-1.5 text-xs text-red-600">
            {errors.message}
          </p>
        )}
      </div>

      {state.message && !clientErrors && (
        <p
          role="alert"
          className={`rounded-md px-4 py-3 text-sm ${
            state.status === "unavailable"
              ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
              : "bg-red-50 text-red-800 ring-1 ring-red-200"
          }`}
        >
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={`group ${buttonClasses("primary", "lg")} disabled:cursor-wait disabled:opacity-80`}>
        {pending ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Sending…
          </>
        ) : (
          <>
            Send Message
            <SendIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} />
          </>
        )}
      </button>
      <p className="text-xs text-neutral-500">
        <span aria-hidden="true" className="text-gold-dark">*</span> Required fields
      </p>
    </form>
  );
}
