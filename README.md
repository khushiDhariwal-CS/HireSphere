# HireSphere AI

**A MERN recruitment and career development prototype.**

[Live portfolio demo](https://hiresphere-khushi.vercel.app/) (use fictional data only).

HireSphere connects candidates and recruiters through job discovery, applications, interview scheduling and role-specific dashboards. Its career tools provide résumé feedback, skill-gap suggestions, interview practice and advisory job matching.

## Guided interactive demo

Open **Try interactive demo** on the home page, or visit `/demo`. Explore fictional roles, submit a sample application, switch to recruiter view to review, shortlist and schedule a sample interview, then return to see the candidate timeline update. No login, real profile, database writes, AI calls, email or calendar delivery are required for this browser-only tour. Progress is held in memory and resets on refresh. The full authenticated flows remain separate.

## Features

- Candidate, recruiter and administrator dashboards with JWT-based role checks.
- Job listings and filters, saved jobs, application tracking and interview scheduling.
- Private PDF/TXT résumé uploads, text extraction and skills detection.
- Real-time notifications with authenticated Socket.IO connections.
- Local advisory career tools and a separate Gemini Lab for fictional, predefined scenarios with a local heuristic fallback.
- Administrative user moderation, job review and reports.

## Architecture

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Recharts |
| Backend | Node.js, Express, Mongoose, MongoDB |
| Authentication | JWT bearer tokens, bcrypt, Zod validation |
| Documents | Private MongoDB storage on Vercel; local storage for development; Multer, PDF parsing |
| Notifications | Durable notifications, Socket.IO locally, optional Resend or SMTP email |
| Career tools | Deterministic guidance; optional Google Gemini API for fictional Lab scenarios only |

The frontend calls the backend through the Vite development proxy. The backend owns authorization, résumé access, validation, database writes and notification-room membership.

## Local setup

Use Node.js 22.12+ (Node 24 was used for the audit), npm, and a **new isolated MongoDB database**. Do not point the development project at an existing production database.

### Backend

```bash
cd backend
npm ci
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value into `JWT_SECRET` in `backend/.env`, and set `MONGODB_URI` to your isolated database. The example configuration defaults to loopback. The backend refuses to start with an absent or short JWT signing key.

```bash
npm run dev
```

The API is available at `http://127.0.0.1:5000/api/health`.

### Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The browser uses the development proxy by default; `frontend/.env.example` documents optional API and WebSocket URL overrides.

### Optional synthetic demo data

The seed script is deliberately opt-in and refuses nonempty, nonlocal or production databases. It no longer wipes existing collections or uses a shared password.

To seed a **new empty** database at `mongodb://127.0.0.1:27017/hiresphere_demo`, set the following in your local backend .env:

- `ALLOW_DEMO_SEED=true`
- `DEMO_PASSWORD`: a unique password of at least 12 characters, at most 72 UTF-8 bytes.

Run `npm run seed` from backend. Use the candidate, recruiter or admin addresses printed by the script with the password you configured. Turn off `ALLOW_DEMO_SEED` after the run. Public registration cannot create admin users.

### Optional integrations

SMTP and external AI are **disabled by default**. The seven normal tools process custom inputs locally with heuristic guidance; only the authenticated Gemini AI Lab can call the external API using fixed fictional examples. Set `ENABLE_EXTERNAL_AI=true` and `GEMINI_API_KEY` for that sandbox. An atomic daily database quota caps demo calls. Gemini free-tier terms prohibit sending personal, sensitive or confidential information.

For optional test email delivery configure a dedicated sender via `RESEND_API_KEY` or SMTP and set `EMAIL_ALLOWED_RECIPIENT` to the single owner-approved address. Other addresses never receive email. Do not expose a general-purpose mailer on a public portfolio prototype. Password reset responses never reveal reset tokens.

The current review version uses private local résumé storage. It does not publish uploads or use public Cloudinary links. For production, use properly isolated, encrypted, access-controlled durable storage and migrate legacy uploaded files separately.

## Verification

After installing both backend and frontend dependencies:

```bash
cd backend
npm test
npm audit
cd ../frontend
npm test
npm run build
npm audit
```

The security regression suite exercises actual loopback HTTP and Socket.IO endpoints with synthetic model fixtures, real JWT handling and temporary private file fixtures. The [MongoDB integration workflow](https://github.com/khushiDhariwal-CS/HireSphere/actions/runs/53000994830) additionally ran 10/10 real MongoDB-backed HTTP tests, 11/11 security regressions and a frontend production build successfully. See [verification notes](docs/verification.md) for results, local reproduction steps and limits. Those earlier workflow results predate the Vercel deployment. The upgraded version subsequently passed 15 security/provider tests and 12 MongoDB integration tests, plus frontend and Vercel builds.

## Project status

This is a portfolio/development prototype, not a production-ready hiring system. AI scores are advisory: a human must make hiring decisions, and fairness, consent, retention and data protection still need review before use with real applicants.

The source was supplied by the project owner. The review, security hardening, dependency updates, tests and documentation were AI-assisted. No license was supplied with the original archive; no new license or third-party ownership claim is inferred here.

## Vercel portfolio deployment

Use the repository root as the Vercel project root. The Vite production output
is served statically and the catch-all API function uses a cached MongoDB
connection. Configure a separate empty Atlas database via a secret
`MONGODB_URI`, a random `JWT_SECRET` of at least 32 characters, and
`CLIENT_URL` equal to the deployment's HTTPS origin. Never commit secrets.

The Vercel build uses database-backed private résumé storage and refreshes
durable notifications every 15 seconds and on focus, rather than depending on
a single server process. Local development still uses Socket.IO. Resume files
are limited to 4 MiB to stay below the hosting platform's request limit.
The API must successfully connect to MongoDB before responding.

Use fictional portfolio data only. The hosted Gemini Lab is configured for fictional predefined scenarios; during verification the free-tier provider returned HTTP 503, so the local fallback was used. Reset-email delivery was verified to a restricted owner test recipient; broader delivery requires a verified sender domain and additional abuse safeguards. Do not use this prototype for actual hiring or upload real applicant information.
Before sharing the production URL, test health, deep links, sign-in,
authenticated upload and download, cross-role restrictions, job applications,
interviews and notifications against the deployed environment.
