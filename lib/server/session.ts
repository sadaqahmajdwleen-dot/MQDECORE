import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { SESSION_COOKIE } from "@/lib/auth-routes";
import { one, run, transaction } from "./db";

const DAY = 24 * 60 * 60 * 1000;
/** “Remember me” keeps the login for 30 days. Otherwise it ends with the browser, or after a day. */
const REMEMBERED = 30 * DAY;
const SHORT = DAY;

export type SessionUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string | null;
  phone: string;
  emailVerified: boolean;
  createdAt: number;
};

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const createToken = () => randomBytes(32).toString("base64url");

export async function startSession(userId: string, remember: boolean) {
  const token = createToken();
  const now = Date.now();
  const lifetime = remember ? REMEMBERED : SHORT;
  await transaction([
    { sql: "DELETE FROM sessions WHERE expires_at <= ?", args: [now] },
    {
      sql: "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
      args: [hashToken(token), userId, now, now + lifetime],
    },
  ]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: REMEMBERED / 1000 } : {}),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  jar.delete(SESSION_COOKIE);
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
}

/** Logs out every other device. */
export async function endOtherSessions(userId: string) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  return run("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", [userId, hashToken(token)]);
}

/** The logged-in customer, checked against the database. `null` for guests and expired sessions. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // Expiry depends on the current time, so private content is never prepared ahead by prefetching.
  await connection();
  const row = await one<Omit<SessionUser, "emailVerified"> & { emailVerifiedAt: number | null }>(
    `SELECT u.id, u.first_name AS firstName, u.last_name AS lastName, u.email, u.username, u.phone,
            u.email_verified_at AS emailVerifiedAt, u.created_at AS createdAt
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [hashToken(token), Date.now()],
  );
  if (!row) return null;
  const { emailVerifiedAt, ...user } = row;
  return { ...user, emailVerified: emailVerifiedAt !== null };
});

/** For private pages: returns the customer, or sends them to log in and then back to `path`. */
export async function requireUser(path: string): Promise<SessionUser> {
  const user = await getUser();
  if (user) return user;
  const expired = (await cookies()).has(SESSION_COOKIE);
  const reason = expired ? "expired" : path === "/checkout" ? "checkout" : "";
  redirect(`/login?${new URLSearchParams({ next: path, ...(reason ? { reason } : {}) })}`);
}
