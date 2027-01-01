"use client";

/**
 * The visitor's cart, favorites and login state, shared by every component.
 *
 * Guests: kept in localStorage on this device.
 * Customers: kept in the database. Changes show immediately, are sent in order,
 * and the server's answer then becomes the truth. Anything collected as a guest
 * is added to the account at login.
 */
import { useSyncExternalStore } from "react";
import { loadPage } from "@/lib/load-page";
import { applyOperation, parseCart, parseFavorites, type CartLine, type ShopOperation, type ShopState } from "@/lib/shop/types";

export type Toast = { id: number; message: string; tone: "success" | "error"; link?: { label: string; href: string } };

type State = ShopState & {
  /** False until the cart and login state are known. */
  ready: boolean;
  toast: Toast | null;
};

const CART_KEY = "mq.cart";
const FAVORITES_KEY = "mq.favorites";
const FLASH_KEY = "mq.flash";

const initialState: State = { ready: false, user: null, cart: [], favorites: [], toast: null };
let state = initialState;
const listeners = new Set<() => void>();

function update(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Re-renders only when the selected value changes, so return a primitive or a stored reference. */
export function useShop<Value>(select: (state: State) => Value): Value {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(initialState),
  );
}

export const countItems = (cart: CartLine[]) => cart.reduce((sum, line) => sum + line.quantity, 0);

/* Messages */

let toastId = 0;
export const showToast = (message: string, options: Partial<Pick<Toast, "tone" | "link">> = {}) =>
  update({ toast: { id: ++toastId, message, tone: "success", ...options } });
export const dismissToast = (id: number) => {
  if (state.toast?.id === id) update({ toast: null });
};

/** Shows a message after the next full page load (login, registration, logout). */
export function flashNext(message: string) {
  try {
    sessionStorage.setItem(FLASH_KEY, message);
  } catch {
    // Storage is blocked: the message is only a courtesy.
  }
}

/* Guest storage */

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
const readGuest = () => ({ cart: parseCart(read(CART_KEY)), favorites: parseFavorites(read(FAVORITES_KEY)) });

function writeGuest({ cart, favorites }: Pick<ShopState, "cart" | "favorites">) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Private mode or full storage: the cart then lasts for this visit only.
  }
}
function clearGuest() {
  try {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(FAVORITES_KEY);
  } catch {
    // Nothing was stored.
  }
}

/* Server */

class RequestError extends Error {
  constructor(readonly status: number) {
    super(`Request failed (${status})`);
  }
}

async function request(change?: ShopOperation): Promise<ShopState> {
  const response = await fetch("/api/shop", {
    cache: "no-store",
    // Finishes even if the customer leaves the page right after clicking.
    ...(change
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change), keepalive: JSON.stringify(change).length < 50_000 }
      : {}),
  });
  if (!response.ok) throw new RequestError(response.status);
  return response.json() as Promise<ShopState>;
}

let queue: Promise<unknown> = Promise.resolve();
let pending = 0;
let lastSync = 0;

/** Runs server calls one after another. Only the last answer is shown, so quick clicks never flicker. */
function enqueue(task: () => Promise<ShopState | null>) {
  pending++;
  const result = queue.then(task).then(
    (next) => {
      pending--;
      if (next && pending === 0) update({ ...next, ready: true });
    },
    (error: unknown) => {
      pending--;
      throw error;
    },
  );
  queue = result.catch(() => undefined);
  return result;
}

/** Loads the current state. Guest items found on a logged-in device move into the account. */
export function syncShop(): Promise<void> {
  lastSync = Date.now();
  return enqueue(async () => {
    const remote = await request();
    if (!remote.user) return { user: null, ...readGuest() };
    const guest = readGuest();
    if (guest.cart.length === 0 && guest.favorites.length === 0) return remote;
    // Cleared first, so a second tab can't add the same items twice.
    clearGuest();
    try {
      return await request({ op: "merge", ...guest });
    } catch (error) {
      writeGuest(guest);
      throw error;
    }
  }).catch(() => {
    // Offline, or accounts are unavailable: the guest cart still works.
    if (!state.ready) update({ ready: true, ...readGuest() });
  });
}

