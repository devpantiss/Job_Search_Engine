# AUDIT.md — IndustriaLink Codebase Audit

> Generated: Phase 0 — read every file before writing any new code.

---

## 1. Current Architecture

### Topology
```
/Staffing                    ← npm workspaces root
  /client                    ← React 18 + TypeScript + Vite + Tailwind CSS v3
  /server                    ← Node.js + Express + TypeScript (nodemon dev server)
```

### Client Stack
| Layer | Tool |
|---|---|
| Framework | React 18 (functional components, hooks) |
| Build | Vite 5 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v3 (dark mode via `class`, Inter font) |
| Routing | React Router v6 |
| Forms | react-hook-form + Zod |
| HTTP | Axios with interceptors + silent refresh |
| State | React Context + useState/useCallback (no Zustand) |
| Charts | Recharts |
| Notifications | react-hot-toast (wrapped in NotificationContext) |
| Icons | lucide-react |

### Server Stack
| Layer | Tool |
|---|---|
| Runtime | Node.js + Express 4 |
| Language | TypeScript 5 |
| Auth | JWT access tokens (15m) + refresh tokens (7d httpOnly cookie) |
| Database | **In-memory Map-based store** — zero persistence between restarts |
| Password | bcryptjs |
| Security | helmet, cors, express-rate-limit (100 req/15m) |
| Logging | morgan (dev/combined) |

---

## 2. Data Models

### Server-side (source of truth: `server/src/types/index.ts`)

**DBUser** `config/db.ts`
- id, email, passwordHash, role ("employee"|"employer"|"admin"), name, companyId?, isVerified

**EmployeeProfile**
- id (EMP-XXXX), userId, fullName, dob, gender, nationality, nationalId, phone, email
- address{street,city,state,pincode,country}, willingToRelocate, preferredLocations[]
- primarySector, secondarySector?, jobCategory, experienceYears, employmentTypeSought
- expectedSalaryMin/Max, currency, availability, skills[], certifications[], safetyHours
- documents[{name,type,url,uploadedAt,status}], profileCompletionPct
- verificationStatus("pending"|"verified"|"rejected"), createdAt

**EmployerProfile**
- id (EMP-CO-XXXX), userId, legalName, brandName, sectors[]
- companyType("PSU"|"Private"|"MNC"|"JV"|"Contractor"), establishedYear, website
- cin, gst, pan, epfoCode, esicCode?
- authorizedSignatory, signatoryDesignation, hqAddress, plantLocations[]
- workforceStrength, annualHiringVolume, hrContact{name,designation,email,phone,dept}
- providesAccommodation, providesTransport, hazardPay, isUnionWorkplace
- verificationStatus("pending"|"approved"|"rejected"|"suspended"), createdAt

**Job**
- id (JOB-XXXX), title, companyId, companyName, companyLogo?
- sector(6 keys), category, description, responsibilities[], requiredSkills[], requiredCertifications[]
- experienceMin/Max, salaryMin/Max, currency("INR"|"USD")
- location, state, employmentType("full-time"|"contract"|"seasonal"|"apprenticeship")
- openings, deadline, providesAccommodation, providesTransport, hazardPay
- status("active"|"paused"|"expired"|"flagged"), postedAt, applicationCount

**Application**
- id (APP-XXXX), jobId, jobTitle?, companyName?, sector?
- employeeId, employeeName?, employerId
- status("applied"|"shortlisted"|"interview_scheduled"|"offer_extended"|"rejected"|"withdrawn")
- appliedAt, updatedAt, notes?, interviewDate?, interviewDetails?

**Schema Gaps Identified**
- No `auditLog` model — admin actions unrecorded
- No `notification` model — in-app notifications missing
- No server-side `savedJob` model — only localStorage
- No `passwordResetToken` model — no password reset flow
- Missing `"hired"` status in Application
- No `tier` field on Job (Odisha/National/Global is UI-only)

---

## 3. Auth & Roles

### Authentication Flow
1. Login/Register → POST `/api/auth/login|register/...`
2. Server returns `accessToken` (JWT, 15m) + sets `refreshToken` httpOnly cookie (7d)
3. Client stores `accessToken` in-memory only (not localStorage) ✓
4. On 401, Axios interceptor silently calls `/api/auth/refresh` → new token
5. On refresh failure → dispatches `auth-session-expired` → AuthContext logs out

