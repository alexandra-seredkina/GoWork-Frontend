<div align="center">

**English** · [Русский](README.ru.md)

<br />

<img src="docs/screenshots/hero-landing.png" alt="GoWork Frontend Multilingual Landing Hero" width="100%" />

<h1>GoWork Frontend</h1>

<p>
  <strong>Multilingual, mobile-first Next.js 16 &amp; React 19 web application for international hiring.</strong><br />
  6 locales with full Arabic RTL support, zero-<code>localStorage</code> <code>HttpOnly</code> cookie sessions, fail-closed edge RBAC, and hardened production CSP.
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&labelColor=14171B&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&labelColor=14171B&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5%20strict-3178C6?style=flat-square&labelColor=14171B&logo=typescript&logoColor=white" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&labelColor=14171B&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/next--intl-6%20Locales%20%2B%20RTL-8B5CF6?style=flat-square&labelColor=14171B" alt="next-intl (6 locales + RTL)" />
  <img src="https://img.shields.io/badge/Tests-Vitest%20%2B%20Playwright-16A34A?style=flat-square&labelColor=14171B&logo=vitest&logoColor=white" alt="Vitest + Playwright" />
  <img src="https://img.shields.io/badge/npm%20audit-0%20vulns-16A34A?style=flat-square&labelColor=14171B" alt="0 npm audit vulnerabilities" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0EA5E9?style=flat-square&labelColor=14171B" alt="MIT License" /></a>
</p>

<p>
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features--ux-highlights">Features</a> ·
  <a href="#frontend-security-posture">Security</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#quality-linting--testing">Testing</a> ·
  <a href="https://github.com/alexandra-seredkina/GoWork-Backend">Backend Repo ↗</a>
</p>

</div>

---

## About

**GoWork Frontend** is the multilingual client application for the GoWork international hiring platform. Candidates browse SSR-rendered vacancies across 6 languages, build and clone structured resumes, and track their applications; employers publish openings, search public resumes, and advance candidates through the hiring pipeline.

GoWork is split into **two independent repositories**:

