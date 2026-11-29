// Email sending for password resets and deadline reminders.
// Configure with SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and MAIL_FROM (e.g. a Gmail app password).
// Without SMTP settings, emails are printed to the server log instead of sent, so flows can still be tested.
const nodemailer = require('nodemailer');

const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const transporter = configured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

const FROM = process.env.MAIL_FROM || `RizQara Global Education <${process.env.SMTP_USER || 'no-reply@rizqaraglobaleducation.com'}>`;

/** Wraps body HTML in the RizQara email layout. */
function layout(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#FDF5F7;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #f1e4e7">
      <tr><td style="background:#500000;padding:20px 24px;color:#ffffff;font-size:20px;font-weight:bold">RizQara <span style="font-weight:normal;font-size:12px;letter-spacing:2px;opacity:.75">GLOBAL EDUCATION</span></td></tr>
      <tr><td style="padding:28px 24px">
        <h1 style="margin:0 0 16px;font-size:20px;color:#111827">${title}</h1>
        ${bodyHtml}
      </td></tr>
      <tr><td style="padding:16px 24px;background:#FBF8F8;color:#9ca3af;font-size:12px">You're receiving this because you have an account at RizQara Global Education.</td></tr>
    </table>
  </td></tr></table></body></html>`;
}

const button = (href, label) =>
  `<a href="${href}" style="display:inline-block;background:#500000;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold">${label}</a>`;

async function sendMail({ to, subject, title, html, text }) {
  if (!transporter) {
    console.log(`\n[mailer] SMTP not configured — email not sent.\n  To: ${to}\n  Subject: ${subject}\n  ${text}\n`);
    return { logged: true };
  }
  return transporter.sendMail({ from: FROM, to, subject, text, html: layout(title, html) });
}

module.exports = { sendMail, button, mailConfigured: configured };
