/**
 * Full page load instead of a client-side navigation. Used when the customer
 * changes (login, logout, password reset) or an order is placed, so that no page
 * prepared for the previous state stays in memory.
 */
export const loadPage = (path: string) => window.location.assign(path);
