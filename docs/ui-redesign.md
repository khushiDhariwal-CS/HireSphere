# HireSphere UI redesign
Design source: [HireSphere – Human-first recruitment](https://www.figma.com/design/G7VDWJZ9gVA1sibEpJfyOH).
The Figma file includes 10 editable screens, shared color variables, reusable button components and a linked interactive prototype. The React implementation uses the same typography (self-hosted DM Sans and Playfair Display), warm ivory, mint and deep teal, responsive layout, and keyboard focus styling.

## Changes
- Responsive landing, navigation, job discovery, filters, job details and authentication.
- Candidate and recruiter dashboard next-step cards, clearer empty states, and a dedicated career-tool hub with links to all existing tools.
- Restyled existing workspace pages and shared controls, without changing the backend, role authorization, résumé privacy, provider restrictions, or real job/application data.
- Recruiter CTA selects recruiter registration; applications, sign-in, save-job, and dashboard routes retain their existing API calls.
- Local fonts remove external font requests. Illustrative content is clearly labeled.

## Verification
From frontend: npm ci, VITE_NOTIFICATION_POLL_ONLY=true npm run build, npm run preview -- --host 127.0.0.1 --port 4173.
In a separate test terminal install Python Playwright in an appropriate isolated environment and its Chromium browser (`python -m playwright install chromium`), then run `python frontend/test/ui_smoke.py` from repository root with the local preview running. Set HS_BROWSER_EXECUTABLE if using an installed compatible Chromium binary; set HS_SCREENSHOT_DIR to capture screenshots. This browser test deliberately mocks API responses with fictional data and refuses non-local URLs. It is not evidence of new production backend integration testing.
Verified 22 UI smoke checks on desktop 1440px and mobile 390px, including role-based routing, login, job filters, saving, application modal, recruiter CTA and mobile navigation. Production build passed; frontend production dependency audit reported zero vulnerabilities.
