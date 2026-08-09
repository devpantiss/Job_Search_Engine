# PLAN.md — IndustriaLink Implementation Plan

> Based on AUDIT.md findings. Covers Phases 1–4.
> Audit confirmed: Server RBAC, auth flow, job/application CRUD, and client
> Axios/AuthContext are all sound and will be preserved. Rebuilds are scoped
> to the areas the audit flagged.

---

## Phase 1 — Landing Page

**Goal**: A public-facing marketing/entry page that would not look out of place
on a well-funded HR-tech startup, while staying immediately legible to a
blue-collar worker on a mid-range Android phone.

### What the audit found
- `LandingPage.tsx` (34 KB) already exists and has 7 sections including a
  video hero, stats bar, sectors grid, featured jobs, how-it-works, employer
  promo banner, testimonials, and bottom CTA.
- Stats/copy are hardcoded inline — not in a config file.
- Footer is a one-liner with no navigation.
- No mobile hamburger menu in PublicLayout.
- `PublicLayout` wraps both landing and job-search pages; footer is shared.

### Changes for Phase 1

#### [MODIFY] `client/src/utils/landingConfig.ts` [NEW]
- Extract all hardcoded stats, testimonials, and "popular search" tags from
  `LandingPage.tsx` into a typed config file so they can be updated without
  touching component code. Clearly marked with `// PLACEHOLDER` comments
  where numbers are not yet real.

#### [MODIFY] `client/src/pages/job-engine/LandingPage.tsx`
- Import stats/testimonials from `landingConfig.ts` instead of inline.
- Add `loading="lazy"` and explicit dimensions to all below-fold images.
- Ensure semantic HTML: single `<h1>`, section landmarks, button roles.
- Fix: video poster URL must be an available image (already uses Unsplash ✓).

#### [MODIFY] `client/src/layouts/PublicLayout.tsx`
- Add mobile hamburger menu (controlled by `useState`), hidden on md+.
- Replace one-liner footer with a structured 4-column footer:
  - Column 1: Logo + tagline
  - Column 2: Job Seekers links
  - Column 3: Employers links
  - Column 4: Company/Legal links

#### [MODIFY] `server/src/config/constants.ts`
- Fix CORS origin to include `:5174` to resolve the critical CORS mismatch.

#### Gate check
- `tsc --noEmit` passes with 0 errors.
- Page renders at 375px with no overlapping elements.
- All nav links resolve to real routes.

---

## Phase 2 — Employee (Job Seeker) Side

**Goal**: Full signup → profile → search → apply → track status loop, working
end-to-end with real API calls. No fake modals. No placeholder flows.

### What the audit found
- Employee register flow (`/register/employee`) exists with a 4-step form.
- Employee dashboard (`/employee/dashboard`) exists with profile completion,
  saved jobs, recent applications.
- `MyApplications.tsx` renders a DataTable — functional but not mobile-friendly
  (dense table on small screens).
- `Profile.tsx` (12 KB) and `Documents.tsx` (6.5 KB) exist.
- No password reset flow anywhere in the codebase.
- `BrowseJobs.tsx` (5.2 KB) is a thin wrapper; SearchEnginePage is the real browse UI.
- Application status tracker is a tab-filtered table; no visual timeline.

### Changes for Phase 2

#### [MODIFY] `client/src/pages/employee/MyApplications.tsx`
- Replace dense DataTable with card-based layout for mobile.
- Add a visual status pipeline (horizontal steps: Applied → Shortlisted →
  Interview → Offer → Hired) so workers can see progress at a glance.
- Interview date and offer details surfaced directly on cards, not buried in columns.

#### [NEW] `client/src/pages/employee/ApplicationDetail.tsx`
- Full-page view of a single application (status timeline, interview details,
  notes from employer, withdraw/accept CTA).

#### [MODIFY] `client/src/pages/register/EmployeeRegister.tsx`
- Verify form steps work against the real API (no mock data in registration).
- Add clear field-level error messages (Zod validation).
- Add a success screen that links to `/employee/dashboard`.

