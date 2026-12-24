# World Bank Platform — Deep Audit & Perfection Plan

A deep read-only scan of the live application uncovered critical sign-in and access-control gaps, API error leaks, blocking browser popups, silent failure catches, unguarded runtime crashes, broken public receipt routing, and outdated vulnerable dependencies. This plan fixes every verified defect end-to-end, hardens security, polishes UX and error states, and syncs the verified result to GitHub `main`.

## User Review & Critical Decisions

> [!IMPORTANT]
> Because the clarifying questions were dismissed, this plan uses safe, high-impact defaults: preserve the existing banking features and layout while fixing all bugs, security flaws, crash risks, broken dialogs, and safe dependency updates—and push the verified result to GitHub `main` once complete.

- **Default Scope**: Full bug fix, security hardening, and error-state polish across client, server, and routes (keeping all active banking features intact).
- **Dependency Upgrades**: Apply safe non-breaking updates for critical/high advisories first, avoiding risky major version jumps unless required.
- **Hardcoded Credentials & Accounts**: Remove unsafe hardcoded fallback account numbers and rely on server-verified sessions and environment configuration for privileged access.
- **Final Delivery**: Run full client/server type checks, production build, and all 17 banking verification checks before syncing to GitHub `main`.

## 1. Overview & Core Concept

- **What It Does**: Eliminates the hidden runtime, routing, dialog, and security errors across the World Bank web application so every customer and administrator flow works reliably and safely.
- **Target Audience / Persona**: Retail and business banking customers managing accounts, transfers, cards, FX, and receipts—and bank administrators managing customers, KYC, transactions, and live support.
- **Key Value**: Turns a brittle multi-surface banking app into a dependable, crash-resistant, properly protected platform with clear feedback instead of blank screens, silent failures, or blocked popups.

## 2. User Experience & Visual Design

- **Key User Flows**:
  - *Public visitor*: Lands on the home gateway cleanly, opens shared receipt links directly without hitting a forced login wall, and sees a clear 404 screen on unknown routes.
  - *Customer*: Signs in once with real server-verified sessions, sees accurate account balances (never a fake hardcoded fallback account number), completes transfers/PIN checks/FX swaps with clear loading and error banners, and views tabular-aligned receipts and histories.
  - *Administrator*: Performs transaction approvals, edits, and account deletions through branded in-app confirmation and input modals (replacing browser `confirm()` and `prompt()` popups that break inside embedded previews), with real success/error toast feedback.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Crisp, calm institutional banking interface following a clean flat-surface dashboard posture—zero cluttered nested borders, zero fake status tickers, and zero decorative pulsing dots.
  - *Color Palette & Mood*: Dominant neutral canvas (`--background` slate/white pairing) with quiet structural borders and a concentrated accent budget (`--primary` emerald/slate navy) strictly reserved for primary actions and active navigation; status states (success/pending/error) always pair color with clear text labels.
  - *Typography & Hierarchy*: Preserve the app's existing display and body font pairing with `tabular-nums` enforced across every balance, transfer amount, FX rate, and ledger table column so decimals align vertically.
  - *Component Styling & Layout*: Single-elevation flat cards with hairline borders, consistent single-line header/tab controls (`whitespace-nowrap`), and balanced spacing across desktop (`1440px`) and mobile viewports (respecting the sticky bottom navigation footprint).
- **Interactive Feedback & Motion**:
  - Replace silent swallowed failures with clear inline error states, retry buttons, and toast notifications so users always know when an action succeeded or failed.
  - Replace raw monospace loading flashes with a calm, branded loading view and structured skeleton states matching the dashboard layout.
  - Every confirmation, edit, or destructive admin action uses accessible modal dialogs with smooth micro-transitions and disabled pending buttons to prevent double submissions.

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Strict Server-Side Session Verification**
  - *Chosen Approach*: Stop trusting unsigned base64 token payloads and stop auto-creating fallback admin profiles in memory; verify every bearer token cryptographically against the identity provider, return proper `401`/`403` errors when invalid, and derive admin privileges strictly from server-verified records and environment configuration.
  - *Why*: Previously anyone could craft an unsigned token claiming an admin email and gain full control.
  - *Alternatives Considered*: Keeping the fast base64 decode for speed—rejected because speed never justifies bypassing authentication on a banking platform.

- **Decision 2 — In-App Confirmation Modals Over Native Popups**
  - *Chosen Approach*: Replace all native `confirm()` and `prompt()` dialogs across admin transaction, account, and management views with reusable Radix-based confirmation and reason-input dialogs.
  - *Why*: Native popups are blocked inside sandboxed iframe previews, causing admin actions to appear silently broken.
  - *Alternatives Considered*: Leaving native popups for admin-only pages—rejected because they fail in preview and break visual consistency.

- **Decision 3 — Public Receipt Routing Separated from Protected Shell**
  - *Chosen Approach*: Move shared receipt verification routes outside the authenticated wrapper while keeping internal transaction-detail routes protected with ownership checks.
  - *Why*: Lets external recipients verify authentic receipts via share links while preventing unauthorized browsing of other customers' private transaction records.

