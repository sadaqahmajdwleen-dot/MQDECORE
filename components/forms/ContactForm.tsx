"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useRef, useState, type FormEvent } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, CheckCircleIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { getProduct } from "@/lib/catalog";
import { submitContact, type ContactState } from "@/lib/form-actions";
import { getDownload } from "@/lib/resources";
import { getWhatsAppUrl } from "@/lib/support-config";
import { validateContact, type ContactErrors, type ContactFields } from "@/lib/validation";

const initialState: ContactState = { status: "idle" };

/** Pre-fills the message from quote links (?product=&finish=&qty=) and file requests (?resource=). */
export function ContactFormFromUrl() {
  const params = useSearchParams();
  const product = getProduct(params.get("product") ?? "");
  const resource = getDownload(params.get("resource"));
  const finish = params.get("finish");
  const qty = Number(params.get("qty"));

  let prefill: string | undefined;
  if (product) {
    prefill = [
      `I'd like a quote for ${product.name}${product.code ? ` (item code ${product.code})` : ""}.`,
      finish ? `Finish: ${finish}.` : "",
      Number.isFinite(qty) && qty > 0 ? `Quantity: ${Math.round(qty)}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
  } else if (resource) {
    prefill = `Please send me this file: ${resource.title}.`;
  }

  return <ContactForm prefillMessage={prefill} />;
}

type FieldProps = {
  name: keyof ContactFields;
  label: string;
  error?: string;
  defaultValue?: string;
  onChange: () => void;
};

const controlClass = (error?: string) =>
  `peer w-full rounded-[10px] border bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-transparent focus:ring-2 focus:outline-none ${
    error
      ? "border-red-600 focus:ring-red-200"
      : "border-[#ded4c4] hover:border-gold focus:border-gold-dark focus:ring-gold/30"
  }`;

/** Sits inside the field like the design's placeholder text, then moves up once the field is used. */
const labelClass =
  "pointer-events-none absolute left-4 origin-top-left text-base text-ink-soft transition-transform duration-200 peer-focus:-translate-y-[11px] peer-focus:scale-[0.78] peer-[:not(:placeholder-shown)]:-translate-y-[11px] peer-[:not(:placeholder-shown)]:scale-[0.78] motion-reduce:transition-none";

function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="mt-1.5 text-sm text-red-700">
      {error}
    </p>
  );
}

function TextField({ name, label, error, defaultValue, onChange, type }: FieldProps & { type: "text" | "email" }) {
  return (
    <div>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={type}
          autoComplete={name}
          spellCheck={false}
          required
          placeholder={label}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          onChange={onChange}
          className={`h-14 pt-4 ${controlClass(error)}`}
        />
        <label htmlFor={name} className={`top-4 ${labelClass}`}>
          {label} <span aria-hidden="true" className="text-gold-dark">*</span>
        </label>
      </div>
      <FieldError name={name} error={error} />
    </div>
  );
}

function MessageField({ name, label, error, defaultValue, onChange }: FieldProps) {
  return (
    <div>
      <div className="relative">
        <textarea
          id={name}
          name={name}
          rows={5}
          required
          placeholder={label}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          onChange={onChange}
          className={`block min-h-40 resize-y pt-7 pb-3 leading-6 ${controlClass(error)}`}
        />
        <label htmlFor={name} className={`top-4 ${labelClass}`}>
          {label} <span aria-hidden="true" className="text-gold-dark">*</span>
        </label>
      </div>
      <FieldError name={name} error={error} />
    </div>
  );
}

export default function ContactForm({ prefillMessage }: { prefillMessage?: string }) {
  const [state, formAction, pending] = useActionState(submitContact, initialState);
  const [clientErrors, setClientErrors] = useState<ContactErrors | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors = clientErrors ?? state.errors ?? {};
  const values = state.values;
  const whatsappUrl = values && !state.errors ? getWhatsAppUrl(values.message) : null;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const found = validateContact({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      event.preventDefault();
      setClientErrors(found);
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setClientErrors(null);
  };

  const clearError = (field: keyof ContactFields) => () => {
    if (clientErrors?.[field]) setClientErrors({ ...clientErrors, [field]: undefined });
  };

  if (state.status === "success") {
    return (
      <div role="status" className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-center">
        <CheckCircleIcon className="size-12 text-gold-dark" />
        <h3 className="font-display text-2xl font-semibold text-ink">Message sent</h3>
        <p className="text-base leading-7 text-ink-soft">{state.message}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className="space-y-4">
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <TextField name="name" type="text" label="Your Name" error={errors.name} defaultValue={values?.name} onChange={clearError("name")} />
      <TextField name="email" type="email" label="Your Email" error={errors.email} defaultValue={values?.email} onChange={clearError("email")} />
      <MessageField
        name="message"
        label="Your Message"
        error={errors.message}
        defaultValue={values?.message ?? prefillMessage}
        onChange={clearError("message")}
      />

      {state.message && !clientErrors && (
        <div
          role="alert"
          className={`rounded-[10px] px-4 py-3 text-sm leading-6 ring-1 ${
            state.status === "unavailable" ? "bg-amber-50 text-amber-900 ring-amber-300" : "bg-red-50 text-red-800 ring-red-200"
          }`}
        >
          <p>{state.message}</p>
          {/* Nothing typed is lost when the form can't deliver it. */}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-2 rounded-sm font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <WhatsAppIcon className="size-4" />
              Send it on WhatsApp instead
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`group ${buttonClasses("primary", "lg")} mx-auto flex! w-full rounded-full! sm:w-[250px] disabled:cursor-wait disabled:opacity-80`}
      >
        {pending ? "Sending…" : "Send Message"}
        <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
      </button>
    </form>
  );
}
