import "server-only";
import { siteConfig, siteUrl } from "@/lib/site-data";

/**
 * Account emails through Resend (https://resend.com). Needs RESEND_API_KEY and
 * EMAIL_FROM. Without them nothing is sent, and the pages say so.
 */
export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());

type Email = { to: string; subject: string; paragraphs: string[]; action?: { label: string; path: string } };

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export async function sendEmail({ to, subject, paragraphs, action }: Email): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  const link = action && new URL(action.path, siteUrl).toString();

  const html = `<div style="background:#f5efe5;padding:32px 16px;font-family:Arial,sans-serif;color:#28211b">
<div style="max-width:520px;margin:auto;background:#fff;border-top:4px solid #c5a064;padding:32px">
<p style="margin:0 0 20px;font-family:Georgia,serif;font-size:22px;color:#0b0908">${escape(siteConfig.name)}</p>
${paragraphs.map((text) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${escape(text)}</p>`).join("\n")}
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
        text: [...paragraphs, ...(action && link ? [`${action.label}: ${link}`] : [])].join("\n\n"),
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
