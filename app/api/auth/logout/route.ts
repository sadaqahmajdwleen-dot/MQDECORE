import { isSameOrigin, json } from "@/lib/server/same-origin";
import { endSession } from "@/lib/server/session";

/** Ends the session in the database and removes the cookie. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, 403);
  try {
    await endSession();
    return json({ ok: true });
  } catch (error) {
    console.error(`[auth] Logout failed: ${error instanceof Error ? error.message : String(error)}`);
    return json({ error: "unavailable" }, 503);
  }
}
