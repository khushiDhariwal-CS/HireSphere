# HireSphere AI

**A MERN recruitment and career development prototype.**

HireSphere connects candidates and recruiters through job discovery, applications, interview scheduling and role-specific dashboards. Its career tools provide résumé feedback, skill-gap suggestions, interview practice and advisory job matching.

## Features

- Candidate, recruiter and administrator dashboards with JWT-based role checks.
- Job listings and filters, saved jobs, application tracking and interview scheduling.
- Private PDF/TXT résumé uploads, text extraction and skills detection.
- Real-time notifications with authenticated Socket.IO connections.
- Optional Gemini-assisted career tools with a local heuristic fallback.
- Administrative user moderation, job review and reports.

## Architecture

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, Recharts |
| Backend | Node.js, Express, Mongoose, MongoDB |
| Authentication | JWT bearer tokens, bcrypt, Zod validation |
| Documents | Private local storage, Multer, PDF parsing |
| Notifications | Socket.IO, optional Nodemailer SMTP |
| Career tools | Optional Google Gemini API, deterministic heuristic fallback |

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

SMTP and external AI are **disabled by default**. Without Gemini enabled, AI tools use a heuristic fallback and are not claims of measured predictive accuracy. Set `ENABLE_EXTERNAL_AI=true` and `GEMINI_API_KEY` only if your users have consented to sending permitted data to the external provider. Never send real résumés or hiring data to external services without appropriate permission. Configure SMTP only if you intend to send emails. Password reset responses never return the reset token to the requester.

The current review version uses private local résumé storage. It does not publish uploads or use public Cloudinary links. For production, use properly isolated, encrypted, access-controlled durable storage and migrate legacy uploaded files separately.

## Verification

After installing both backend and frontend dependencies:

```bash
cd backend
npm test
npm audit
cd ../frontend
npm run build
npm audit
```

The security regression suite exercises actual loopback HTTP and Socket.IO endpoints with synthetic model fixtures, real JWT handling and temporary private file fixtures. The [MongoDB integration workflow](https://github.com/khushiDhariwal-CS/HireSphere/actions/runs/53000994830) additionally ran 10/10 real MongoDB-backed HTTP tests, 11/11 security regressions and a frontend production build successfully. See [verification notes](docs/verification.md) for results, local reproduction steps and limits. No production deployment or external AI/SMTP integration was tested.

## Project status

This is a portfolio/development prototype, not a production-ready hiring system. AI scores are advisory: a human must make hiring decisions, and fairness, consent, retention and data protection still need review before use with real applicants.

The source was supplied by the project owner. The review, security hardening, dependency updates, tests and documentation were AI-assisted. No license was supplied with the original archive; no new license or third-party ownership claim is inferred here.
