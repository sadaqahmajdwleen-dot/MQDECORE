/** Shared form validation — runs in the browser (instant feedback) and on the server (authoritative). */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ContactFields = {
  name: string;
  email: string;
  projectType: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Please enter your email address.";
  if (value.length > 254 || !EMAIL_PATTERN.test(value)) return "Please enter a valid email address.";
  return undefined;
}

export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  const name = fields.name.trim();
  if (!name) errors.name = "Please enter your full name.";
  else if (name.length < 2) errors.name = "Your name looks too short.";
  else if (name.length > 120) errors.name = "Please keep your name under 120 characters.";

  const emailError = validateEmail(fields.email);
  if (emailError) errors.email = emailError;

  if (!fields.projectType) errors.projectType = "Please choose a project type.";

  const message = fields.message.trim();
  if (!message) errors.message = "Please tell us a little about your project.";
  else if (message.length < 10) errors.message = "Please add a few more details (at least 10 characters).";
  else if (message.length > 5000) errors.message = "Please keep your message under 5,000 characters.";

  return errors;
}
