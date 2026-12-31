import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import {
  buildAutoReplyEmail,
  buildOwnerEmail,
  sanitizeHeaderText,
} from '../server/emailTemplate.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
}

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters for your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  topic: z.string().trim().min(2).max(120).default('Website & Brand'),
  timeline: z.string().trim().min(2).max(60).default('Flexible'),
  message: z.string().trim().max(4000).optional().default(''),
  // Hidden anti-spam honeypot field — real users leave it empty.
  company: z.string().max(200).optional().default(''),
});

// Lightweight best-effort rate limit for warm serverless instances (5 req / 15 min per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function sendJson(res: VercelResponse, statusCode: number, data: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const target = res.status(statusCode);
    if (typeof target.json === 'function') {
      target.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return req.body.length ? JSON.parse(req.body) : {};
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > 32 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, {
      ok: false,
      code: 'METHOD_NOT_ALLOWED',
      error: 'Method not allowed.',
    });
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      code: 'RATE_LIMITED',
      error: 'Too many messages sent from this device. Please wait a few minutes and try again.',
    });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const tooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
    sendJson(res, tooLarge ? 413 : 400, {
      ok: false,
      code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON',
      error: tooLarge ? 'Message payload is too large.' : 'Invalid request payload.',
    });
    return;
  }

  const result = contactSchema.safeParse(body);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    sendJson(res, 400, {
      ok: false,
      code: 'VALIDATION_ERROR',
      error: result.error.issues[0]?.message || 'Please check the form fields and try again.',
      fieldErrors,
    });
    return;
  }

  // Silently accept honeypot hits so bots do not learn why they were filtered.
  if (result.data.company.trim().length > 0) {
    sendJson(res, 200, { ok: true, message: 'Message received.' });
    return;
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || '';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const smtpSecure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : smtpPort === 465;
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;
  const contactToEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'piyushjadhavyt@gmail.com';
  const sendAutoReply = process.env.SEND_AUTO_REPLY === 'true';

  if (!smtpHost || !smtpUser || !smtpPass) {
    sendJson(res, 503, {
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error:
        'SMTP credentials are not configured on the host yet. Add SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, and CONTACT_TO_EMAIL in your deployment environment variables.',
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const submittedAt = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  const payload = {
    name: sanitizeHeaderText(result.data.name),
    email: sanitizeHeaderText(result.data.email),
    topic: sanitizeHeaderText(result.data.topic),
    timeline: sanitizeHeaderText(result.data.timeline),
    message: result.data.message,
    submittedAt: `${submittedAt} IST`,
  };

  try {
    const ownerEmail = buildOwnerEmail(payload);
    await transporter.sendMail({
      from: smtpFrom,
      to: contactToEmail,
      replyTo: `"${payload.name.replaceAll('"', '')}" <${payload.email}>`,
      subject: ownerEmail.subject,
      text: ownerEmail.text,
      html: ownerEmail.html,
    });

    if (sendAutoReply) {
      const replyEmail = buildAutoReplyEmail(payload);
      try {
        await transporter.sendMail({
          from: smtpFrom,
          to: payload.email,
          subject: replyEmail.subject,
          text: replyEmail.text,
          html: replyEmail.html,
        });
      } catch (autoErr: unknown) {
        console.warn('[smtp] Auto-reply failed:', autoErr);
      }
    }

    sendJson(res, 200, {
      ok: true,
      message: 'Message delivered successfully.',
    });
  } catch (err) {
    console.error('[smtp] Failed to send contact email:', err);
    sendJson(res, 502, {
      ok: false,
      code: 'SMTP_SEND_FAILED',
      error: 'Could not deliver your message right now. Please try again or email directly.',
    });
  }
}
