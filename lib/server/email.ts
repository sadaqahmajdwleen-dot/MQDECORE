import "server-only";

/** Emails through Resend. Without its settings nothing is sent, and the pages say so. */
export { isEmailConfigured, sendEmail } from "./email-core.mjs";
