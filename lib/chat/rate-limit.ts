/**
 * Basic in-memory, per-client rate limiting for the chat API — SERVER ONLY.
 *
 * Best-effort: state lives in this server instance's memory, so limits reset on
 * restart and are per-instance on serverless/multi-instance hosting. For strict
 * limits in production, replace with a shared store (e.g. Redis/Upstash).
 */

type Window = { limit: number; ms: number };

const WINDOWS: Window[] = [
  { limit: 8, ms: 60_000 }, // 8 messages per minute
  { limit: 60, ms: 60 * 60_000 }, // 60 messages per hour
];

const MAX_TRACKED_CLIENTS = 5_000;
const hits = new Map<string, number[]>();

/** Records a request and returns seconds to wait if the client is over a limit. */
export function checkRateLimit(clientId: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  const longest = Math.max(...WINDOWS.map((w) => w.ms));
  const recent = (hits.get(clientId) ?? []).filter((t) => now - t < longest);

  for (const { limit, ms } of WINDOWS) {
    const inWindow = recent.filter((t) => now - t < ms);
    if (inWindow.length >= limit) {
      hits.set(clientId, recent);
      return { ok: false, retryAfter: Math.max(1, Math.ceil((inWindow[0] + ms - now) / 1000)) };
    }
  }

  recent.push(now);
  hits.set(clientId, recent);

  // Keep memory bounded: drop the oldest-inserted clients.
  if (hits.size > MAX_TRACKED_CLIENTS) {
    const overflow = hits.size - MAX_TRACKED_CLIENTS;
    let removed = 0;
    for (const key of hits.keys()) {
      if (removed++ >= overflow) break;
      hits.delete(key);
    }
  }

  return { ok: true };
}
