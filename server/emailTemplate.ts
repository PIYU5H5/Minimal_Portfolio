export interface ContactEmailPayload {
  name: string;
  email: string;
  topic: string;
  timeline: string;
  message: string;
  submittedAt: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function sanitizeHeaderText(value: string): string {
  return value.replaceAll(/[\r\n]+/g, ' ').trim();
}

export function buildOwnerEmail(payload: ContactEmailPayload) {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeTopic = escapeHtml(payload.topic);
  const safeTimeline = escapeHtml(payload.timeline);
  const safeMessage = escapeHtml(payload.message || '(No additional message provided)').replaceAll(
    '\n',
    '<br />'
  );
  const safeDate = escapeHtml(payload.submittedAt);

  const subject = sanitizeHeaderText(
    `[Portfolio] ${payload.topic} (${payload.timeline}) — from ${payload.name}`
  );

  const text = [
    `New project inquiry from your portfolio`,
    `----------------------------------------`,
    `Name:     ${payload.name}`,
    `Email:    ${payload.email}`,
    `Topic:    ${payload.topic}`,
    `Timeline: ${payload.timeline}`,
    `Sent at:  ${payload.submittedAt}`,
    ``,
    `Message:`,
    payload.message || '(No additional message provided)',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(26,25,23,0.1);border-radius:20px;overflow:hidden;">
      <tr>
        <td style="padding:28px 28px 20px;border-bottom:1px solid rgba(26,25,23,0.08);background:#FAF8F5;">
          <p style="margin:0 0 6px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#C96F4B;">New Studio Inquiry</p>
          <h1 style="margin:0;font-size:22px;font-weight:600;color:#1A1917;">${safeName} reached out</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;border-collapse:collapse;">
            <tr>
              <td style="padding:8px 0;font-size:12px;color:#6B665E;width:96px;vertical-align:top;">Email</td>
              <td style="padding:8px 0;font-size:14px;color:#1A1917;font-weight:500;">
                <a href="mailto:${safeEmail}" style="color:#4D7C5F;text-decoration:none;">${safeEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-size:12px;color:#6B665E;vertical-align:top;">Project</td>
              <td style="padding:8px 0;font-size:14px;color:#1A1917;">${safeTopic}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-size:12px;color:#6B665E;vertical-align:top;">Timeline</td>
              <td style="padding:8px 0;font-size:14px;color:#1A1917;">${safeTimeline}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;font-size:12px;color:#6B665E;vertical-align:top;">Received</td>
              <td style="padding:8px 0;font-size:13px;color:#6B665E;">${safeDate}</td>
            </tr>
          </table>
          <div style="padding:18px;background:#FAF8F5;border:1px solid rgba(26,25,23,0.08);border-radius:14px;">
            <p style="margin:0 0 8px;font-family:monospace;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#6B665E;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#1A1917;">${safeMessage}</p>
          </div>
          <p style="margin:22px 0 0;font-size:12px;color:#6B665E;">Hit Reply to respond directly to ${safeName}.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

export function buildAutoReplyEmail(payload: ContactEmailPayload) {
  const safeName = escapeHtml(payload.name);
  const safeTopic = escapeHtml(payload.topic);
  const safeTimeline = escapeHtml(payload.timeline);

  const subject = sanitizeHeaderText(`Thanks for reaching out, ${payload.name} — Piyush Jadhav`);

  const text = [
    `Hi ${payload.name},`,
    ``,
    `Thanks for sending over a note about ${payload.topic} (${payload.timeline}).`,
    `I've received your message and will typically get back to you within 24 hours.`,
    ``,
    `Warm regards,`,
    `Piyush Jadhav`,
    `Pune, India`,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(26,25,23,0.1);border-radius:20px;padding:28px;">
      <tr>
        <td>
          <p style="margin:0 0 8px;font-family:monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#4D7C5F;">Message received</p>
          <h1 style="margin:0 0 14px;font-size:22px;font-weight:600;color:#1A1917;">Hi ${safeName},</h1>
          <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#6B665E;">
            Thanks for reaching out about <strong style="color:#1A1917;">${safeTopic}</strong> (${safeTimeline}).
            I&apos;ve received your note and will reply directly within 24 hours.
          </p>
          <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#1A1917;">
            Warmly,<br />
            <strong>Piyush Jadhav</strong><br />
            <span style="color:#6B665E;font-size:13px;">Pune, India</span>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
