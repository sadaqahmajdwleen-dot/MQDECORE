"use server";

/** Server Actions for the customer account. Each one checks the login itself. */
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import {
  readAddressFields,
  validateAddress,
  validateCustomer,
  validatePasswordPair,
  validateProfile,
  validateUsername,
  type AddressFields,
  type CustomerFields,
  type Errors,
} from "./account-validation";
import { getAddress, insertAddress, makeDefault, MAX_ADDRESSES, removeAddress, updateAddress } from "./server/addresses";
import { isDuplicate, run, transaction } from "./server/db";
import { isEmailConfigured, sendEmail } from "./server/email";
import { receivedEmail } from "./server/order-emails.mjs";
import { createOrder, findAttempt, getOrder, type Order } from "./server/orders";
import { hashPassword, verifyPassword } from "./server/password";
import { clearHits, clientIp, isLimited, recordHit } from "./server/rate-limit";
import { endOtherSessions, requireUser, type SessionUser } from "./server/session";
import { quoteShipping } from "./server/shipping";
import { getCart } from "./server/shop";
import {
  consumeToken,
  findByIdentifier,
  findCredentials,
  findToken,
  normalizeEmail,
  normalizeUsername,
  sendResetEmail,
  sendVerificationEmail,
} from "./server/users";
import { getOrderKind } from "./shop/order-status.mjs";
import { cartSignature, describeCart, formatCents } from "./shop/pricing";
import { getTotal } from "./shop/totals.mjs";
import { toStateCode } from "./shop/us-states.mjs";
import { validateEmail } from "./validation";

export type ActionState<Field extends string = string> = {
  status: "idle" | "success" | "error" | "unavailable";
  message?: string;
  errors?: Errors<Field>;
  /** Echoed back so fields keep their values after a failed submit. Never contains passwords. */
  values?: Partial<Record<Field, string>>;
};

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};
/** Passwords are used exactly as typed. */
const secret = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.slice(0, 1000) : "";
};
const hasErrors = (errors: object) => Object.keys(errors).length > 0;
const FIX_FIELDS = "Please correct the highlighted fields.";

/* Personal information */

export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account/profile");
  const values = { firstName: text(formData, "firstName"), lastName: text(formData, "lastName"), phone: text(formData, "phone") };
  const errors = validateProfile(values);
  if (hasErrors(errors)) return { status: "error", message: FIX_FIELDS, errors, values };
  await run("UPDATE users SET first_name = ?, last_name = ?, phone = ?, updated_at = ? WHERE id = ?", [
    values.firstName,
    values.lastName,
    values.phone,
    Date.now(),
    user.id,
  ]);
  revalidatePath("/account", "layout");
  return { status: "success", message: "Your information has been saved.", values };
}

/* Login details */

/** Returns an error message, or `null` when the password is right. */
async function checkCurrentPassword(user: SessionUser, password: string) {
  if (!password) return "Please enter your current password.";
  if (await isLimited("passwordCheck", user.id)) return "Too many attempts. Please wait 15 minutes and try again.";
  const credentials = await findCredentials(user.id);
  if (await verifyPassword(password, credentials?.passwordHash)) return null;
  await recordHit("passwordCheck", user.id);
  return "This is not your current password.";
}

