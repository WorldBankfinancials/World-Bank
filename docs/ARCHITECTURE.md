# Well Bank — Master Application Architecture

## 1. Overview
Well Bank is an enterprise institutional banking and digital treasury management application built with a Clean Architecture design, resilient persistence, and modern 2026 Supabase standards.

---

## 2. 2026 Supabase Key Architecture

In 2026, Supabase transitioned from legacy `anon` and `service_role` keys to a modern key architecture:

| Environment | Key Name | Scope & Privileges |
| :--- | :--- | :--- |
| **Browser / Client** | `VITE_SUPABASE_PUBLISHABLE_KEY` | Publicly safe. Subject to Row Level Security (RLS). Replaces legacy `anon` key. |
| **Server / Edge Functions** | `SUPABASE_SECRET_KEY` | Server-only. Bypasses RLS for administrative ledger operations. Replaces legacy `service_role` key. |

### Backward-Compatibility Matrix
The application automatically resolves credentials in priority order:
1. `SUPABASE_SECRET_KEY` $\rightarrow$ `SUPABASE_SERVICE_ROLE_KEY`
2. `VITE_SUPABASE_PUBLISHABLE_KEY` $\rightarrow$ `VITE_SUPABASE_ANON_KEY`

---

## 3. Directory Structure

```
well-bank/
│
├── src/
│   ├── app/            # Web application routes and pages
│   ├── components/     # Shared reusable UI elements
│   ├── features/       # Feature modules (Transfers, Cards, Wealth, FX)
│   ├── domain/         # Core banking rules, invariants, and policies
│   ├── application/    # Clean architecture use cases (Transfer, Deposit)
│   ├── services/       # Business services (Ledger, Audit, Notifications)
│   ├── repositories/   # Storage abstractions and database adapters
│   ├── integrations/   # External clearing networks (Fedwire, SWIFT)
│   ├── security/       # Authentication, RBAC, 2026 Supabase client
│   ├── schemas/        # Zod input validation schemas
│   ├── types/          # TypeScript domain contracts
│   ├── lib/            # Shared utilities and infrastructure
│   └── config/         # System configuration
│
├── supabase/
│   ├── schemas/        # Table definitions and triggers
│   ├── migrations/     # Versioned database migrations
│   └── functions/      # Edge functions
│
├── docs/               # Architecture, API specifications, and runbooks
└── server/             # Express server runtime, rate limiters, middlewares
```

---

## 4. Financial Domain Rules & Invariants

1. **Strict Positive Amount Constraint**: Transfers must be finite numbers $> 0.00$ with at most 2 decimal places.
2. **Self-Transfer Invariant**: A sender cannot transmit funds to their own source account.
3. **Double-Entry Bookkeeping**: Every transaction debit from a source account corresponds to a credit on the clearing account or destination account.
4. **Internal Book Settlement**: Intra-bank transfers between Well Bank customers settle instantaneously with automated counterparty credit.
5. **Cryptographic Audit Seal**: Every official transaction receipt includes a SHA-256 seal for tamper evidence.
