/** Shared by proxy.ts, the server and the browser. No server-only code here. */
export const SESSION_COOKIE = "mq_session";

const ORIGIN = "http://internal";

/** Only paths on this site are allowed, so a crafted link can't send customers elsewhere after login. */
export function safeNext(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  try {
    const url = new URL(value, ORIGIN);
    if (url.origin !== ORIGIN || /^\/(login|register|forgot-password|reset-password|api)(\/|$)/.test(url.pathname)) return fallback;
    // "/.//host" is on our origin but becomes "//host", which browsers open as another website.
    if (url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

/** Why the customer was sent to the login page. */
export const loginNotices: Record<string, string> = {
  checkout: "Please log in or create an account to continue with your purchase.",
  expired: "Your session has expired. Please log in again to continue.",
  reset: "Your password has been changed. Please log in with the new one.",
};