export async function saveLoginDetails(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account/settings");
  const values = { email: normalizeEmail(text(formData, "email")), username: text(formData, "username") };
  const errors: Errors<string> = {};
  const emailError = validateEmail(values.email);
  const usernameError = validateUsername(values.username);
  if (emailError) errors.email = emailError;
  if (usernameError) errors.username = usernameError;
  if (!hasErrors(errors)) {
    const passwordError = await checkCurrentPassword(user, secret(formData, "currentPassword"));
    if (passwordError) errors.currentPassword = passwordError;
  }
  if (hasErrors(errors)) return { status: "error", message: FIX_FIELDS, errors, values };

  const emailChanged = values.email !== user.email;
  try {
    await transaction([
      {
        sql: `UPDATE users SET email = ?, username = ?, updated_at = ?${emailChanged ? ", email_verified_at = NULL" : ""} WHERE id = ?`,
        args: [values.email, normalizeUsername(values.username), Date.now(), user.id],
      },
      // Links sent to the old address must not work any more.
      ...(emailChanged ? [{ sql: "DELETE FROM auth_tokens WHERE user_id = ?", args: [user.id] }] : []),
    ]);
  } catch (error) {
    if (isDuplicate(error, "users.email")) return { status: "error", errors: { email: "This email address is already in use." }, values };
    if (isDuplicate(error, "users.username")) return { status: "error", errors: { username: "This username is already taken." }, values };
    throw error;
  }
  if (emailChanged && isEmailConfigured()) after(() => sendVerificationEmail({ ...user, email: values.email }));
  revalidatePath("/account", "layout");
  return { status: "success", message: "Your login details have been saved.", values };
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account/password");
  const password = secret(formData, "password");
  const errors: Errors<string> = validatePasswordPair({ password, confirmPassword: secret(formData, "confirmPassword") });
  if (!hasErrors(errors)) {
    const passwordError = await checkCurrentPassword(user, secret(formData, "currentPassword"));
    if (passwordError) errors.currentPassword = passwordError;
  }
  if (hasErrors(errors)) return { status: "error", message: FIX_FIELDS, errors };
  await transaction([
    { sql: "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", args: [await hashPassword(password), Date.now(), user.id] },
    // A reset link that is still open must not undo this change.
    { sql: "DELETE FROM auth_tokens WHERE user_id = ? AND purpose = 'reset'", args: [user.id] },
  ]);
  await endOtherSessions(user.id);
  return { status: "success", message: "Your password has been changed. Other devices have been logged out." };
}

export async function logOutOtherDevices(): Promise<ActionState> {
  const user = await requireUser("/account/settings");
  const count = await endOtherSessions(user.id);
  return {
    status: "success",
    message: count === 0 ? "You are not logged in on any other device." : `Logged out of ${count} other ${count === 1 ? "session" : "sessions"}.`,
  };
}

/* Email links */

export async function resendVerification(): Promise<ActionState> {
  const user = await requireUser("/account/settings");
  if (user.emailVerified) return { status: "success", message: "Your email address is already confirmed." };
  if (!isEmailConfigured()) return { status: "unavailable", message: "Email confirmation isn't available yet." };
  if (await isLimited("email", user.id)) return { status: "error", message: "We already sent several emails. Please try again in an hour." };
  await recordHit("email", user.id);
  return (await sendVerificationEmail(user))
    ? { status: "success", message: `We sent a confirmation link to ${user.email}.` }
    : { status: "error", message: "The email could not be sent. Please try again later." };
}

export async function confirmEmail(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const found = await consumeToken(text(formData, "token"), "verify");
  const changed = found
    ? await run("UPDATE users SET email_verified_at = ? WHERE id = ? AND email = ?", [Date.now(), found.userId, found.email])
    : 0;
  return changed
    ? { status: "success", message: "Your email address is confirmed." }
    : { status: "error", message: "This link has expired or was already used. You can request a new one in Account Settings." };
}

export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = normalizeEmail(text(formData, "email"));
  const error = validateEmail(email);
  if (error) return { status: "error", errors: { email: error }, values: { email } };
  if (!isEmailConfigured()) {
    return {
      status: "unavailable",
      message: "Password reset emails aren't connected yet, so nothing was sent. Please contact our team and we will help you log in.",
      values: { email },
    };
  }

  const ip = await clientIp();
  if (await isLimited("emailIp", ip)) return { status: "error", message: "Too many requests. Please try again in an hour.", values: { email } };
  await recordHit("emailIp", ip);
  // The answer and its timing are the same for every address, so nobody can find out who has an account.
  after(async () => {
    const user = await findByIdentifier(email);
    if (!user || (await isLimited("email", user.id))) return;
    await recordHit("email", user.id);
    await sendResetEmail(user);
  });
  return { status: "success", message: `If ${email} has an account, a reset link is on its way. It works for one hour.` };
}