### Server-side RBAC (verified)
- Admin router: `router.use(verifyToken, requireRole("admin"))` — all endpoints protected ✓
- Application router: `router.use(verifyToken)` — all require auth ✓
- Job routes: GET public, POST/PUT employer-only, PATCH employer|admin, DELETE admin-only ✓

### Auth Gaps
- No password reset endpoint
- Admin invite code hardcoded as `"ADMIN-INVITE-2024"` — trivially guessable
- No dedicated rate limiting on auth endpoints

### User Roles Summary
| Role | Registration | Dashboard |
|---|---|---|
| `employee` | `/register/employee` | `/employee/dashboard` |
| `employer` | `/register/employer` | `/employer/dashboard` |
| `admin` | `/register/admin` (invite code) | `/admin/dashboard` |
| `public` | None | Landing + `/jobs` (no auth) |

---

## 4. Known Issues

### Critical
1. **CORS mismatch**: Server `CORS_ORIGIN = "http://localhost:5173"` but Vite runs on `:5174`
2. **In-memory DB**: All data resets on server restart (by design for demo; must be documented)
3. **Hardcoded default passwords**: `Worker@2024`, `Employer@2024`, `Admin@2024` — no change mechanism
4. **`isVerified` overloaded**: Used as both email-verification AND suspension flag — fragile

### Significant
5. No audit log for admin actions
6. No in-app or server-side notifications (toast only)
7. `savedJobs` in localStorage only — not cross-device
8. No `tier` field on Job model
9. Two redundant admin user-list endpoints (`getUsers` + `getAdminUsers`)
10. `userGrowth` in admin stats has 5 hardcoded months + 1 partially dynamic
11. No mobile navigation (hamburger menu) in PublicLayout
12. Footer has no real navigation structure
13. Landing page stats are hardcoded inline (should be in config file per spec)

### Minor
14. Vite has no dev proxy — API calls need `VITE_API_BASE_URL` set or proxy config
15. `getNextId` collision risk if records are deleted
16. Employee registration creates mock document URLs that don't exist

---

## 5. Reuse-vs-Rebuild Recommendation

| Area | Action | Justification |
|---|---|---|
| Server auth (JWT + refresh) | ✅ REUSE | Correctly implemented; httpOnly cookie; in-memory token; role enforcement |
| Server RBAC middleware | ✅ REUSE | `requireRole` applied server-side on all protected routes |
| Job CRUD API | ✅ REUSE | Full CRUD + filtering + pagination works end-to-end |
| Application API | ✅ REUSE | Submit, update, withdraw, duplicate-check all correct |
| Admin API | ✅ REUSE + EXTEND | Core works; needs audit log endpoint added |
| In-memory DB | ✅ REUSE (documented) | Appropriate for current phase; PostgreSQL migration path documented in PLAN.md |
| Client Axios + interceptors | ✅ REUSE | Silent refresh, token in memory (not localStorage) |
| Design tokens (Tailwind config) | ✅ REUSE | Consistent, well-named; keep as-is |
| AuthContext + NotificationContext | ✅ REUSE | Clean, memoized, event-driven |
| LandingPage.tsx | 🔄 IMPROVE | Functional; extract stats to config; add mobile nav; full footer |
| SearchEnginePage.tsx | ✅ REUSE | Recently rebuilt to Indeed-style; URL param seeding working |
| JobDetailPage.tsx | ✅ REUSE | Recently rebuilt as proper detail page |
| Employee dashboard | 🔄 IMPROVE | Functional but dense; app tracker needs visual upgrade |
| Employer ApplicationsInbox | ✅ REUSE | Most complete employer screen; works end-to-end |
| Admin pages | 🔄 IMPROVE | Charts need real data; add audit log UI |
| PublicLayout footer | 🔁 REBUILD | One-liner; no navigation structure |
| PublicLayout mobile nav | 🔁 REBUILD | No hamburger menu; nav invisible on mobile |
| Password reset flow | 🆕 ADD (stubbed) | No endpoint exists; add stub with clear note |
| Audit log | 🆕 ADD | Admin spec requires it; add model + endpoint |
| `tier` field on Job | 🆕 ADD | Schema gap for geographic scoping |
| Landing page stats config | 🆕 ADD | Extract to `landingConfig.ts` |
