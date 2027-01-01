import { validateLogin } from "@/lib/account-validation";
import { verifyPassword } from "@/lib/server/password";
import { clearHits, clientIp, isLimited, recordHit } from "@/lib/server/rate-limit";
import { isSameOrigin, json, readJson } from "@/lib/server/same-origin";
import { startSession } from "@/lib/server/session";
import { applyStatements, mergeStatements } from "@/lib/server/shop";
import { findByIdentifier } from "@/lib/server/users";

/** Logs the customer in and adds the guest cart and favorites sent along to the account. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ message: "This request was blocked." }, 403);
  const body = await readJson(request);
  const fields = { identifier: String(body?.identifier ?? "").slice(0, 254), password: String(body?.password ?? "").slice(0, 1000) };
  const errors = validateLogin(fields);
  if (!body || Object.keys(errors).length > 0) return json({ errors }, 400);

  try {
    const ip = await clientIp();
    const user = await findByIdentifier(fields.identifier);
    // Unknown names are counted too, so the limit gives nothing away.
    const account = user?.id ?? fields.identifier.trim().toLowerCase();
    if ((await isLimited("loginAccount", account)) || (await isLimited("loginIp", ip))) {
      return json({ message: "Too many login attempts. Please wait 15 minutes, or reset your password." }, 429);
    }
    if (!(await verifyPassword(fields.password, user?.passwordHash)) || !user) {
      await Promise.all([recordHit("loginAccount", account), recordHit("loginIp", ip)]);
      return json({ message: "The email, username or password is not correct." }, 401);
    }
    await clearHits("loginAccount", account);
    await applyStatements(mergeStatements(user.id, body.cart, body.favorites));
    await startSession(user.id, body.remember === true);
    return json({ firstName: user.firstName });
  } catch (error) {
    console.error(`[auth] Login failed: ${error instanceof Error ? error.message : String(error)}`);
    return json({ message: "Accounts are temporarily unavailable. Your cart is safe on this device. Please try again soon." }, 503);
  }
}
