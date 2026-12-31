# Piyush Jadhav — Studio Portfolio

A modular React 19 + TypeScript + Vite portfolio with Three.js WebGL scenes, Lenis inertia smooth scrolling, Framer Motion spring physics, native `<dialog>` modals, and a secure Express + Nodemailer **SMTP backend route** (`POST /api/contact`).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Three.js, Lenis, Lucide React
- **Backend:** Express 5, Nodemailer, Zod, Helmet, CORS, `express-rate-limit`

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure SMTP credentials:**
   ```bash
   cp .env.example .env
   ```
   Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO_EMAIL` in `.env`.

   > **Gmail tip:** Turn on 2-Step Verification and generate a 16-character App Password at `https://myaccount.google.com/apppasswords`. Use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`.
   >
   > Works with any SMTP provider (Brevo, Resend SMTP, Zoho, Mailgun, Outlook, AWS SES, custom domain).

3. **Run frontend + backend together:**
   ```bash
   npm run dev
   ```
   - Web app: `http://localhost:5173`
   - API server: `http://localhost:3001` (Vite proxies `/api/*` automatically)

## API Endpoints

- `GET /api/health` — Returns server status and whether SMTP credentials are loaded (`smtpConfigured`).
- `POST /api/contact` — Validates payload with Zod, filters bots via honeypot, applies IP rate limiting (5 req / 15 min), escapes HTML against injection, sends a styled HTML + plain-text email to `CONTACT_TO_EMAIL` (with `replyTo` set to the client), and optionally sends an auto-reply (`SEND_AUTO_REPLY=true`).

## Production Build & Start

```bash
npm run build
npm start
```

This builds the Vite SPA to `dist/` and compiles the Express SMTP server to `dist-server/`, then serves both from a single Node process on `PORT` (default `3001`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs Vite + Express SMTP API with watch mode |
| `npm run dev:web` | Runs only the frontend |
| `npm run dev:api` | Runs only the SMTP backend |
| `npm run typecheck` | Type-checks both frontend and backend |
| `npm run build` | Builds frontend (`dist/`) and server (`dist-server/`) |
| `npm start` | Starts the production server |
