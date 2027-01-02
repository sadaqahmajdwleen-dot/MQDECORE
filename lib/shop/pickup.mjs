/**
 * Where customers collect Wall & Ceiling Panels.
 *
 * ⚠️ `null` until MQ Modern Decor confirms it. Until then the website and emails
 * say that the team will share the location. Once it is filled in, it appears at
 * checkout, on the order page, on /shipping and in the pickup emails.
 *
 * @type {{ address: string, hours?: string, instructions?: string } | null}
 */
export const pickupLocation = null;

/** One line per confirmed detail. Empty until there are any. */
export const pickupDetails = () => {
  /** @type {{ address: string, hours?: string, instructions?: string } | null} */
  const location = pickupLocation;
  return location ? [location.address, location.hours, location.instructions].filter((line) => line !== undefined) : [];
};