export async function resetPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = text(formData, "token");
  const password = secret(formData, "password");
  const errors = validatePasswordPair({ password, confirmPassword: secret(formData, "confirmPassword") });
  if (hasErrors(errors)) return { status: "error", message: FIX_FIELDS, errors };

  const expired: ActionState = { status: "error", message: "This link has expired or was already used. Please request a new one." };
  if (!(await findToken(token, "reset"))) return expired;
  const passwordHash = await hashPassword(password);
  const found = await consumeToken(token, "reset");
  if (!found) return expired;
  await transaction([
    { sql: "UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", args: [passwordHash, Date.now(), found.userId] },
    { sql: "DELETE FROM sessions WHERE user_id = ?", args: [found.userId] },
  ]);
  await clearHits("loginAccount", found.userId);
  return { status: "success" };
}

/* Addresses */

const readAddress = (formData: FormData) => readAddressFields((name) => text(formData, name));

export async function saveAddress(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/account/addresses");
  const values = readAddress(formData);
  const errors = validateAddress(values);
  if (hasErrors(errors)) return { status: "error", message: FIX_FIELDS, errors, values };
  values.region = toStateCode(values.region);
  const id = text(formData, "id");
  const [changed] = await transaction([id ? updateAddress(user.id, id, values) : insertAddress(user.id, values)]);
  if (!changed) {
    const message = id ? "This address no longer exists." : `You can save up to ${MAX_ADDRESSES} addresses. Please remove one first.`;
    return { status: "error", message, values };
  }
  revalidatePath("/account/addresses");
  return { status: "success", message: "Address saved." };
}

export async function deleteAddress(formData: FormData) {
  const user = await requireUser("/account/addresses");
  await removeAddress(user.id, text(formData, "id"));
  revalidatePath("/account/addresses");
}

export async function setDefaultAddress(formData: FormData) {
  const user = await requireUser("/account/addresses");
  await makeDefault(user.id, text(formData, "id"));
  revalidatePath("/account/addresses");
}

/* Checkout */

export type OrderState = ActionState & {
  number?: string;
  /** The cart or the shipping price changed since it was reviewed. */
  cartChanged?: boolean;
};

