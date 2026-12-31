import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
}

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  const smtpHost = cleanEnv(process.env.SMTP_HOST);
  const smtpPort = Number(cleanEnv(process.env.SMTP_PORT)) || 465;
  const rawSecure = cleanEnv(process.env.SMTP_SECURE).toLowerCase();
  const smtpSecure =
    smtpPort === 465 ? true : smtpPort === 587 ? false : rawSecure ? rawSecure === 'true' : false;
  const smtpUser = cleanEnv(process.env.SMTP_USER);
  const smtpPass = cleanEnv(process.env.SMTP_PASS);
  const smtpFrom = cleanEnv(process.env.SMTP_FROM);
  const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);

  const payload = {
    ok: true,
    smtpConfigured,
    smtp: {
      host: smtpHost || null,
      port: smtpPort,
      secure: smtpSecure,
      hasCustomFrom: Boolean(smtpFrom),
      fromHasPlaceholder: smtpFrom.includes('your-email@'),
      hasContactToEmail: Boolean(cleanEnv(process.env.CONTACT_TO_EMAIL)),
    },
    timestamp: new Date().toISOString(),
  };

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(200);
    if (typeof target.json === 'function') {
      target.json(payload);
      return;
    }
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}
