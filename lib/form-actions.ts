"use server";

/**
 * Server Actions for the contact and newsletter forms.
 *
 * INTEGRATION POINT — no email/CRM provider is connected yet.
 * Set these environment variables to deliver submissions as JSON POSTs
 * (works with Zapier, Make, n8n, a serverless function, or your CRM):
 *   CONTACT_FORM_WEBHOOK_URL
 *   NEWSLETTER_WEBHOOK_URL
 * Without them, the forms validate input but honestly report that online
 * submission is not available yet — they never show a fake success.
 */
import { validateContact, validateEmail, type ContactErrors, type ContactFields } from "./validation";

export type FormStatus = "idle" | "success" | "error" | "unavailable";

export type ContactState = {
  status: FormStatus;
  message?: string;
  errors?: ContactErrors;
  /** Echoed back so fields keep their values after a failed submit. */
  values?: ContactFields;
};

export type NewsletterState = {
  status: FormStatus;
  message?: string;
};

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

async function postToWebhook(url: string, payload: Record<string, unknown>) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values: ContactFields = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    projectType: text(formData, "projectType"),
    message: text(formData, "message"),
  };

  // Honeypot: real visitors never see or fill this field.
  if (text(formData, "company_website")) {
    return { status: "error", message: "Your message could not be sent.", values };
  }

  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please correct the highlighted fields.", errors, values };
  }

  const endpoint = process.env.CONTACT_FORM_WEBHOOK_URL;
  if (!endpoint) {
    return {
      status: "unavailable",
      message:
        "Online messaging isn't connected yet, so your message was not sent. Please try again later.",
      values,
    };
  }

  const delivered = await postToWebhook(endpoint, {
    type: "contact",
    ...values,
    submittedAt: new Date().toISOString(),
  });

  if (!delivered) {
    return {
      status: "error",
      message: "Something went wrong and your message was not sent. Please try again.",
      values,
    };
  }

  return {
    status: "success",
    message: "Thank you — your message has been sent. Our team will get back to you soon.",
  };
}

export async function subscribeNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const email = text(formData, "email");
  const error = validateEmail(email);
  if (error) return { status: "error", message: error };

  const endpoint = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!endpoint) {
    return {
      status: "unavailable",
      message: "Newsletter sign-up isn't connected yet — you have not been subscribed.",
    };
  }

  const delivered = await postToWebhook(endpoint, {
    type: "newsletter",
    email: email.trim(),
    submittedAt: new Date().toISOString(),
  });

  return delivered
    ? { status: "success", message: "Thanks for subscribing!" }
    : { status: "error", message: "Subscription failed. Please try again." };
}