| Repository | Stack | Responsibility |
| :--- | :--- | :--- |
| **[GoWork-Frontend](https://github.com/alexandra-seredkina/GoWork-Frontend)** *(this repo)* | Next.js 16, React 19, Tailwind CSS 4, `next-intl`, TanStack Query | Multilingual UI (6 locales + RTL), SSR catalog, edge middleware RBAC, responsive layouts, E2E & unit tests |
| **[GoWork-Backend](https://github.com/alexandra-seredkina/GoWork-Backend)** | NestJS 11, Prisma 7, PostgreSQL 16, Passport, Swagger | REST API, auth & OAuth 2.0, RBAC/IDOR enforcement, magic-byte uploads, async translations, multi-currency data |

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/vacancies-catalog.png" alt="Public job vacancies catalog with search and filters" width="100%" /><br />
      <sub><b>Vacancies Catalog</b> — SSR-rendered job board with real-time search, filters &amp; pagination</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/vacancy-detail.png" alt="Vacancy detail page with structured requirements and apply form" width="100%" /><br />
      <sub><b>Vacancy Detail</b> — structured compensation, required skills &amp; one-click candidate application</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/employer-applications.png" alt="Employer vacancy applications pipeline with status controls" width="100%" /><br />
      <sub><b>Employer Applications Pipeline</b> — review applicants, inspect resumes &amp; update status transitions</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/resume-view.png" alt="Candidate resume detail view with experience and skills" width="100%" /><br />
      <sub><b>Candidate Resume View</b> — localized experience, education, weighted skills &amp; visibility indicators</sub>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/mobile-vacancies.png" alt="Mobile-first vacancies catalog on 375px viewport" width="320" /><br />
  <sub><b>Mobile-First Responsive Layout (375px)</b> — accessible drawer menu &amp; verified zero horizontal overflow</sub>
</div>

---

## Features & UX Highlights

- **6-Language i18n + Arabic RTL**: Full `next-intl` localization across English (`en`), Russian (`ru`), Azerbaijani (`az`), Ukrainian (`uk`), Arabic (`ar`, `dir="rtl"`), and Turkish (`tr`), with **495 keys per locale** and 100% key parity enforced by automated Vitest tests.
- **Mobile-First Responsive Design**: Accessible navigation drawer, touch-friendly controls, and verified zero horizontal overflow (`scrollWidth === 375`) at `375×812` across public, auth, candidate, and employer pages.
- **Real-Time Vacancy Search & Pagination**: Filterable public catalog with keyword search, location picker, employment type, schedule, experience level, salary bounds, and SSR metadata/sitemap generation.
- **Candidate Resume Builder & Cloning**: Multi-section editor for work experience, education, languages, and continuous-search multi-skill selection (`SkillsSelector`), plus one-click resume cloning and visibility controls.
- **Employer Hiring Pipeline**: Create/edit/pause/close vacancies, browse public candidate resumes (`/candidates`), and review per-vacancy applicants with live status updates (`SENT`, `VIEWED`, `INVITED`, `ACCEPTED`, `REJECTED`).
- **Accessible Feedback & Flows**: Unified toast notifications (`ToastProvider`), confirmation modals (`ConfirmModal`, `DeleteVacancyModal`), `<Suspense>`-wrapped OAuth callback hydration, and sanitized error boundaries (`profile/error.tsx`).

---

## Frontend Security Posture

Every client-side trust boundary—session cookies, URLs, media paths, SSR parameters, and browser headers—is hardened and covered by Vitest unit tests and Playwright E2E security regressions.

| Control | Status | Implementation Details |
| :--- | :---: | :--- |
| **Zero-`localStorage` Cookie Auth** | ✅ | JWTs are never stored in `localStorage`, `sessionStorage`, or JS-readable `document.cookie`. All API requests use `credentials: 'include'` against the backend's `HttpOnly` cookie session; `/auth/callback` hydrates strictly via `GET /auth/me` without reading tokens from query parameters. |
| **Strict URL & Media Allowlisting** | ✅ | `src/lib/url-safety.ts` enforces an explicit `http:` / `https:` allowlist (`safeExternalUrl`, `isValidHttpUrl`), rejecting `javascript:`, `data:`, and `vbscript:` XSS vectors. Both `resolveMediaUrl()` and `toRelativeMediaPath()` reject `..` and `\` path traversal sequences. External links carry `rel="noopener noreferrer"`. |
| **Fail-Closed Edge RBAC (`middleware.ts`)** | ✅ | Verifies the `HttpOnly` JWT cookie using `jose` (`jwtVerify`). Fails closed when `JWT_SECRET` is unset (zero fallback secrets), rejects forged/expired tokens, and enforces role gates on `/profile*`, `/applications`, `/resumes/*`, `/candidates`, `/my-vacancies`, `/vacancies/create`, `/vacancies/*/edit`, and `/vacancies/*/applications` while keeping `/vacancies` and `/vacancies/[id]` public. |
| **Safe SSR Fetching & Input Encoding** | ✅ | `src/lib/server-api.ts` validates dynamic IDs via `isValidUuid()`, URL-encodes dynamic path and query parameters (`encodeURIComponent`), and avoids leaking raw `error.message` strings in UI error boundaries. |
| **Hardened Production CSP & HTTP Headers** | ✅ | `next.config.ts` disables `X-Powered-By` (`poweredByHeader: false`) and applies `Content-Security-Policy` (`script-src 'self' 'unsafe-inline'` in production; `'unsafe-eval'` strictly scoped to non-production dev mode; `frame-ancestors 'none'`; `object-src 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy`. |
| **Zero Production Advisories** | ✅ | `npm audit --omit=dev` reports **0 vulnerabilities** on Next.js `16.5.1` and `next-intl` `4.17.1`. |
| **CSP Nonce Roadmap** | ⚠️ | Production `script-src` currently uses `'unsafe-inline'` for Next.js App Router hydration scripts; migrating to per-request cryptographic nonces via middleware is the recommended next hardening step for strict-dynamic deployments. |

---

## Architecture

```mermaid
flowchart TB
    Browser["Browser (6 Locales · LTR & Arabic RTL)"] --> MW["Edge Middleware (middleware.ts)<br/>next-intl Routing + jose Fail-Closed RBAC"]
    MW --> AppRouter["Next.js 16 App Router (app/[locale]/*)<br/>SSR Pages + Client Interactive Views"]
    AppRouter --> Providers["Providers<br/>AuthProvider · TanStack Query · ToastProvider"]
    AppRouter --> ServerAPI["SSR Fetcher (src/lib/server-api.ts)<br/>UUID Validation + URL Encoding"]
    Providers --> ClientAPI["Client API Layer (src/lib/*-api.ts)<br/>credentials: 'include' + url-safety.ts"]
    ServerAPI --> Backend["GoWork-Backend REST API"]
    ClientAPI --> Backend
```

### Repository Structure

```text
frontend/
├── .github/workflows/ci.yml   # GitHub Actions: tsc, ESLint, Vitest, production Next.js build
├── app/
│   ├── [locale]/              # Localized App Router pages (vacancies, resumes, profile, applications, auth)
│   ├── robots.ts              # Dynamic robots.txt
│   └── sitemap.ts             # Multilingual sitemap generator
├── components/
│   ├── profile/               # Candidate, Employer & Admin profile views/forms, LocationPickerModal
│   ├── resume/                # ResumeForm, ResumeView, Experience/Education blocks, SkillsSelector
│   ├── vacancy/               # VacancyCatalog, VacancyView, VacancyForm, ApplicationForm, ApplicationsList
│   └── Header.tsx / Hero.tsx  # Responsive mobile drawer & landing page sections
├── e2e/
│   └── auth-and-flows.spec.ts # Playwright E2E: headers, 375px overflow, full hiring & security regressions
├── i18n/                      # Supported locales (en, ru, az, uk, ar, tr) & next-intl routing config
├── messages/                  # 6 locale JSON catalogs (495 keys each, 100% parity)
├── src/
│   ├── hooks/                 # useAuth, useDeleteVacancy, useToastStatus
│   ├── lib/                   # Typed API clients, server-api.ts, url-safety.ts
│   ├── providers/             # AuthProvider, QueryProvider, ToastProvider
│   └── __tests__/             # 6 Vitest suites (24 unit/component/i18n/security tests)
├── middleware.ts              # Fail-closed jose JWT verification + RBAC + next-intl middleware
└── next.config.ts             # Production CSP, security headers & remote media allowlist
```

### Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & UI** | Next.js 16.5 (App Router), React 19, TypeScript 5 (`strict: true`), Tailwind CSS 4, `lucide-react` |
| **State & Data Fetching** | TanStack Query v5 (`@tanstack/react-query`), typed Fetch client (`credentials: 'include'`) |
| **Internationalization** | `next-intl` 4.17 (6 locales: `en`, `ru`, `az`, `uk`, `ar` RTL, `tr`) |
| **Auth Verification** | `jose` (`jwtVerify` in Edge Middleware) |
| **Testing & Quality** | Vitest 5, Testing Library, Playwright 1.65, ESLint 9 (`eslint-config-next`) |

---

## Quick Start

### Prerequisites

- **Node.js 22+** (CI runs Node 24) and **npm**
- A running **[GoWork-Backend](https://github.com/alexandra-seredkina/GoWork-Backend)** instance (default: `http://localhost:3001`)

### 1. Clone & Configure Environment

```bash
git clone https://github.com/alexandra-seredkina/GoWork-Frontend.git
cd GoWork-Frontend
cp .env.example .env
```

Set `JWT_SECRET` in `.env` to match the backend's `JWT_SECRET` (minimum 32 characters) so `middleware.ts` can verify `HttpOnly` session cookies locally. See [`.env.example`](.env.example) for all variables (`JWT_SECRET`, `JWT_EXPIRES_IN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`).

### 2. Install & Run Development Server

```bash
npm ci
npm run dev
```

Open **`http://localhost:3000/en`** (or `/ru`, `/az`, `/uk`, `/ar`, `/tr`).

### 3. Production Build & Start

```bash
npm run build
npm run start
```

---

## Quality, Linting & Testing

CI runs typecheck, lint, unit/component tests, and production build on every push and pull request in [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

```bash
npm run typecheck    # Strict TypeScript typecheck — 0 errors
npm run lint         # ESLint 9 + eslint-config-next — 0 errors, 0 warnings
npm test             # Vitest — 6 suites, 24 tests (incl. 6-locale 495-key parity & URL safety)
npm run build        # Next.js 16.5 production build — 0 errors
npm run test:e2e     # Playwright E2E suite (requires running backend + frontend)
```

### Verified Quality Snapshot

| Check | Result |
| :--- | :--- |
| TypeScript (`tsc --noEmit`) | **0 errors** |
| ESLint | **0 errors, 0 warnings** |
| Vitest Unit & Component Tests (`npm test`) | **6/6 suites, 24/24 passing** (`url-safety`, `api`, `experience-utils`, `i18n-parity` across 6 locales / 495 keys, `VacancyCard`, `ApplicationsList`) |
| Playwright E2E (`npm run test:e2e`) | **2/2 passing** (CSP/security headers, 375px zero-overflow mobile drawer, end-to-end employer + candidate hiring flow, `javascript:` XSS block, RBAC redirect, zero `localStorage` token check) |
| Production Build (`npm run build`) | **PASS (0 errors, 83/83 static pages)** |
| Production Dependencies (`npm audit --omit=dev`) | **0 vulnerabilities** |

---

## Security Disclosure & License

- **Reporting a vulnerability**: Please do **not** open a public issue for security findings. Use [GitHub Private Vulnerability Reporting](https://github.com/alexandra-seredkina/GoWork-Frontend/security/advisories/new) instead.
- **License**: Released under the [MIT License](LICENSE) © 2026 Aleksandra Seredkina.