- **Decision 4 — Safe, Incremental Dependency Patching**
  - *Chosen Approach*: Upgrade the 20+ critical and high-severity packages that have compatible non-breaking fixes (including Express, Vite, `body-parser`, `ws`, `path-to-regexp`, `lodash`, `cross-spawn`, `proxy-addr`, `postcss`, and `rollup`) while holding major breaking upgrades (`zod` v4, `drizzle-orm` v0.45+) for a separate planned migration so existing forms and queries do not break unexpectedly.
  - *Why*: Eliminates the most urgent security risk without introducing widespread breaking regressions.

- **Decision 5 — Clean Error Reporting Without Leaking Internals**
  - *Chosen Approach*: Replace raw server error message echoes and full JSON response body logs with sanitized user-friendly error messages and structured server-side diagnostic logging (excluding sensitive payloads).

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Browser Client (React)                       │
│  ┌────────────────┐  ┌────────────────────┐  ┌────────────────────┐  │
│  │ Public Gateway │  │ Verified Customer  │  │   Admin Console    │  │
│  │ Home · Receipt │  │ Dashboard · FX ·   │  │ Radix Confirm/Edit │  │
│  │ Auth · 404     │  │ Transfers · Cards  │  │ KYC · Audit · Chat │  │
│  └───────┬────────┘  └─────────┬──────────┘  └─────────┬──────────┘  │
│          └─────────────────────┼───────────────────────┘             │
│                       ErrorBoundary · Guarded Access                 │
│                   In-Memory / Validated API Client Layer             │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │ HTTPS + Verified Bearer Token
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Express API Server (:3000)                     │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Security Layer: Scoped CORS · Sanitized Logging · Rate Limiter │  │
│  │                 Strict Auth & Role Verification · Safe Errors  │  │
│  └──────────────────────────────┬─────────────────────────────────┘  │
│         ┌───────────────────────┼───────────────────────┐            │
│         ▼                       ▼                       ▼            │
│  ┌──────────────┐      ┌────────────────┐      ┌──────────────────┐  │
│  │ Public & FX  │      │ Core Banking   │      │ Admin Operations │  │
│  │ Health, Rate │      │ Accounts, PIN, │      │ KYC, Adjustments │  │
│  │ Receipt Code │      │ Transfers, Msg │      │ Rewrites, Audit  │  │
│  └──────┬───────┘      └────────┬───────┘      └────────┬─────────┘  │
└─────────┼───────────────────────┼───────────────────────┼────────────┘
          └───────────────────────┼───────────────────────┘
                                  ▼
┌──────────────────────────────────────────────────────────────────────┐
│                 Supabase PostgreSQL & Auth Provider                  │
│     Verified JWTs · User Profiles · Accounts · Ledger · Receipts     │
└──────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**: User profiles, accounts, transactions, cards, FX records, and audit entries remain anchored in Supabase PostgreSQL with consistent server-side validation and guarded null-safe client reads—never inventing fake account numbers when fields are missing.
- **Security Safeguards**:
  - Server routes verify cryptographic sign-in tokens and enforce role and ownership checks before returning or modifying private financial data; admin identity is no longer decided solely by client-side email matching.
  - Cross-origin access is restricted to known app origins rather than open wildcard access, sensitive response payloads are excluded from server logs, and unexpected errors return safe user-facing messages.
  - Configuration keys and secrets are read from server environment variables with safe startup warnings rather than scattering embedded fallback credentials across code modules.
- **Interactive Component & State Mapping**:
  - *Root & Public Router* -> Separates public landing, auth, and shared receipt verification from protected customer/admin views, preventing unexpected redirects and showing a real 404 screen for missing routes.
  - *Dashboard & Account Views* -> Guard every profile, account, and balance lookup against null/undefined values, display tabular numerals, and render honest empty/error states when no account number or data is loaded.
  - *Admin Management Dialogs* -> Wire every destructive or parameterized action (delete transaction, adjust balance, freeze/close account, approve/reject) to accessible modal dialogs with validation, pending locks, and clear toast feedback.
  - *Error Handling Layer* -> Replace silent empty `catch` blocks across critical client and server flows with explicit logging, user-visible error messages, and recoverable retry states.
- **Verification & Rollout Sequence**:
  1. Harden backend authentication, CORS, logging, error sanitization, and missing ownership guards.
  2. Fix frontend routing, remove hardcoded fake account fallbacks, guard null accesses, replace all native `confirm()`/`prompt()` dialogs with in-app modals, and surface swallowed errors.
  3. Apply compatible dependency upgrades for critical/high advisories and verify no regressions.
  4. Run client type check, server type check, production build, static audit scripts, and the 17-invariant banking verification suite.
  5. Inspect the live app across key routes, commit cleanly, and push verified updates to GitHub `main`.
