import { after } from "next/server";
import { validateRegister } from "@/lib/account-validation";
import { isDuplicate } from "@/lib/server/db";
import { isEmailConfigured } from "@/lib/server/email";
import { hashPassword } from "@/lib/server/password";
import { clientIp, isLimited, recordHit } from "@/lib/server/rate-limit";
import { isSameOrigin, json, readJson } from "@/lib/server/same-origin";
import { startSession } from "@/lib/server/session";
import { applyStatements, mergeStatements } from "@/lib/server/shop";
import { createUser, normalizeEmail, sendVerificationEmail } from "@/lib/server/users";

/** Creates the account, logs the customer in and keeps their guest cart and favorites. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ message: "This request was blocked." }, 403);
  const body = await readJson(request);
  if (!body) return json({ message: "Please check the form and try again." }, 400);
  const text = (key: string) => (typeof body[key] === "string" ? body[key] : "");
  const fields = {
    firstName: text("firstName"),
    lastName: text("lastName"),
    email: text("email"),
    phone: text("phone"),
    password: text("password"),
    confirmPassword: text("confirmPassword"),
    terms: body.terms === true,
  };
  const errors = validateRegister(fields);
  if (Object.keys(errors).length > 0) return json({ errors }, 400);

  try {
    const ip = await clientIp();
    if (await isLimited("register", ip)) return json({ message: "Too many new accounts from this connection. Please try again in an hour." }, 429);
    await recordHit("register", ip);

    let id: string;
    try {
      id = await createUser({ ...fields, passwordHash: await hashPassword(fields.password) });
    } catch (error) {
      if (!isDuplicate(error, "users.email")) throw error;
      return json({ errors: { email: "This email already has an account. Please log in instead." } }, 409);
    }
    await applyStatements(mergeStatements(id, body.cart, body.favorites));
    await startSession(id, true);
    if (isEmailConfigured()) {
      after(() => sendVerificationEmail({ id, firstName: fields.firstName.trim(), email: normalizeEmail(fields.email) }));
    }
    return json({ firstName: fields.firstName.trim() }, 201);
  } catch (error) {
    console.error(`[auth] Registration failed: ${error instanceof Error ? error.message : String(error)}`);
    return json({ message: "Accounts are temporarily unavailable. Your cart is safe on this device. Please try again soon." }, 503);
  }
}
