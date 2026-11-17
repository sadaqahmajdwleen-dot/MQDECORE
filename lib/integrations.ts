/**
 * Which optional third-party integrations are configured — SERVER ONLY.
 * Features backed by an unconfigured integration are hidden instead of
 * showing a form that can never succeed.
 */

/** Newsletter sign-up is shown only when submissions have somewhere to go. */
export const isNewsletterConnected = () => Boolean(process.env.NEWSLETTER_WEBHOOK_URL?.trim());
