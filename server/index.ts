import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { buildAutoReplyEmail, buildOwnerEmail, sanitizeHeaderText } from './emailTemplate.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'piyushjadhavyt@gmail.com';
const SEND_AUTO_REPLY = process.env.SEND_AUTO_REPLY === 'true';

const smtpHost = process.env.SMTP_HOST?.trim() || '';
const smtpPort = Number(process.env.SMTP_PORT) || 465;
const smtpSecure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE === 'true'
  : smtpPort === 465;
const smtpUser = process.env.SMTP_USER?.trim() || '';
const smtpPass = process.env.SMTP_PASS?.trim() || '';
const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser;

const smtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      pool: true,
      maxConnections: 3,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    })
  : null;

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters for your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  topic: z.string().trim().min(2).max(120).default('Website & Brand'),
  timeline: z.string().trim().min(2).max(60).default('Flexible'),
  message: z.string().trim().max(4000).optional().default(''),
  // Hidden anti-spam honeypot field — real users leave it empty.
  company: z.string().max(200).optional().default(''),
});

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = CLIENT_ORIGIN.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

app.use(express.json({ limit: '32kb' }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    ok: false,
    code: 'RATE_LIMITED',
    error: 'Too many messages sent from this device. Please wait a few minutes and try again.',
  },
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    smtpConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/contact', contactLimiter, async (req: Request, res: Response) => {
  const result = contactSchema.safeParse(req.body);
  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    res.status(400).json({
      ok: false,
      code: 'VALIDATION_ERROR',
      error: result.error.issues[0]?.message || 'Please check the form fields and try again.',
      fieldErrors,
    });
    return;
  }

  // Silently accept honeypot hits so bots do not learn why they were filtered.
  if (result.data.company.trim().length > 0) {
    res.status(200).json({ ok: true, message: 'Message received.' });
    return;
  }

  if (!transporter || !smtpConfigured) {
    res.status(503).json({
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error:
        'SMTP credentials are not configured on the server yet. Copy .env.example to .env and add your SMTP settings.',
    });
    return;
  }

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
      to: CONTACT_TO_EMAIL,
      replyTo: `"${payload.name.replaceAll('"', '')}" <${payload.email}>`,
      subject: ownerEmail.subject,
      text: ownerEmail.text,
      html: ownerEmail.html,
    });

    if (SEND_AUTO_REPLY) {
      const replyEmail = buildAutoReplyEmail(payload);
      // Fire auto-reply best-effort without failing the primary inquiry response.
      transporter
        .sendMail({
          from: smtpFrom,
          to: payload.email,
          subject: replyEmail.subject,
          text: replyEmail.text,
          html: replyEmail.html,
        })
        .catch((autoErr: unknown) => {
          console.warn('[smtp] Auto-reply failed:', autoErr);
        });
    }

    res.status(200).json({
      ok: true,
      message: 'Message delivered successfully.',
    });
  } catch (err) {
    console.error('[smtp] Failed to send contact email:', err);
    res.status(502).json({
      ok: false,
      code: 'SMTP_SEND_FAILED',
      error: 'Could not deliver your message right now. Please try again or email directly.',
    });
  }
});

// Serve built Vite SPA in production
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h', etag: true }));
  app.get('/{*splat}', (req: Request, res: Response) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ ok: false, error: 'API route not found.' });
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[api] Portfolio server listening on http://localhost:${PORT}`);
  if (!smtpConfigured) {
    console.warn(
      '[smtp] SMTP is not configured yet. Copy .env.example to .env to enable POST /api/contact.'
    );
  }
});