#### [NEW] `client/src/pages/ForgotPassword.tsx` [STUBBED]
- UI-only page with email input; shows a "Email not yet wired — contact admin"
  message. Route: `/forgot-password`. Clearly documented as stub.

#### [NEW] Server: `server/src/routes/auth.routes.ts` — add stub endpoint
- `POST /api/auth/forgot-password` → returns `{ message: "Email reset not yet wired" }`
- Documented in SUMMARY.md.

#### [MODIFY] `client/src/pages/employee/Dashboard.tsx`
- Ensure application count stats pull from real `/applications` API, not mocked.
- Add "Profile completion" prompt if `profileCompletionPct < 100`.

#### Gate check
- Full loop: register → login → view profile → find job → apply → see status in My Applications.
- `tsc --noEmit` passes.
- PHASE2.md written with deviations.

---

## Phase 3 — Employer Side

**Goal**: Employer can post a job; an employee from Phase 2 can find and apply;
employer sees and updates that application status. This exact loop must work.

### What the audit found
- `PostJob.tsx` (14 KB) exists with a multi-step form, calls `createNewJob` ✓.
- `ApplicationsInbox.tsx` (12 KB) is the most complete employer screen.
  Status management (shortlist/interview/offer/reject) is wired to PATCH API ✓.
- `ActiveJobs.tsx` (5 KB) — job list with pause/resume.
- `CandidatePool.tsx` (13 KB) — search across all employee profiles.
- `Analytics.tsx` (7 KB) — charts for application funnel, sector distribution.
- Job schema is missing `tier` field (Odisha/National/Global) — UI has it but
  it's not persisted.

### Changes for Phase 3

#### [MODIFY] `server/src/types/index.ts`
- Add `tier?: "state" | "national" | "global"` to `Job` interface.

#### [MODIFY] `server/src/controllers/jobController.ts`
- Include `tier` in `createJob` and `updateJob`.
- Add `tier` to `getJobs` filter logic.

#### [MODIFY] `client/src/types/job.types.ts`
- Add `tier` field to match server.

#### [MODIFY] `client/src/pages/employer/PostJob.tsx`
- Add tier selection step to the post-job form.
- Ensure all form fields map 1:1 to the API body.

#### [MODIFY] `client/src/pages/employer/ApplicationsInbox.tsx`
- Add "Hired" as a status option (currently stops at "offer_extended").
- Add `interviewDate` date-picker to interview scheduling modal.

#### [MODIFY] `server/src/types/index.ts`
- Add `"hired"` to `ApplicationStatus` union type.

#### [MODIFY] `server/src/controllers/applicationController.ts`
- Allow `patchApplicationStatus` to set `"hired"`.

#### Gate check
- Employer posts job → Employee finds it via search → Employee applies →
  Employer sees application in inbox → Employer sets status →
  Employee sees updated status in My Applications.
- `tsc --noEmit` passes. PHASE3.md written.

---

## Phase 4 — Admin Side

**Goal**: Real role-based access control verified server-side. Admin dashboard
with real queries. Audit log of admin actions. Job moderation. Verification queue.

### What the audit found
- Admin routes are ALL protected by `router.use(verifyToken, requireRole("admin"))` ✓.
- `Dashboard.tsx` (admin) has Recharts but `userGrowth` data has 5 hardcoded months.
- `VerificationQueue.tsx` (10 KB) — UI for approving/rejecting workers and employers ✓.
- `ManageWorkers.tsx` (9.8 KB) and `ManageEmployers.tsx` (9.5 KB) — user management ✓.
- `JobPostings.tsx` (5.5 KB) — job moderation with flag/remove ✓.
- No audit log exists (model, API, or UI).

### Changes for Phase 4

#### [NEW] Server: `server/src/types/index.ts`
- Add `AuditLogEntry` interface: `{ id, adminId, adminName, action, targetType, targetId, detail, timestamp }`.

