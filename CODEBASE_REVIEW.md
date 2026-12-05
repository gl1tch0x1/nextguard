# Nexguard codebase review

Reviewed 24 October 2026. This is a repository-wide architecture and implementation review with local runtime checks, not an exhaustive penetration test or a production deployment certification. Application source and configuration were left unchanged.

## Running application

- Frontend: http://127.0.0.1:5173
- API: http://localhost:5001
- Existing local MongoDB: connected on port 27017, database `nexguard`.
- Started background Node processes: API PID 21828; Vite PID 15732. These are development processes, not installed services, and do not restart automatically.
- Logs: `C:\Users\Acer\AppData\Local\Temp\nexguard-local`.
- Stop these processes in PowerShell: `Stop-Process -Id 21828,15732` after checking the IDs still belong to these application processes.
- For future interactive development, use `npm run dev` after stopping the background processes.

## Architecture and scope

The root npm workspace contains a React 18/Vite client and an Express 4/Mongoose API. The public site uses hash-based navigation in `client/src/main.jsx`. The authenticated platform is a modal shell in `client/src/Platform.jsx`, with student learning, lab sessions, instructor authoring, research publishing, and administration views. React contexts own authentication, toast notifications, and browser-local cart/wishlist state.

The API separates auth, public catalogs, inquiries, assistant requests, LMS, labs, instructor operations, uploads, and administration into routers. Eight Mongoose models represent users, courses, enrollments, labs, lab sessions, inquiries, services, and research. JWT cookies are HttpOnly and SameSite Strict; production cookies are Secure. Database-backed accounts are checked for active status on authenticated requests. Enrollment has a unique user/course index, and lab session updates enforce user ownership.

Content exists in three overlapping forms: MongoDB documents, academy/lab JSON, and large frontend data modules. The seeders consume different sources. Some public detail components merge or fall back to frontend copies, so the database is not consistently authoritative despite the README claim.

Labs in the application are guided exercises with notes and completion tracking. The separate Juice Shop Compose files define an optional local vulnerable target; the application does not provision per-student containers. Cart checkout and certificate-related marketing copy exceed the implemented backend capabilities.

Reviewed the entry points, route and middleware modules, data models, active frontend flows, shared API/context utilities, content sources, maintenance scripts, integration tests, and deployment configuration. Generated bundles and installed dependencies were not manually audited. CSS and presentational components were inspected at the structural level; not every responsive state was visually tested.

## Verification results

- `npm run build`: passed. Output: 646.22 kB JavaScript (182.09 kB gzip), 229.99 kB CSS (41.45 kB gzip). Vite reported the JavaScript chunk exceeding 500 kB.
- `npm test`: **27 passed, 0 failed**, including auth, student enrollment/progress/quizzes, labs, inquiries, role restrictions, admin operations, and logout.
- `node server/scripts/verify-production-architecture.js`: all reported checks succeeded in this run, including draft creation, public isolation, publication, and deletion.
- Frontend-proxied `/api/health` and `/api/ready`: HTTP 200, database connected.
- Existing content: 6 courses, 6 services, 7 research papers, 5 labs. No content seed/reset scripts were needed or run.
- In-app browser: populated homepage rendered; captured warning/error console log list was empty.
- Additional read-only check: anonymous course detail returned lesson content and quiz `correctIndex` values.

The integration suite accepts AI demo/fallback replies, so its pass does not establish that live model completions work. Production Docker behavior, live AI quality, email delivery, payment processing, and exhaustive browser workflows were not validated.

## Highest-priority findings

### Critical: password recovery enables account takeover

`server/routes/auth.js:53` generates a reset code for a submitted email and returns it directly as `recoveryCode` at line 86. The reset endpoint accepts that same code with the email and a new password. No access to the account's email inbox is required. The UI even fills in the returned code. Codes also use `Math.random`, are stored in plaintext, and are logged.

Deliver a cryptographically random, short-lived recovery token through a verified channel, store only its hash, return identical public responses, add recovery-specific throttling, and revoke existing sessions after credential changes.

### Critical: privileged demo identities remain enabled in production

`server/lib/demoAccount.js:62` supplies default administrator credentials when environment values are absent. Login checks virtual demo identities before database-backed accounts, and authentication accepts those identities without a database lookup. No production environment gate disables them. Instructor and research routes also exempt demo users from normal ownership checks.

Disable virtual demo identities by default and categorically in production, or confine them to a separate disposable environment. Remove ownership exemptions and require explicit, non-default credentials for local demonstrations.

### High: URL uploads permit server-side requests to arbitrary destinations

`server/routes/upload.js:90` fetches a caller-provided URL. Any authenticated user can invoke it. There is no private-address or redirect validation, timeout, streaming size cap, or content-type verification. Responses are buffered and saved into publicly served uploads, even if they are not images. This exposes internal HTTP resources and permits resource exhaustion. Base64 uploads also lack actual image validation.

