/**
 * Sends one email through Resend (https://resend.com). Shared by the website
 * (lib/server/email.ts) and scripts/admin.mjs. Needs RESEND_API_KEY and
 * EMAIL_FROM. Without them nothing is sent.
 */
export const BRAND = "MQ Modern Decor";
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());

/** @param {string} text */
const escape = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * @typedef {{ title: string, lines: string[] }} Section
 * @typedef {{ to: string, subject: string, paragraphs: string[], sections?: Section[], action?: { label: string, path: string } }} Email
 */

/** @param {Email} email @returns {Promise<boolean>} */
export async function sendEmail({ to, subject, paragraphs, sections = [], action }) {
  if (!isEmailConfigured()) return false;
  const link = action && new URL(action.path, siteUrl).toString();

  const html = `<div style="background:#f5efe5;padding:32px 16px;font-family:Arial,sans-serif;color:#28211b">
<div style="max-width:520px;margin:auto;background:#fff;border-top:4px solid #c5a064;padding:32px">
<p style="margin:0 0 20px;font-family:Georgia,serif;font-size:22px;color:#0b0908">${escape(BRAND)}</p>
${paragraphs.map((text) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${escape(text)}</p>`).join("\n")}
${sections
  .map(
    ({ title, lines }) => `<div style="margin:0 0 16px;padding:16px;background:#faf5ea;border-left:3px solid #c5a064">
<p style="margin:0 0 8px;font-size:15px;font-weight:bold;color:#0b0908">${escape(title)}</p>
${lines.map((line) => `<p style="margin:0 0 4px;font-size:14px;line-height:1.6">${escape(line)}</p>`).join("\n")}
</div>`,
  )
  .join("\n")}
${action && link ? `<p style="margin:24px 0 0"><a href="${escape(link)}" style="display:inline-block;background:#c5a064;color:#0b0908;padding:13px 24px;font-weight:bold;text-decoration:none">${escape(action.label)}</a></p>` : ""}
</div></div>`;

  try {
    const response = await fetch(process.env.RESEND_API_URL?.trim() || "https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}` },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM?.trim(),
        to,
        subject,
        html,
        text: [
          ...paragraphs,
          ...sections.map(({ title, lines }) => [title, ...lines].join("\n")),
          ...(action && link ? [`${action.label}: ${link}`] : []),
        ].join("\n\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error(`[email] Resend refused the message (${response.status}).`);
    return response.ok;
  } catch (error) {
    console.error(`[email] Could not reach the email service: ${error instanceof Error ? error.name : "unknown error"}`);
    return false;
  }
}
