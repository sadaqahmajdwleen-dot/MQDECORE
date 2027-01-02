"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, EyeIcon, EyeOffIcon } from "@/components/ui/Icons";
import type { ActionState } from "@/lib/account-actions";

const controlClass = (error?: string) =>
  `peer h-14 w-full rounded-[6px] border bg-white px-4 pt-4 text-base text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-transparent focus:ring-2 focus:outline-none ${
    error
      ? "border-red-600 focus:ring-red-200"
      : "border-[#ded4c4] hover:border-gold focus:border-gold-dark focus:ring-gold/30"
  }`;

/** Same moving label as the contact form: inside the empty field, above the text once it is used. */
const labelClass =
  "pointer-events-none absolute top-4 left-4 origin-top-left text-base text-ink-soft transition-transform duration-200 peer-focus:-translate-y-[11px] peer-focus:scale-[0.78] peer-autofill:-translate-y-[11px] peer-autofill:scale-[0.78] peer-[:not(:placeholder-shown)]:-translate-y-[11px] peer-[:not(:placeholder-shown)]:scale-[0.78] motion-reduce:transition-none";

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-red-700">
      {error}
    </p>
  );
}

type TextFieldProps = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "password";
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  onChange?: () => void;
  className?: string;
};

/** Password fields get a show/hide button. */
export function TextField({
  name,
  label,
  type = "text",
  autoComplete,
  defaultValue,
  error,
  hint,
  optional = false,
  onChange,
  className = "",
}: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && visible ? "text" : type}
          autoComplete={autoComplete}
          autoCapitalize={type === "text" && autoComplete !== "username" ? undefined : "none"}
          spellCheck={false}
          required={!optional}
          placeholder={label}
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          onChange={onChange}
          className={`${controlClass(error)} ${isPassword ? "pr-13" : ""}`}
        />
        <label htmlFor={id} className={labelClass}>
          {label}
          {optional && " (optional)"}
        </label>
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            onClick={() => setVisible((value) => !value)}
            className="absolute top-1.5 right-1.5 flex size-11 items-center justify-center rounded-[4px] text-ink-soft transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-gold"
          >
            {visible ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-ink-soft">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

type SelectFieldProps = Omit<TextFieldProps, "type" | "hint" | "optional"> & {
  options: { value: string; label: string }[];
  /** First, empty choice. Leave out when a value is always selected. */
  placeholder?: string;
};

/** A dropdown that looks like the text fields. Its label stays above the value. */
export function SelectField({ name, label, autoComplete, defaultValue, error, onChange, className = "", options, placeholder }: SelectFieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className="relative">
        <select
          // React does not restore a select after a form action, so a kept value starts a new one.
          key={defaultValue}
          id={id}
          name={name}
          autoComplete={autoComplete}
          required
          defaultValue={defaultValue}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
          className={controlClass(error)}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <label htmlFor={id} className={`${labelClass} -translate-y-[11px] scale-[0.78]`}>
          {label}
        </label>
      </div>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

type CheckboxProps = { name: string; children: ReactNode; error?: string; defaultChecked?: boolean; onChange?: () => void };

export function Checkbox({ name, children, error, defaultChecked, onChange }: CheckboxProps) {
  const id = useId();
  return (
    <div>
      <label className="flex min-h-6 cursor-pointer items-start gap-2.5 text-[15px] leading-6 text-ink">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          onChange={onChange}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? id : undefined}
          className="mt-[3px] size-[18px] shrink-0 accent-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        />
        <span>{children}</span>
      </label>
      <FieldError id={id} error={error} />
    </div>
  );
}

const messageTones = {
  error: "bg-red-50 text-red-800 ring-red-200",
  success: "bg-white text-ink ring-gold",
  unavailable: "bg-amber-50 text-amber-900 ring-amber-300",
  notice: "bg-[#efe4cf] text-ink ring-gold/60",
};

export function FormMessage({ tone, children }: { tone: keyof typeof messageTones; children: ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-[6px] px-4 py-3 text-[15px] leading-6 ring-1 ${messageTones[tone]}`}>
      {children}
    </div>
  );
}

type SubmitButtonProps = { pending: boolean; children: ReactNode; pendingLabel: string; className?: string; disabled?: boolean };

export function SubmitButton({ pending, children, pendingLabel, className = "", disabled = false }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`group ${buttonClasses("primary", "lg")} disabled:opacity-70 ${pending ? "disabled:cursor-wait" : "disabled:cursor-not-allowed"} ${className}`}
    >
      {pending ? pendingLabel : children}
      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
    </button>
  );
}

export const focusFirstError = (form: HTMLFormElement | null) =>
  form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();

type Reader = (name: string) => string;

/**
 * Connects a form to a Server Action: checks the fields in the browser first,
 * then shows the server's answer and moves focus to the first field to fix.
 */
export function useActionForm<State extends ActionState>(
  action: (state: Awaited<State>, data: FormData) => State | Promise<State>,
  validate?: (read: Reader) => Record<string, string | undefined>,
) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as Awaited<State>);
  // Browser checks replace the server's errors until the next answer arrives.
  const [local, setLocal] = useState<{ answerTo: unknown; errors: Record<string, string | undefined> } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const active = local?.answerTo === state ? local.errors : null;
  const errors: Record<string, string | undefined> = active ?? state.errors ?? {};

  useEffect(() => {
    if (local || state.errors) focusFirstError(formRef.current);
    // Only when a new set of errors arrives, not while the customer is typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, local?.answerTo]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!validate) return;
    const data = new FormData(event.currentTarget);
    const found = validate((name) => String(data.get(name) ?? ""));
    if (Object.keys(found).length === 0) return setLocal(null);
    event.preventDefault();
    setLocal({ answerTo: state, errors: found });
    const form = event.currentTarget;
    requestAnimationFrame(() => focusFirstError(form));
  };

  /** Props for a TextField: error, kept value and clearing the error while typing. */
  const field = (name: string, initial?: string) => ({
    name,
    error: errors[name],
    defaultValue: state.values?.[name] ?? initial,
    onChange: () => {
      if (errors[name]) setLocal({ answerTo: state, errors: { ...errors, [name]: undefined } });
    },
  });

  return {
    state,
    pending,
    errors,
    field,
    formProps: { ref: formRef, action: formAction, onSubmit, noValidate: true },
    /** Server message, hidden while the browser is showing its own errors. */
    message: active || !state.message ? null : (
      <FormMessage tone={state.status === "success" ? "success" : state.status === "unavailable" ? "unavailable" : "error"}>
        {state.message}
      </FormMessage>
    ),
  };
}