Restrict upload roles and accepted destinations, validate every resolved address and redirect, limit bytes and duration, and decode/re-encode supported image formats server-side.

### High: public course details reveal gated lessons and quiz answers

`server/routes/courses.js:32` returns the entire published course document, including lessons and answer keys, to anonymous callers. The LMS detail route removes answers and checks enrollment, but this separate public route bypasses those protections. Confirmed with a local anonymous request.

Use an explicit public preview projection. Apply the same filtering to populated courses in `/api/lms/my-courses`, which currently also include full lesson documents.

### High: normal content seeding destroys user data

`server/scripts/sync-all-database-content.js:51` deletes every user except the configured administrator, then deletes other users' enrollments and lab sessions. It also resets the administrator password. `server/scripts/seed-content.js` contains equivalent purge logic. The README recommends these as routine setup/content synchronization commands.

Separate content upserts from destructive reset operations. A routine content seed must preserve identities and progress. Neither script was run during this review.

### High: unpublished or deleted content can remain visible in the frontend

`CourseDetailPage.jsx:104`, `ResearchDetailPage.jsx:105`, and `ServiceDetailPage.jsx:106` fall back to bundled content on API errors, including 404 responses. For slugs present in the static data modules, users can still see old content after unpublishing or deleting its database record. Existing API-only draft tests do not cover this behavior.

Treat 404/authorization errors as authoritative. Keep optional presentation defaults separate from publication content and state.

## Functional and operational findings

1. **Checkout does not enroll or charge.** `client/src/components/common/WishlistCartDrawer.jsx:108` waits on a timer, announces success, clears the cart, and opens the platform. It calls no enrollment, order, or payment endpoint. Wire this to a real enrollment flow and label any demonstration behavior explicitly.

2. **Instructor saves invalidate lesson identity.** `server/routes/instructor.js:21` reconstructs lessons without preserving `_id`, then replaces the lesson array. Mongoose creates new IDs while completed lessons and quiz attempts retain old IDs. Preserve validated existing lesson IDs and reconcile removed lessons.

3. **Admin cannot reliably manage unpublished services.** `client/src/Platform.jsx:125` loads `/services`, whose public filter returns only published records, instead of `/admin/services`. An unpublished service disappears from the admin data after refresh.

4. **Platform loading errors are swallowed.** `client/src/Platform.jsx:130` awaits `Promise.allSettled` without inspecting rejections. Its surrounding catch will not report individual request failures. This can show empty or stale dashboard data without an actionable error.

5. **Production upload delivery is incomplete.** `client/nginx.conf` proxies `/api` but not `/uploads`; uploaded image paths resolve against the frontend filesystem and usually return 404. Compose has no persistent upload volume. The API Dockerfile switches to the `node` user without creating/chowning the upload directory; fresh images may fail to create it under root-owned `/app`. These are static deployment findings; Docker was not launched.

6. **Fresh setup uses conflicting API ports.** `server/.env.example:1` and the server default use 5000, but Vite and both test scripts expect 5001. The current local `.env` already sets 5001, so this session works. Align documented development defaults.

7. **Session revocation is incomplete.** Password changes/resets do not invalidate issued JWTs; logout clears the browser cookie but does not revoke a copied token. Cookie max age is fixed at eight hours even if `SESSION_TTL` differs.

8. **CSRF behavior differs from documentation.** `verifyCsrfHeader` checks Origin when present, accepts missing Origin, and never checks `X-Requested-With`. CORS and CSRF allow all localhost ports even in production. SameSite Strict helps, but production should enforce its explicit origin policy consistently.

9. **AI budgets are incomplete.** Per-user daily limits apply only when a JWT maps to a database user. Anonymous users and virtual demo users rely on per-IP throttling. The frontend default timeout is 15 seconds while the provider timeout is 25 seconds. Provider failures return canned replies with HTTP 200, which the integration test accepts.

10. **Architecture verification can report false success.** `server/scripts/verify-production-architecture.js:130` prints an unconditional success message after logging most HTTP results; it does not assert them or aggregate failures. Its successful output here was manually checked. The main test suite is stronger but uses a fixed API URL and broad test-user cleanup and leaves enrollments behind.

11. **Maintenance and performance debt.** Large eager imports include public pages, the admin console, and static content in one bundle. CSS exceeds 13,000 lines. Legacy platform learning/lab/quiz components duplicate active academy/labs components. Consolidating these and splitting feature entry points would reduce download size and inconsistent future fixes.

## Suggested implementation order

First fix recovery, demo access, upload restrictions, public data projection, and destructive seeding. Then make publication state authoritative in the frontend, preserve lesson IDs, and complete checkout/enrollment semantics. Follow with dashboard error handling, production upload storage/proxy configuration, and regression tests for these specific failures. Optimize bundles and consolidate duplicated components after correctness is established.