#### [NEW] Server: `db.ts`
- Add `auditLogs = new Map<string, AuditLogEntry>()` to InMemoryDB.

#### [NEW] Server: admin controller — `logAdminAction` helper
- Called internally by: `verifyEmployee`, `verifyEmployer`, `patchUserStatus`,
  `patchJobStatus` (delete), `getStats`.

#### [NEW] Server route: `GET /admin/audit-log`
- Returns paginated audit log entries, newest first.

#### [NEW] Client: `adminService.ts` — `getAuditLog()`

#### [NEW] Client: `client/src/pages/admin/AuditLog.tsx`
- Paginated table of admin actions: timestamp, admin name, action type, target.

#### [MODIFY] `client/src/router/AppRouter.tsx`
- Add `/admin/audit-log` route.

#### [MODIFY] Admin layout sidebar
- Add "Audit Log" nav item.

#### [MODIFY] `client/src/pages/admin/Dashboard.tsx`
- Fix `userGrowth` chart to use real data derived from `db.employees`/`db.companies`
  `createdAt` timestamps grouped by month, not hardcoded.

#### RBAC Verification (explicit test list)
- Employee token → GET `/api/admin/stats` → 403 ✓ (by requireRole)
- Employer token → GET `/api/admin/stats` → 403 ✓
- Employee token → POST `/api/jobs` → 403 ✓ (requireRole "employer")
- Employer token → DELETE `/api/jobs/:id` → 403 ✓ (requireRole "admin")
- Public (no token) → GET `/api/applications` → 401 ✓

#### Gate check
- All four RBAC tests pass (verifiable via curl/Postman or automated).
- Audit log records and displays admin actions.
- `tsc --noEmit` passes. PHASE4.md written.

---

## Target File Structure (additions/changes only)

```
client/src/
  utils/
    landingConfig.ts            [NEW] — stats, testimonials, popular tags
  pages/
    ForgotPassword.tsx          [NEW] — stubbed password reset UI
    employee/
      ApplicationDetail.tsx     [NEW] — single application detail + timeline
  layouts/
    PublicLayout.tsx            [MODIFY] — mobile menu + full footer

server/src/
  types/
    index.ts                    [MODIFY] — AuditLogEntry, tier on Job, "hired" status
  config/
    db.ts                       [MODIFY] — add auditLogs Map
    constants.ts                [MODIFY] — fix CORS origin
  controllers/
    adminController.ts          [MODIFY] — add logAdminAction, getAuditLog
    jobController.ts            [MODIFY] — add tier to create/update/filter
    applicationController.ts    [MODIFY] — allow "hired" status
  routes/
    auth.routes.ts              [MODIFY] — add /forgot-password stub
    admin.routes.ts             [MODIFY] — add /audit-log route

Root:
  AUDIT.md                      [DONE]
  PLAN.md                       [THIS FILE]
  PHASE1.md                     [to be written after Phase 1]
  PHASE2.md                     [to be written after Phase 2]
  PHASE3.md                     [to be written after Phase 3]
  PHASE4.md                     [to be written after Phase 4]
  SUMMARY.md                    [final deliverable]
```

---

## PostgreSQL Migration Path (for reference)

When the in-memory store needs to be replaced:
1. Install `pg` + `drizzle-orm` (or `prisma`).
2. Each `Map<string, T>` in `InMemoryDB` maps to a table.
3. `getNextId` → replace with `SERIAL` or `uuid_generate_v4()`.
4. Seed data moves to a migration/seed script.
5. No controller logic needs to change — only `db.ts` and its imports.

---

## Open Questions (decisions already made, documented for record)

- **Password reset**: Will be stubbed (no SMTP key available). Documented in SUMMARY.md.
- **Email/SMS notifications**: Will be stubbed at the service layer. Documented.
- **Payment/billing**: No monetization model exists in the codebase. Not adding one.
- **File uploads**: Mock URLs remain; real S3/upload service not in scope.
- **`"hired"` status**: Will be added to both server and client type definitions.