function becomeGuest(change: ShopOperation) {
  const guest = applyOperation(readGuest(), change);
  writeGuest(guest);
  update({ user: null, ...guest });
  showToast("Your session has expired. Your items are kept on this device.", {
    tone: "error",
    link: { label: "Log in", href: "/login?reason=expired" },
  });
}

async function change(operation: ShopOperation): Promise<void> {
  if (!state.ready) await queue;
  if (!state.user) {
    // Start from storage, which another tab may have changed.
    const guest = applyOperation(readGuest(), operation);
    writeGuest(guest);
    update(guest);
    return;
  }
  update(applyOperation(state, operation));
  try {
    await enqueue(() => request(operation));
  } catch (error) {
    if (error instanceof RequestError && error.status === 401) {
      becomeGuest(operation);
      return;
    }
    showToast("This change could not be saved. Please check your connection and try again.", { tone: "error" });
    void syncShop();
  }
}

export async function addToCart(line: CartLine, name: string) {
  if (!state.ready) await queue;
  const result = change({ op: "add", ...line });
  // Confirmed at once, like the counter. If saving fails, the error message replaces this one.
  showToast(`${name} was added to your cart.`, { link: { label: "View Cart", href: "/cart" } });
  await result;
}
export const setQuantity = (line: CartLine, quantity: number) => change({ op: "set", slug: line.slug, finish: line.finish, quantity });
export const setFinish = (line: CartLine, to: string) => change({ op: "finish", slug: line.slug, finish: line.finish, to });
export const removeFromCart = (line: CartLine) => change({ op: "remove", slug: line.slug, finish: line.finish });
export const toggleFavorite = (slug: string) =>
  change({ op: state.favorites.includes(slug) ? "unfavorite" : "favorite", slug });

/** Starts the store once per page load (components/shop/ShopRuntime.tsx). */
export function startShop() {
  void syncShop();
  try {
    const message = sessionStorage.getItem(FLASH_KEY);
    if (message) {
      sessionStorage.removeItem(FLASH_KEY);
      showToast(message);
    }
  } catch {
    // Storage is blocked.
  }

  const onStorage = (event: StorageEvent) => {
    const ours = event.key === CART_KEY || event.key === FAVORITES_KEY || event.key === null;
    if (ours && state.ready && !state.user) update(readGuest());
  };
  // Picks up changes from other devices, and logins or logouts in other tabs.
  const onVisible = () => {
    if (document.visibilityState === "visible" && Date.now() - lastSync > 10_000) void syncShop();
  };
  window.addEventListener("storage", onStorage);
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/* Login, registration and logout */

export type AuthResult = { ok: boolean; firstName?: string; message?: string; errors?: Record<string, string> };

/** Sends the guest cart along, so the server adds it to the account in the same step. */
export async function authenticate(action: "login" | "register", fields: Record<string, string | boolean>): Promise<AuthResult> {
  const guest = readGuest();
  try {
    const response = await fetch(`/api/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, ...guest }),
    });
    const body = (await response.json()) as Omit<AuthResult, "ok">;
    if (response.ok) clearGuest();
    return { ...body, ok: response.ok };
  } catch {
    return { ok: false, message: "We could not reach the server. Please check your connection and try again." };
  }
}

/** A full page load follows, so no private page stays in memory. */
export async function logOut() {
  await queue;
  const response = await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" } }).catch(() => null);
  if (!response?.ok) {
    showToast("You could not be logged out. Please check your connection and try again.", { tone: "error" });
    return;
  }
  clearGuest();
  flashNext("You are logged out. See you soon.");
  loadPage("/");
}
