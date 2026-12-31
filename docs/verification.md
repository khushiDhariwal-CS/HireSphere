# Review and verification

Review date: 2026-12-31. Source: owner-provided HireSphere(2).zip. The original archive was preserved. The published snapshot is the reviewed source, not a history of the unreviewed archive.

## Observed results

| Check | Result |
| --- | --- |
| Original dependency installs | Both succeeded with lifecycle scripts disabled |
| Original frontend production build | Passed |
| Security regressions after fixes | 11/11 passed, with synthetic model fixtures |
| Reviewed frontend production build | Passed; the main bundle produces a size warning |
| npm dependency audit (after dependency updates) | Backend and frontend: zero reported vulnerabilities at time of check |
| Live database persistence | Not verified: temporary MongoDB 8 failed CPU discovery; MongoDB 7 could not open a required resource in the isolated environment |
| External Gemini, SMTP, production deployment | Not exercised |

The localhost regression suite verifies missing/invalid/suspended/stale authentication, admin role separation, invalid registration, uniform password reset responses with SMTP disabled, bounded job queries, partial updates, private résumé ownership/access, Socket.IO room restrictions, logout token revocation and startup refusal without a JWT secret.

## Reviewed changes

- Required explicit signing secret; restrict bearer authentication and reject stale token versions.
- Removed requester-visible reset credentials and hardcoded demo passwords. Seed now refuses production, nonloopback and nonempty databases.
- Socket.IO membership derived from authenticated database identity.
- Removed public upload serving and obsolete public-cloud upload helper. PDF/TXT files receive random storage IDs, restrictive filesystem permissions and authenticated downloads.
- Validated key query and mutation inputs, bounded pagination and escaped literal search input; preserved omitted fields on job updates.
- Updated vulnerable dependency versions and lockfiles; checked application import and build.
- Added environment templates, local-first configuration, explicit external AI opt-in and escaped user-controlled email HTML.

## Remaining production work

The 11 regression tests use mocked model methods; they do not prove database correctness. Before deployment, test real isolated MongoDB registration/login, persistence, duplicate application uniqueness, profile updates, ownership checks, résumé upload/download/delete, interview scheduling, seed behavior and concurrent writes. Review multi-document transactions, orphan cleanup, index migrations and file retention. Review identity recovery, session handling, distributed rate limits, monitoring, durable encrypted storage, malware scanning, dependency updates, HTTPS, fair hiring and external-provider data privacy. The current browser stores bearer tokens in localStorage; mitigate XSS risk and consider a secure session architecture before production. Strong input validation and a clean npm audit do not guarantee security.

No live data, real emails, external AI requests, provider credentials or production environment were used in the verification.


## MongoDB-backed integration gate

The `MongoDB integration` GitHub Actions workflow provisions a disposable MongoDB 7 service on a fresh runner, runs the existing synthetic security checks, exercises the actual HTTP API with real Mongoose persistence and then builds the frontend. It uses no live data, provider credentials or external AI/SMTP.

To reproduce locally, provision an **empty, dedicated, disposable** MongoDB instance on loopback, separate from all other projects. Install both backend and frontend dependencies and run:

```bash
cd backend
HIRESPHERE_TEST_MONGODB_URI=mongodb://127.0.0.1:27017/hiresphere_demo node --test test/mongodb.integration.js
```

The integration suite rejects non-loopback or nonempty databases, generates synthetic credentials, checks seed refusal, account/profile creation, password hashing, job access, private résumé permissions, concurrent duplicate applications and atomic applicant counts, interview and notification persistence, withdrawal privacy, reconnect persistence, password reset and token revocation. It intentionally retains the synthetic database records in the disposable database for inspection. The GitHub Actions result must be checked before claiming the real MongoDB flow passes; adding this workflow alone is not evidence of a successful database-backed run.

Additional changes found while preparing the integration checks: applicant counters use an atomic increment, and withdrawn applications no longer expose private résumé/profile content or permit recruiter-only operations to restore them. Broader cross-document transactional guarantees remain out of scope.