export async function placeOrder(_prev: OrderState, formData: FormData): Promise<OrderState> {
  const user = await requireUser("/checkout");
  const attempt = text(formData, "attempt");
  if (!/^[\w-]{16,64}$/.test(attempt)) return { status: "error", message: "Please reload the page and try again." };

  const placed = await findAttempt(user.id, attempt);
  if (placed) return { status: "success", number: placed.number };

  const customer: CustomerFields = {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    email: normalizeEmail(text(formData, "email")),
    phone: text(formData, "phone"),
  };
  const notes = text(formData, "notes");
  const addressId = text(formData, "addressId");
  const values: Record<string, string> = { ...readAddress(formData), ...customer, notes, addressId };
  const fail = (message: string, more: Partial<OrderState> = {}): OrderState => ({ status: "error", message, values, ...more });

  // What is ordered, what it costs and how it is fulfilled comes from the database and the catalog, never from the form.
  const cart = describeCart(await getCart(user.id));
  if (cart.lines.length === 0) return fail("Your cart is empty.", { cartChanged: true });
  if (cartSignature(cart.lines) !== formData.get("signature")?.toString().replaceAll("\r\n", "\n")) {
    return fail("Your cart has changed since you opened this page. Please check the updated items and place your order again.", {
      cartChanged: true,
    });
  }

  const errors: Errors<string> = validateCustomer(customer);
  if (notes.length > 1000) errors.notes = "Please keep this under 1,000 characters.";

  const shippingOptionId = text(formData, "shippingOption");
  let address: AddressFields | null = null;
  if (cart.shipping.length === 0) {
    if (shippingOptionId) return fail("These products are available for local pickup only and cannot be shipped.");
  } else if (addressId && addressId !== "new") {
    const saved = await getAddress(user.id, addressId);
    if (!saved) return fail("This address no longer exists. Please choose another one.");
    address = readAddressFields((name) => saved[name]);
    if (hasErrors(validateAddress(address))) {
      return fail("We can't ship to this saved address. Please choose or add a complete address in one of the 50 U.S. states.");
    }
  } else {
    address = { ...readAddress(formData), fullName: `${customer.firstName} ${customer.lastName}`, phone: customer.phone };
    Object.assign(errors, validateAddress(address));
  }
  if (hasErrors(errors)) return fail(FIX_FIELDS, { errors });
  if (address) address.region = toStateCode(address.region);
  if (await isLimited("order", user.id)) {
    return fail("You have placed many orders in the last hour. Please try again later or contact our team.");
  }

  // Calculated again here. The customer must have seen exactly this price.
  const options = address ? await quoteShipping(cart.lines, address) : [];
  const shippingOption = options.find((option) => option.id === shippingOptionId && String(option.cents) === text(formData, "shippingCents")) ?? null;
  if (!shippingOption && (options.length > 0 || shippingOptionId)) {
    return fail("The shipping price has been updated. Please check it and place your order again.", { cartChanged: true });
  }

  let number: string;
  try {
    number = await createOrder({
      userId: user.id,
      attempt,
      customer,
      address,
      shippingOption,
      notes,
      ...cart,
      also: address && formData.get("saveAddress") === "on" && addressId === "new" ? [insertAddress(user.id, address)] : [],
    });
  } catch (error) {
    // A double click: the first request has just created this order.
    const existing = isDuplicate(error, "orders.attempt") ? await findAttempt(user.id, attempt) : undefined;
    if (!existing) throw error;
    return { status: "success", number: existing.number };
  }

  await recordHit("order", user.id);
  after(async () => {
    const order = await getOrder(user.id, number);
    if (order) await announceOrder(order);
  });
  revalidatePath("/account", "layout");
  return { status: "success", number };
}

/** Tells the MQ team (ORDER_WEBHOOK_URL) and the customer. The order is already saved, so a failure here loses nothing. */
async function announceOrder(order: Order) {
  const webhook = process.env.ORDER_WEBHOOK_URL?.trim();
  const tasks: Promise<unknown>[] = [sendEmail(receivedEmail(order, order.items))];
  if (webhook) {
    const total = getTotal(order);
    const money = (cents: number | null) => (cents === null ? "To be confirmed" : formatCents(cents));
    const body = {
      type: "order",
      number: order.number,
      fulfillment: getOrderKind(order),
      customer: { name: `${order.firstName} ${order.lastName}`, email: order.email, phone: order.phone },
      address: order.address,
      notes: order.notes,
      subtotal: formatCents(order.subtotalCents),
      shipping: money(order.shippingCents),
      shippingService: order.shippingService,
      tax: money(order.taxCents),
      total: formatCents(total.cents),
      totalIsFinal: total.isFinal,
      items: order.items.map((item) => ({
        code: item.code,
        name: item.name,
        finish: item.finish || null,
        quantity: item.quantity,
        unitPrice: item.unitCents === null ? "On request" : formatCents(item.unitCents),
        fulfillment: item.fulfillment,
      })),
    };
    tasks.push(
      fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      }).then(
        (response) => response.ok || console.error(`[orders] The webhook refused order ${order.number} (${response.status}).`),
        () => console.error(`[orders] The webhook could not be reached for order ${order.number}.`),
      ),
    );
  }
  await Promise.all(tasks);
}
