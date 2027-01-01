/** Account form validation. Runs in the browser for instant feedback and on the server as the real check. */
import { validateEmail } from "./validation";

export type Errors<Field extends string> = Partial<Record<Field, string>>;

/** Drops fields without an error, so an empty object means "valid". */
function collect<Field extends string>(checks: Record<Field, string | undefined>): Errors<Field> {
  return Object.fromEntries(Object.entries(checks).filter(([, error]) => error)) as Errors<Field>;
}

const required = (value: string, label: string, max = 120) => {
  const text = value.trim();
  if (!text) return `Please enter your ${label}.`;
  return text.length > max ? `Please keep this under ${max} characters.` : undefined;
};
const optional = (value: string, max = 120) => (value.trim().length > max ? `Please keep this under ${max} characters.` : undefined);

export function validatePhone(value: string) {
  const phone = value.trim();
  if (!phone) return "Please enter your phone number.";
  const digits = phone.replace(/\D/g, "").length;
  return /^\+?[\d\s().-]+$/.test(phone) && digits >= 7 && digits <= 15 ? undefined : "Please enter a valid phone number.";
}

export function validateNewPassword(password: string) {
  if (!password) return "Please choose a password.";
  if (password.length < 8) return "Use at least 8 characters.";
  if (password.length > 128) return "Please keep your password under 128 characters.";
  return /\p{L}/u.test(password) && /\d/.test(password) ? undefined : "Use at least one letter and one number.";
}

const validateConfirm = (password: string, confirm: string) => {
  if (!confirm) return "Please enter your password again.";
  return password === confirm ? undefined : "The passwords do not match.";
};

export type ProfileFields = Record<"firstName" | "lastName" | "phone", string>;
export const validateProfile = (fields: ProfileFields) =>
  collect({
    firstName: required(fields.firstName, "first name", 60),
    lastName: required(fields.lastName, "last name", 60),
    phone: validatePhone(fields.phone),
  });

export type RegisterFields = ProfileFields & Record<"email" | "password" | "confirmPassword", string> & { terms: boolean };
export const validateRegister = (fields: RegisterFields): Errors<keyof RegisterFields> => {
  const profile = validateProfile(fields);
  return collect({
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: validateEmail(fields.email),
    phone: profile.phone,
    password: validateNewPassword(fields.password),
    confirmPassword: validateConfirm(fields.password, fields.confirmPassword),
    terms: fields.terms ? undefined : "Please accept the Terms & Conditions to create an account.",
  });
};

export type LoginFields = Record<"identifier" | "password", string>;
export const validateLogin = (fields: LoginFields) =>
  collect({
    identifier: fields.identifier.trim() ? undefined : "Please enter your email or username.",
    password: fields.password ? undefined : "Please enter your password.",
  });

export type PasswordFields = Record<"password" | "confirmPassword", string>;
export const validatePasswordPair = (fields: PasswordFields) =>
  collect({
    password: validateNewPassword(fields.password),
    confirmPassword: validateConfirm(fields.password, fields.confirmPassword),
  });

/** Optional. No "@", so a username can never be mistaken for an email address. */
export function validateUsername(value: string) {
  if (!value.trim()) return undefined;
  return /^[a-z][a-z0-9._-]{2,29}$/i.test(value.trim())
    ? undefined
    : "Use 3 to 30 letters, numbers, dots, dashes or underscores, starting with a letter.";
}

export type AddressFields = Record<
  "fullName" | "phone" | "line1" | "line2" | "city" | "region" | "postalCode" | "country",
  string
>;
export const emptyAddress: AddressFields = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "",
};
export const validateAddress = (fields: AddressFields) =>
  collect({
    fullName: required(fields.fullName, "full name"),
    phone: validatePhone(fields.phone),
    line1: required(fields.line1, "street address", 200),
    line2: optional(fields.line2, 200),
    city: required(fields.city, "city"),
    region: optional(fields.region),
    postalCode: optional(fields.postalCode, 20),
    country: required(fields.country, "country", 60),
  });
