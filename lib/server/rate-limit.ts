import "server-only";
import { headers } from "next/headers";
import { one, run } from "./db";

const MINUTE = 60_000;

/** Kept in the database, so limits hold across restarts and server instances. */
const LIMITS = {
  /** Failed logins for one account. */
  loginAccount: { limit: 10, ms: 15 * MINUTE },
  /** Failed logins from one address, across accounts. */
  loginIp: { limit: 50, ms: 15 * MINUTE },
  register: { limit: 30, ms: 60 * MINUTE },
  /** Emails sent to one customer. */
  email: { limit: 4, ms: 60 * MINUTE },
  emailIp: { limit: 30, ms: 60 * MINUTE },
  order: { limit: 20, ms: 60 * MINUTE },
  /** Wrong “current password” answers inside the account. */
  passwordCheck: { limit: 10, ms: 15 * MINUTE },
} as const;

type LimitName = keyof typeof LIMITS;

export async function clientIp() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "unknown";
}

export async function isLimited(name: LimitName, id: string) {
  const { limit, ms } = LIMITS[name];
  const row = await one<{ n: number }>("SELECT COUNT(*) AS n FROM rate_limits WHERE key = ? AND at > ?", [
    `${name}:${id}`,
    Date.now() - ms,
  ]);
  return (row?.n ?? 0) >= limit;
}

export async function recordHit(name: LimitName, id: string) {
  const now = Date.now();
  await run("INSERT INTO rate_limits (key, at) VALUES (?, ?)", [`${name}:${id}`, now]);
  if (Math.random() < 0.05) await run("DELETE FROM rate_limits WHERE at < ?", [now - 60 * MINUTE]);
}

export const clearHits = (name: LimitName, id: string) => run("DELETE FROM rate_limits WHERE key = ?", [`${name}:${id}`]);
