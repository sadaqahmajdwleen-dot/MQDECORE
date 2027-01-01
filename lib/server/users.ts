import "server-only";
import { randomUUID } from "node:crypto";
import { sendEmail } from "./email";
import { one, run, transaction } from "./db";
import { createToken, hashToken } from "./session";

const HOUR = 60 * 60 * 1000;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const normalizeUsername = (username: string) => username.trim().toLowerCase() || null;

type Credentials = { id: string; firstName: string; email: string; passwordHash: string };
const credentialColumns = "id, first_name AS firstName, email, password_hash AS passwordHash";

/** Finds a customer by email or username. */
export const findByIdentifier = (identifier: string) =>
  one<Credentials>(
    `SELECT ${credentialColumns} FROM users WHERE ${identifier.includes("@") ? "email" : "username"} = ?`,
    [identifier.trim().toLowerCase()],
  );

export const findCredentials = (id: string) => one<Credentials>(`SELECT ${credentialColumns} FROM users WHERE id = ?`, [id]);

type NewUser = { firstName: string; lastName: string; email: string; phone: string; passwordHash: string };

/** Throws a UNIQUE constraint error when the email is already registered. */
export async function createUser(user: NewUser) {
  const id = randomUUID();
  const now = Date.now();
  await run(
    `INSERT INTO users (id, first_name, last_name, email, phone, password_hash, terms_accepted_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, user.firstName.trim(), user.lastName.trim(), normalizeEmail(user.email), user.phone.trim(), user.passwordHash, now, now, now],
  );
  return id;
}

type Purpose = "reset" | "verify";
const LIFETIME: Record<Purpose, number> = { reset: HOUR, verify: 48 * HOUR };

/** Creates a one-time link token. Any earlier token for the same purpose stops working. */
async function issueToken(userId: string, email: string, purpose: Purpose) {
  const token = createToken();
  await transaction([
    { sql: "DELETE FROM auth_tokens WHERE (user_id = ? AND purpose = ?) OR expires_at <= ?", args: [userId, purpose, Date.now()] },
    {
      sql: "INSERT INTO auth_tokens (token_hash, user_id, purpose, email, expires_at) VALUES (?, ?, ?, ?, ?)",
      args: [hashToken(token), userId, purpose, email, Date.now() + LIFETIME[purpose]],
    },
  ]);
  return token;
}

export const findToken = (token: string, purpose: Purpose) =>
  one<{ userId: string; email: string }>(
    "SELECT user_id AS userId, email FROM auth_tokens WHERE token_hash = ? AND purpose = ? AND expires_at > ?",
    [hashToken(token), purpose, Date.now()],
  );

/** Deletes the token and reports whether this call was the one that used it. */
export async function consumeToken(token: string, purpose: Purpose) {
  const found = await findToken(token, purpose);
  if (!found) return null;
  return (await run("DELETE FROM auth_tokens WHERE token_hash = ?", [hashToken(token)])) === 1 ? found : null;
}

export async function sendVerificationEmail(user: { id: string; firstName: string; email: string }) {
  const token = await issueToken(user.id, user.email, "verify");
  return sendEmail({
    to: user.email,
    subject: "Confirm your email address",
    paragraphs: [
      `Hello ${user.firstName},`,
      "Thank you for creating an MQ Modern Decor account. Please confirm that this is your email address. The link works for 48 hours.",
    ],
    action: { label: "Confirm Email", path: `/verify-email?token=${token}` },
  });
}

export async function sendResetEmail(user: { id: string; firstName: string; email: string }) {
  const token = await issueToken(user.id, user.email, "reset");
  return sendEmail({
    to: user.email,
    subject: "Reset your password",
    paragraphs: [
      `Hello ${user.firstName},`,
      "We received a request to reset your MQ Modern Decor password. The link works once, for one hour. If you did not ask for it, you can ignore this email.",
    ],
    action: { label: "Choose a New Password", path: `/reset-password?token=${token}` },
  });
}
