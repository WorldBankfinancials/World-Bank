# PHASE 19 — FULL WORLD BANK REPOSITORY

PHASE 19 — FULL WORLD BANK REPOSITORY\
\
## 19.1 Complete repository tree\
\
```text\
world-bank/\
│\
├── .github/\
│   ├── workflows/\
│   │   ├── ci.yml\
│   │   ├── test.yml\
│   │   ├── security.yml\
│   │   ├── database.yml\
│   │   ├── staging.yml\
│   │   └── production.yml\
│   │\
│   ├── dependabot.yml\
│   ├── CODEOWNERS\
│   ├── pull_request_template.md\
│   └── ISSUE_TEMPLATE/\
│       ├── bug_report.md\
│       ├── feature_request.md\
│       └── security_issue.md\
│\
├── docs/\
│   ├── architecture/\
│   │   ├── overview.md\
│   │   ├── application-architecture.md\
│   │   ├── database-architecture.md\
│   │   ├── security-architecture.md\
│   │   ├── ledger-architecture.md\
│   │   ├── event-architecture.md\
│   │   └── integration-architecture.md\
│   │\
│   ├── banking/\
│   │   ├── accounts.md\
│   │   ├── transactions.md\
│   │   ├── transfers.md\
│   │   ├── payments.md\
│   │   ├── cards.md\
│   │   ├── savings.md\
│   │   ├── loans.md\
│   │   ├── investments.md\
│   │   ├── FX.md\
│   │   └── reconciliation.md\
│   │\
│   ├── security/\
│   │   ├── threat-model.md\
│   │   ├── authentication.md\
│   │   ├── authorization.md\
│   │   ├── RLS.md\
│   │   ├── secrets.md\
│   │   └── incident-response.md\
│   │\
│   ├── operations/\
│   │   ├── runbooks.md\
│   │   ├── reconciliation.md\
│   │   ├── settlement.md\
│   │   ├── incidents.md\
│   │   └── disaster-recovery.md\
│   │\
│   ├── API/\
│   │   ├── authentication.md\
│   │   ├── accounts.md\
│   │   ├── transfers.md\
│   │   ├── payments.md\
│   │   ├── cards.md\
│   │   └── webhooks.md\
│   │\
│   └── compliance/\
│       ├── KYC.md\
│       ├── AML.md\
│       ├── fraud.md\
│       ├── audit.md\
│       └── data-retention.md\
│\
├── infra/\
│   ├── environments/\
│   │   ├── development/\
│   │   ├── staging/\
│   │   └── production/\
│   │\
│   ├── networking/\
│   ├── monitoring/\
│   ├── backups/\
│   ├── storage/\
│   ├── workers/\
│   ├── cron/\
│   └── README.md\
│\
├── public/\
│   ├── images/\
│   ├── icons/\
│   ├── logos/\
│   ├── favicon.ico\
│   └── manifest.webmanifest\
│\
├── scripts/\
│   ├── check-env.ts\
│   ├── validate-config.ts\
│   ├── validate-migrations.ts\
│   ├── generate-types.ts\
│   ├── seed-development.ts\
│   ├── seed-staging.ts\
│   ├── create-admin.ts\
│   ├── create-test-customer.ts\
│   ├── run-reconciliation.ts\
│   ├── run-integrity-check.ts\
│   ├── run-health-check.ts\
│   ├── run-smoke-tests.ts\
│   ├── backup-check.ts\
│   └── verify-production.ts\
│\
├── supabase/\
│   ├── config.toml\
│   │\
│   ├── migrations/\
│   │   ├── 000_extensions.sql\
│   │   ├── 001_identity.sql\
│   │   ├── 002_customers.sql\
│   │   ├── 003_staff.sql\
│   │   ├── 004_roles_permissions.sql\
│   │   ├── 005_products.sql\
│   │   ├── 010_accounts.sql\
│   │   ├── 011_account_holders.sql\
│   │   ├── 012_account_limits.sql\
│   │   ├── 013_account_holds.sql\
│   │   ├── 020_wallets.sql\
│   │   ├── 021_wallet_accounts.sql\
│   │   ├── 022_wallet_balances.sql\
│   │   ├── 030_ledger_accounts.sql\
│   │   ├── 031_journals.sql\
│   │   ├── 032_ledger_entries.sql\
│   │   ├── 033_accounting_periods.sql\
│   │   ├── 040_transactions.sql\
│   │   ├── 041_transaction_entries.sql\
│   │   ├── 042_transaction_status_history.sql\
│   │   ├── 043_transaction_reversals.sql\
│   │   ├── 044_transaction_fees.sql\
│   │   ├── 050_beneficiaries.sql\
│   │   ├── 060_transfers.sql\
│   │   ├── 061_transfer_approvals.sql\
│   │   ├── 062_transfer_events.sql\
│   │   ├── 070_payments.sql\
│   │   ├── 071_payment_methods.sql\
│   │   ├── 072_payment_providers.sql\
│   │   ├── 073_payment_events.sql\
│   │   ├── 074_payment_refunds.sql\
│   │   ├── 080_cards.sql\
│   │   ├── 081_card_authorizations.sql\
│   │   ├── 082_card_transactions.sql\
│   │   ├── 090_savings.sql\
│   │   ├── 091_fixed_deposits.sql\
│   │   ├── 100_loans.sql\
│   │   ├── 101_loan_applications.sql\
│   │   ├── 102_loan_schedules.sql\
│   │   ├── 103_loan_payments.sql\
│   │   ├── 110_investments.sql\
│   │   ├── 111_portfolios.sql\
│   │   ├── 112_holdings.sql\
│   │   ├── 113_orders.sql\
│   │   ├── 120_kyc.sql\
│   │   ├── 121_aml.sql\
│   │   ├── 122_fraud.sql\
│   │   ├── 123_risk.sql\
│   │   ├── 130_reconciliation.sql\
│   │   ├── 131_settlement.sql\
│   │   ├── 140_notifications.sql\
│   │   ├── 141_support.sql\
│   │   ├── 142_documents.sql\
│   │   ├── 143_audit.sql\
│   │   ├── 150_idempotency.sql\
│   │   ├── 151_outbox.sql\
│   │   ├── 152_jobs.sql\
│   │   ├── 160_currencies.sql\
│   │   ├── 161_fx.sql\
│   │   ├── 170_organizations.sql\
│   │   ├── 171_organization_members.sql\
│   │   ├── 172_organization_roles.sql\
│   │   ├── 173_approval_rules.sql\
│   │   ├── 174_bulk_payments.sql\
│   │   ├── 175_payroll.sql\
│   │   ├── 180_standing_orders.sql\
│   │   ├── 181_direct_debits.sql\
│   │   ├── 190_payment_links.sql\
│   │   ├── 191_qr_payments.sql\
│   │   ├── 192_merchants.sql\
│   │   ├── 193_invoices.sql\
│   │   ├── 200_open_banking.sql\
│   │   ├── 201_account_aggregation.sql\
│   │   ├── 210_financial_insights.sql\
│   │   ├── 211_rewards.sql\
│   │   ├── 212_referrals.sql\
│   │   ├── 220_operations.sql\
│   │   ├── 221_exceptions.sql\
│   │   ├── 222_holds_restrictions.sql\
│   │   ├── 223_incidents.sql\
│   │   ├── 230_security.sql\
│   │   ├── 231_sessions_devices.sql\
│   │   ├── 232_rate_limits.sql\
│   │   ├── 240_monitoring.sql\
│   │   └── 241_slos.sql\
│   │\
│   ├── functions/\
│   │   ├── create-account/\
│   │   ├── create-transfer/\
│   │   ├── execute-transfer/\
│   │   ├── post-ledger-entry/\
│   │   ├── reverse-transaction/\
│   │   ├── process-payment/\
│   │   ├── process-withdrawal/\
│   │   ├── process-deposit/\
│   │   ├── execute-fx/\
│   │   ├── process-webhook/\
│   │   ├── process-outbox/\
│   │   ├── process-job/\
│   │   └── financial-integrity/\
│   │\
│   ├── seed.sql\
│   └── tests/\
│\
├── tests/\
│   ├── fixtures/\
│   ├── helpers/\
│   ├── unit/\
│   ├── integration/\
│   ├── database/\
│   ├── RLS/\
│   ├── security/\
│   ├── ledger/\
│   ├── financial/\
│   ├── concurrency/\
│   ├── idempotency/\
│   ├── transactions/\
│   ├── payments/\
│   ├── transfers/\
│   ├── cards/\
│   ├── loans/\
│   ├── investments/\
│   ├── FX/\
│   ├── business-banking/\
│   ├── open-banking/\
│   ├── reconciliation/\
│   ├── settlement/\
│   ├── fraud/\
│   ├── AML/\
│   ├── KYC/\
│   ├── notifications/\
│   ├── support/\
│   ├── API/\
│   ├── contract/\
│   ├── E2E/\
│   ├── performance/\
│   └── disaster-recovery/\
│\
├── src/\
│   ├── app/\
│   ├── components/\
│   ├── features/\
│   ├── domain/\
│   ├── application/\
│   ├── services/\
│   ├── repositories/\
│   ├── integrations/\
│   ├── server/\
│   ├── security/\
│   ├── schemas/\
│   ├── types/\
│   ├── hooks/\
│   ├── lib/\
│   ├── config/\
│   ├── constants/\
│   ├── utils/\
│   ├── i18n/\
│   ├── observability/\
│   └── styles/\
│\
├── .env.example\
├── .gitignore\
├── CODE_OF_CONDUCT.md\
├── CONTRIBUTING.md\
├── LICENSE\
├── README.md\
├── SECURITY.md\
├── next.config.ts\
├── middleware.ts\
├── package.json\
├── tsconfig.json\
├── eslint.config.mjs\
├── prettier.config.mjs\
├── vitest.config.ts\
└── playwright.config.ts\
```\
\
---\
\
# 19.2 `src/app` — COMPLETE ROUTING TREE\
\
```text\
src/app/\
│\
├── layout.tsx\
├── page.tsx\
├── loading.tsx\
├── error.tsx\
├── not-found.tsx\
├── globals.css\
│\
├── (public)/\
│   ├── page.tsx\
│   ├── about/\
│   ├── accounts/\
│   ├── savings/\
│   ├── loans/\
│   ├── cards/\
│   ├── investments/\
│   ├── business/\
│   ├── pricing/\
│   ├── security/\
│   ├── help/\
│   ├── contact/\
│   ├── branches/\
│   ├── accessibility/\
│   ├── privacy/\
│   ├── terms/\
│   └── disclosures/\
│\
├── (auth)/\
│   ├── login/\
│   ├── register/\
│   ├── verify-email/\
│   ├── forgot-password/\
│   ├── reset-password/\
│   ├── change-password/\
│   ├── unlock-account/\
│   ├── device-verification/\
│   ├── session-expired/\
│   ├── logout/\
│   └── mfa/\
│\
├── onboarding/\
│   ├── page.tsx\
│   ├── personal-information/\
│   ├── contact-information/\
│   ├── address/\
│   ├── identity/\
│   ├── employment/\
│   ├── tax-information/\
│   ├── source-of-funds/\
│   ├── account-selection/\
│   ├── disclosures/\
│   ├── review/\
│   ├── consent/\
│   ├── pending/\
│   └── complete/\
│\
├── dashboard/\
│   ├── layout.tsx\
│   ├── page.tsx\
│   ├── accounts/\
│   ├── wallet/\
│   ├── transactions/\
│   ├── transfers/\
│   ├── payments/\
│   ├── beneficiaries/\
│   ├── cards/\
│   ├── savings/\
│   ├── deposits/\
│   ├── withdrawals/\
│   ├── loans/\
│   ├── investments/\
│   ├── statements/\
│   ├── documents/\
│   ├── notifications/\
│   ├── rewards/\
│   ├── referrals/\
│   ├── profile/\
│   ├── security/\
│   ├── devices/\
│   ├── support/\
│   ├── settings/\
│   └── business/\
│\
├── admin/\
│   ├── layout.tsx\
│   ├── dashboard/\
│   ├── customers/\
│   ├── accounts/\
│   ├── wallets/\
│   ├── ledger/\
│   ├── transactions/\
│   ├── transfers/\
│   ├── payments/\
│   ├── beneficiaries/\
│   ├── cards/\
│   ├── deposits/\
│   ├── withdrawals/\
│   ├── savings/\
│   ├── loans/\
│   ├── investments/\
│   ├── currency/\
│   ├── KYC/\
│   ├── AML/\
│   ├── fraud/\
│   ├── disputes/\
│   ├── chargebacks/\
│   ├── complaints/\
│   ├── reconciliation/\
│   ├── settlement/\
│   ├── approvals/\
│   ├── staff/\
│   ├── roles/\
│   ├── permissions/\
│   ├── notifications/\
│   ├── support/\
│   ├── reports/\
│   ├── audit/\
│   ├── security/\
│   ├── compliance/\
│   ├── operations/\
│   ├── monitoring/\
│   ├── integrations/\
│   ├── jobs/\
│   └── system/\
│\
└── api/\
    ├── auth/\
    ├── customers/\
    ├── accounts/\
    ├── wallets/\
    ├── transactions/\
    ├── transfers/\
    ├── payments/\
    ├── beneficiaries/\
    ├── cards/\
    ├── deposits/\
    ├── withdrawals/\
    ├── savings/\
    ├── loans/\
    ├── investments/\
    ├── FX/\
    ├── business/\
    ├── bulk-payments/\
    ├── payroll/\
    ├── invoices/\
    ├── standing-orders/\
    ├── direct-debits/\
    ├── payment-links/\
    ├── qr/\
    ├── merchants/\
    ├── open-banking/\
    ├── aggregation/\
    ├── KYC/\
    ├── notifications/\
    ├── reports/\
    ├── statements/\
    ├── documents/\
    ├── support/\
    ├── webhooks/\
    └── health/\
```\
\
---\
\
# 19.3 SHARED UI COMPONENTS\
\
```text\
src/components/\
├── ui/\
│   ├── button.tsx\
│   ├── input.tsx\
│   ├── select.tsx\
│   ├── checkbox.tsx\
│   ├── radio.tsx\
│   ├── switch.tsx\
│   ├── dialog.tsx\
│   ├── drawer.tsx\
│   ├── dropdown.tsx\
│   ├── tabs.tsx\
│   ├── tooltip.tsx\
│   ├── toast.tsx\
│   ├── alert.tsx\
│   ├── badge.tsx\
│   ├── card.tsx\
│   ├── table.tsx\
│   ├── pagination.tsx\
│   ├── skeleton.tsx\
│   └── spinner.tsx\
│\
├── layout/\
│   ├── app-shell.tsx\
│   ├── sidebar.tsx\
│   ├── topbar.tsx\
│   ├── mobile-nav.tsx\
│   ├── breadcrumbs.tsx\
│   └── footer.tsx\
│\
├── banking/\
│   ├── money-display.tsx\
│   ├── account-card.tsx\
│   ├── balance-card.tsx\
│   ├── transaction-row.tsx\
│   ├── transaction-status.tsx\
│   ├── transaction-timeline.tsx\
│   ├── transfer-form.tsx\
│   ├── payment-form.tsx\
│   ├── currency-selector.tsx\
│   ├── account-selector.tsx\
│   ├── beneficiary-selector.tsx\
│   └── verification-dialog.tsx\
│\
├── security/\
│   ├── MFA-form.tsx\
│   ├── transaction-verification.tsx\
│   ├── device-list.tsx\
│   ├── security-alert.tsx\
│   └── session-list.tsx\
│\
├── feedback/\
│   ├── empty-state.tsx\
│   ├── error-state.tsx\
│   ├── success-state.tsx\
│   └── confirmation.tsx\
│\
└── charts/\
    ├── line-chart.tsx\
    ├── bar-chart.tsx\
    ├── area-chart.tsx\
    └── spending-chart.tsx\
```\
\
---\
\
# 19.4 CORE CONFIGURATION\
\
```text\
src/config/\
├── env.ts\
├── app.ts\
├── auth.ts\
├── database.ts\
├── security.ts\
├── accounts.ts\
├── transactions.ts\
├── transfers.ts\
├── payments.ts\
├── cards.ts\
├── loans.ts\
├── investments.ts\
├── currency.ts\
├── notifications.ts\
├── storage.ts\
├── jobs.ts\
├── observability.ts\
└── index.ts\
```\
\
Central environment validation:\
\
```ts\
// src/config/env.ts\
\
import { z } from \"zod\";\
\
const envSchema = z.object({\
  NODE_ENV: z.enum([\
    \"development\",\
    \"test\",\
    \"staging\",\
    \"production\",\
  ]),\
\
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),\
\
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),\
\
  SUPABASE_SERVICE_ROLE_KEY: z\
    .string()\
    .min(1),\
\
  APP_URL: z.string().url(),\
\
  LOG_LEVEL: z\
    .enum([\"debug\", \"info\", \"warn\", \"error\"])\
    .default(\"info\"),\
});\
\
export const env = envSchema.parse({\
  NODE_ENV: process.env.NODE_ENV,\
\
  NEXT_PUBLIC_SUPABASE_URL:\
    process.env.NEXT_PUBLIC_SUPABASE_URL,\
\
  NEXT_PUBLIC_SUPABASE_ANON_KEY:\
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,\
\
  SUPABASE_SERVICE_ROLE_KEY:\
    process.env.SUPABASE_SERVICE_ROLE_KEY,\
\
  APP_URL: process.env.APP_URL,\
\
  LOG_LEVEL: process.env.LOG_LEVEL,\
});\
```\
\
The service-role key must remain server-only.\
\
---\
\
# 19.5 `.env.example`\
\
```env\
NODE_ENV=development\
\
NEXT_PUBLIC_SUPABASE_URL=\
NEXT_PUBLIC_SUPABASE_ANON_KEY=\
\
SUPABASE_SERVICE_ROLE_KEY=\
\
APP_URL=http://localhost:3000\
\
LOG_LEVEL=debug\
\
# Email\
EMAIL_PROVIDER=\
EMAIL_API_KEY=\
\
# SMS\
SMS_PROVIDER=\
SMS_API_KEY=\
\
# Push notifications\
PUSH_PROVIDER=\
PUSH_API_KEY=\
\
# Payment provider\
PAYMENT_PROVIDER=\
PAYMENT_PROVIDER_API_KEY=\
PAYMENT_PROVIDER_SECRET=\
\
# Transfer provider\
TRANSFER_PROVIDER=\
TRANSFER_PROVIDER_API_KEY=\
TRANSFER_PROVIDER_SECRET=\
\
# Card provider\
CARD_PROVIDER=\
CARD_PROVIDER_API_KEY=\
CARD_PROVIDER_SECRET=\
\
# KYC\
KYC_PROVIDER=\
KYC_PROVIDER_API_KEY=\
\
# AML\
AML_PROVIDER=\
AML_PROVIDER_API_KEY=\
\
# Open Banking\
OPEN_BANKING_PROVIDER=\
OPEN_BANKING_CLIENT_ID=\
OPEN_BANKING_CLIENT_SECRET=\
\
# Storage\
STORAGE_PROVIDER=\
STORAGE_BUCKET=\
\
# Observability\
OBSERVABILITY_ENDPOINT=\
OBSERVABILITY_API_KEY=\
```\
\
Never commit the actual `.env` file.\
\
---\
\
# 19.6 LIBRARY LAYER\
\
```text\
src/lib/\
├── supabase/\
│   ├── browser.ts\
│   ├── server.ts\
│   ├── admin.ts\
│   └── types.ts\
│\
├── database/\
│   ├── transaction.ts\
│   ├── locks.ts\
│   └── pagination.ts\
│\
├── http/\
│   ├── client.ts\
│   ├── errors.ts\
│   ├── responses.ts\
│   └── request-id.ts\
│\
├── crypto/\
│   ├── encryption.ts\
│   ├── hashing.ts\
│   └── signatures.ts\
│\
├── queue/\
│   ├── queue.ts\
│   ├── worker.ts\
│   └── retry.ts\
│\
├── cache/\
│   ├── cache.ts\
│   └── keys.ts\
│\
├── storage/\
│   ├── storage.ts\
│   └── signed-url.ts\
│\
└── validation/\
    ├── validate.ts\
    └── errors.ts\
```\
\
---\
\
# 19.7 TYPES\
\
```text\
src/types/\
├── auth.ts\
├── customer.ts\
├── staff.ts\
├── account.ts\
├── wallet.ts\
├── money.ts\
├── transaction.ts\
├── ledger.ts\
├── transfer.ts\
├── payment.ts\
├── beneficiary.ts\
├── card.ts\
├── savings.ts\
├── fixed-deposit.ts\
├── loan.ts\
├── investment.ts\
├── currency.ts\
├── FX.ts\
├── KYC.ts\
├── AML.ts\
├── fraud.ts\
├── risk.ts\
├── organization.ts\
├── payroll.ts\
├── invoice.ts\
├── notification.ts\
├── support.ts\
├── audit.ts\
├── reconciliation.ts\
├── settlement.ts\
├── operations.ts\
├── monitoring.ts\
├── API.ts\
└── index.ts\
```\
\
---\
\
# 19.8 SCHEMAS\
\
All external input should be validated.\
\
```text\
src/schemas/\
├── auth/\
├── customers/\
├── accounts/\
├── wallets/\
├── transactions/\
├── transfers/\
├── payments/\
├── beneficiaries/\
├── cards/\
├── savings/\
├── loans/\
├── investments/\
├── FX/\
├── business/\
├── payroll/\
├── invoices/\
├── open-banking/\
├── KYC/\
├── support/\
├── reports/\
├── admin/\
└── common/\
```\
\
Example:\
\
```ts\
import { z } from \"zod\";\
\
export const createTransferSchema = z.object({\
  sourceAccountId: z.string().uuid(),\
  beneficiaryId: z.string().uuid(),\
  amount: z.string().regex(/^\\d+(\\.\\d{1,2})?$/),\
  currency: z.string().length(3),\
  description: z.string().max(140).optional(),\
});\
```\
\
The amount is intentionally represented as a decimal string at the API boundary rather than a JavaScript floating-point number.\
\
---\
\
# 19.9 AUTHENTICATION\
\
```text\
src/security/authentication/\
├── session.ts\
├── session-policy.ts\
├── password-policy.ts\
├── MFA.ts\
├── recovery.ts\
├── login-protection.ts\
└── index.ts\
```\
\
Session flow:\
\
```text\
Login\
 ↓\
Supabase Auth\
 ↓\
Session\
 ↓\
Customer profile\
 ↓\
Security checks\
 ↓\
Device checks\
 ↓\
MFA if required\
 ↓\
Dashboard\
```\
\
---\
\
# 19.10 AUTHORIZATION\
\
```text\
src/security/authorization/\
├── roles.ts\
├── permissions.ts\
├── policies.ts\
├── permission-check.ts\
├── resource-access.ts\
├── organization-access.ts\
├── staff-access.ts\
└── index.ts\
```\
\
Example:\
\
```ts\
await requirePermission(\
  session,\
  \"transfers.create\"\
);\
```\
\
For business:\
\
```ts\
await requireOrganizationPermission(\
  session,\
  organizationId,\
  \"business.transfers.create\"\
);\
```\
\
---\
\
# 19.11 IDEMPOTENCY SERVICE\
\
```text\
src/services/idempotency/\
├── idempotency-service.ts\
├── idempotency-repository.ts\
├── idempotency-hash.ts\
├── idempotency-errors.ts\
└── index.ts\
```\
\
Conceptually:\
\
```text\
Request\
 ↓\
Idempotency key\
 ↓\
Existing?\
 ├── YES → return stored result\
 └── NO\
      ↓\
 reserve key\
      ↓\
 execute operation\
      ↓\
 store result\
      ↓\
 return result\
```\
\
Same key with a different request payload should be rejected.\
\
---\
\
# 19.12 TRANSACTION SERVICE\
\
```text\
src/services/transaction/\
├── transaction-service.ts\
├── transaction-state-machine.ts\
├── transaction-validator.ts\
├── transaction-processor.ts\
├── transaction-reversal-service.ts\
├── transaction-fee-service.ts\
├── transaction-query-service.ts\
└── index.ts\
```\
\
---\
\
# 19.13 LEDGER SERVICE\
\
```text\
src/services/ledger/\
├── ledger-service.ts\
├── journal-service.ts\
├── posting-service.ts\
├── reversal-service.ts\
├── balance-service.ts\
├── accounting-period-service.ts\
├── ledger-integrity-service.ts\
└── index.ts\
```\
\
Critical rule:\
\
```text\
No completed financial mutation\
without appropriate ledger treatment.\
```\
\
---\
\
# 19.14 TRANSFER SERVICE\
\
```text\
src/services/transfers/\
├── transfer-service.ts\
├── transfer-validator.ts\
├── transfer-limit-service.ts\
├── transfer-risk-service.ts\
├── transfer-provider-service.ts\
├── transfer-retry-service.ts\
├── transfer-reversal-service.ts\
├── transfer-status-service.ts\
└── index.ts\
```\
\
---\
\
# 19.15 WALLET SERVICE\
\
```text\
src/services/wallet/\
├── wallet-service.ts\
├── wallet-balance-service.ts\
├── wallet-hold-service.ts\
├── wallet-topup-service.ts\
├── wallet-withdrawal-service.ts\
├── wallet-transfer-service.ts\
├── wallet-currency-service.ts\
└── index.ts\
```\
\
---\
\
# 19.16 PAYMENT SERVICE\
\
```text\
src/services/payments/\
├── payment-service.ts\
├── payment-authorizer.ts\
├── payment-capture-service.ts\
├── payment-refund-service.ts\
├── payment-reversal-service.ts\
├── payment-provider-service.ts\
├── payment-risk-service.ts\
└── index.ts\
```\
\
---\
\
# 19.17 CARD SERVICE\
\
```text\
src/services/cards/\
├── card-service.ts\
├── card-authorization-service.ts\
├── card-hold-service.ts\
├── card-settlement-service.ts\
├── card-freeze-service.ts\
├── card-replacement-service.ts\
├── card-limit-service.ts\
├── card-risk-service.ts\
└── index.ts\
```\
\
---\
\
# 19.18 LOAN SERVICE\
\
```text\
src/services/loans/\
├── loan-application-service.ts\
├── loan-underwriting-service.ts\
├── loan-decision-service.ts\
├── loan-offer-service.ts\
├── loan-disbursement-service.ts\
├── loan-schedule-service.ts\
├── loan-payment-service.ts\
├── loan-interest-service.ts\
├── loan-collection-service.ts\
├── loan-restructure-service.ts\
└── index.ts\
```\
\
---\
\
# 19.19 INVESTMENT SERVICE\
\
```text\
src/services/investments/\
├── investment-service.ts\
├── portfolio-service.ts\
├── order-service.ts\
├── execution-service.ts\
├── settlement-service.ts\
├── holdings-service.ts\
├── cost-basis-service.ts\
└── index.ts\
```\
\
---\
\
# 19.20 FX SERVICE\
\
```text\
src/services/FX/\
├── quote-service.ts\
├── FX-order-service.ts\
├── FX-execution-service.ts\
├── FX-rate-service.ts\
├── FX-fee-service.ts\
├── FX-spread-service.ts\
└── index.ts\
```\
\
---\
\
# 19.21 RECONCILIATION\
\
```text\
src/services/reconciliation/\
├── reconciliation-service.ts\
├── transaction-matcher.ts\
├── settlement-matcher.ts\
├── mismatch-detector.ts\
├── exception-service.ts\
├── adjustment-service.ts\
└── index.ts\
```\
\
---\
\
# 19.22 OUTBOX\
\
```text\
src/server/outbox/\
├── outbox-service.ts\
├── outbox-worker.ts\
├── outbox-dispatcher.ts\
├── outbox-retry.ts\
└── outbox-types.ts\
```\
\
Flow:\
\
```text\
Financial transaction\
       │\
       ├── Database mutation\
       │\
       └── Outbox event\
                │\
                ▼\
             Worker\
                │\
        ┌───────┼────────┐\
        ▼       ▼        ▼\
    Email      Push     Webhook\
```\
\
---\
\
# 19.23 JOB WORKERS\
\
```text\
src/server/workers/\
├── transaction-worker.ts\
├── transfer-worker.ts\
├── payment-worker.ts\
├── notification-worker.ts\
├── reconciliation-worker.ts\
├── settlement-worker.ts\
├── KYC-worker.ts\
├── AML-worker.ts\
├── fraud-worker.ts\
├── loan-worker.ts\
├── investment-worker.ts\
├── FX-worker.ts\
└── maintenance-worker.ts\
```\
\
---\
\
# 19.24 SCHEDULED JOBS\
\
```text\
src/server/schedulers/\
├── daily-interest.ts\
├── loan-schedule-runner.ts\
├── standing-order-runner.ts\
├── direct-debit-runner.ts\
├── fixed-deposit-maturity.ts\
├── reconciliation-runner.ts\
├── settlement-runner.ts\
├── notification-retry.ts\
├── cleanup-runner.ts\
├── security-review-runner.ts\
└── financial-integrity-runner.ts\
```\
\
---\
\
# 19.25 WEBHOOK PROCESSING\
\
```text\
src/server/webhooks/\
├── webhook-router.ts\
├── webhook-verifier.ts\
├── webhook-deduplicator.ts\
├── webhook-processor.ts\
├── webhook-retry.ts\
└── providers/\
    ├── payments/\
    ├── transfers/\
    ├── cards/\
    ├── investments/\
    ├── FX/\
    └── settlement/\
```\
\
---\
\
# 19.26 AUDIT SERVICE\
\
```text\
src/services/audit/\
├── audit-service.ts\
├── audit-event-builder.ts\
├── audit-redaction.ts\
├── audit-query-service.ts\
├── audit-export-service.ts\
└── index.ts\
```\
\
An audit event can contain:\
\
```text\
actor_id\
actor_type\
action\
resource_type\
resource_id\
request_id\
timestamp\
ip_hash/reference where policy permits\
metadata\
reason\
```\
\
Avoid storing unnecessary sensitive data in audit metadata.\
\
---\
\
# 19.27 FINANCIAL INTEGRITY SERVICE\
\
```text\
src/services/financial-integrity/\
├── financial-integrity-service.ts\
├── ledger-check.ts\
├── balance-check.ts\
├── transaction-check.ts\
├── reconciliation-check.ts\
├── settlement-check.ts\
├── orphan-entry-check.ts\
├── duplicate-posting-check.ts\
└── report-generator.ts\
```\
\
This becomes one of the most important operational services in the entire platform.\
\
---\
\
# 19.28 OBSERVABILITY\
\
```text\
src/observability/\
├── logging/\
├── metrics/\
├── tracing/\
├── health/\
├── alerts/\
├── monitoring/\
├── dashboards/\
└── index.ts\
```\
\
Every request gets a request ID.\
\
Example:\
\
```text\
WB-REQ-2026-0000001837\
```\
\
That ID can connect:\
\
```text\
HTTP request\
↓\
application log\
↓\
database operation\
↓\
transaction\
↓\
ledger\
↓\
provider request\
↓\
webhook\
↓\
audit\
↓\
notification\
```\
\
---\
\
# 19.29 FINAL FEATURE DIRECTORY\
\
```text\
src/features/\
├── auth/\
├── onboarding/\
├── customers/\
├── staff/\
├── accounts/\
├── wallets/\
├── transactions/\
├── ledger/\
├── transfers/\
├── payments/\
├── beneficiaries/\
├── cards/\
├── deposits/\
├── withdrawals/\
├── cash/\
├── savings/\
├── fixed-deposits/\
├── loans/\
├── collections/\
├── investments/\
├── currency/\
├── business-banking/\
├── bulk-payments/\
├── payroll/\
├── invoices/\
├── standing-orders/\
├── direct-debits/\
├── payment-links/\
├── qr-payments/\
├── merchant-services/\
├── open-banking/\
├── account-aggregation/\
├── KYC/\
├── AML/\
├── fraud/\
├── risk/\
├── disputes/\
├── chargebacks/\
├── complaints/\
├── case-management/\
├── support/\
├── live-chat/\
├── chatbot/\
├── callbacks/\
├── knowledge-base/\
├── service-requests/\
├── appointments/\
├── branches/\
├── ATMs/\
├── notifications/\
├── statements/\
├── documents/\
├── tax/\
├── reporting/\
├── reconciliation/\
├── settlement/\
├── audit/\
├── security/\
├── localization/\
├── rewards/\
├── referrals/\
├── financial-insights/\
├── operations/\
├── exceptions/\
├── incidents/\
├── alerts/\
├── provider-health/\
├── financial-monitoring/\
└── administration/\
```\
\
Every feature follows:\
\
```text\
feature/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── workflows/\
├── schemas/\
├── hooks/\
├── types/\
├── constants/\
└── index.ts\
```\
\
---\
\
# 19.30 PACKAGE SCRIPTS\
\
The repository should expose clear commands:\
\
```json\
{\
  \"scripts\": {\
    \"dev\": \"next dev\",\
    \"build\": \"next build\",\
    \"start\": \"next start\",\
\
    \"lint\": \"eslint .\",\
    \"format\": \"prettier --write .\",\
    \"format:check\": \"prettier --check .\",\
    \"typecheck\": \"tsc --noEmit\",\
\
    \"test\": \"vitest run\",\
    \"test:watch\": \"vitest\",\
    \"test:unit\": \"vitest run tests/unit\",\
    \"test:integration\": \"vitest run tests/integration\",\
    \"test:security\": \"vitest run tests/security\",\
    \"test:ledger\": \"vitest run tests/ledger\",\
    \"test:financial\": \"vitest run tests/financial\",\
    \"test:concurrency\": \"vitest run tests/concurrency\",\
    \"test:idempotency\": \"vitest run tests/idempotency\",\
    \"test:rls\": \"vitest run tests/RLS\",\
    \"test:e2e\": \"playwright test\",\
\
    \"db:types\": \"tsx scripts/generate-types.ts\",\
    \"db:validate\": \"tsx scripts/validate-migrations.ts\",\
    \"db:seed\": \"tsx scripts/seed-development.ts\",\
\
    \"health\": \"tsx scripts/run-health-check.ts\",\
    \"integrity\": \"tsx scripts/run-integrity-check.ts\",\
    \"reconciliation\": \"tsx scripts/run-reconciliation.ts\",\
\
    \"check\": \"npm run typecheck \u0026\u0026 npm run lint \u0026\u0026 npm run test\",\
    \"ci\": \"npm run check \u0026\u0026 npm run build\"\
  }\
}\
```\
\
The exact package versions should be pinned deliberately rather than blindly copying a future version number.\
\
---\
\
# 19.31 TYPESCRIPT PATHS\
\
Use aliases:\
\
```json\
{\
  \"compilerOptions\": {\
    \"baseUrl\": \".\",\
    \"paths\": {\
      \"@/*\": [\"./src/*\"],\
      \"@/app/*\": [\"./src/app/*\"],\
      \"@/components/*\": [\"./src/components/*\"],\
      \"@/features/*\": [\"./src/features/*\"],\
      \"@/domain/*\": [\"./src/domain/*\"],\
      \"@/application/*\": [\"./src/application/*\"],\
      \"@/services/*\": [\"./src/services/*\"],\
      \"@/repositories/*\": [\"./src/repositories/*\"],\
      \"@/integrations/*\": [\"./src/integrations/*\"],\
      \"@/server/*\": [\"./src/server/*\"],\
      \"@/security/*\": [\"./src/security/*\"],\
      \"@/schemas/*\": [\"./src/schemas/*\"],\
      \"@/types/*\": [\"./src/types/*\"],\
      \"@/lib/*\": [\"./src/lib/*\"],\
      \"@/config/*\": [\"./src/config/*\"],\
      \"@/constants/*\": [\"./src/constants/*\"],\
      \"@/utils/*\": [\"./src/utils/*\"]\
    }\
  }\
}\
```\
\
---\
\
# 19.32 ARCHITECTURAL DEPENDENCY RULE\
\
A very important rule:\
\
```text\
UI\
 ↓\
Features\
 ↓\
Application\
 ↓\
Domain\
```\
\
Infrastructure:\
\
```text\
Application\
 ↓\
Services\
 ↓\
Repositories / Integrations\
```\
\
The domain should not depend on:\
\
```text\
React\
Next.js\
Supabase\
HTTP\
browser APIs\
provider SDKs\
```\
\
This makes the core banking logic testable independently.\
\
---\
\
# 19.33 WHAT NOT TO DO\
\
Do not create:\
\
```text\
src/\
└── everything.ts\
```\
\
Do not create:\
\
```text\
src/services/bank.ts\
```\
\
containing 20,000 lines.\
\
Do not place:\
\
```text\
ledger logic\
payment provider code\
UI code\
database queries\
```\
\
inside one component.\
\
Avoid:\
\
```text\
dashboard/page.tsx\
```\
\
becoming the entire banking application.\
\
Instead:\
\
```text\
page\
 ↓\
feature component\
 ↓\
action/use case\
 ↓\
service\
 ↓\
repository\
 ↓\
database\
```\
\
---\
\
# 19.34 FINAL REQUEST FLOW\
\
For example, a customer sends ₦50,000.\
\
```text\
/dashboard/transfers/new\
             │\
             ▼\
CreateTransferForm\
             │\
             ▼\
createTransferAction()\
             │\
             ▼\
createTransferUseCase()\
             │\
             ├── authentication\
             ├── authorization\
             ├── schema validation\
             ├── idempotency\
             ├── beneficiary validation\
             ├── account ownership\
             ├── limits\
             ├── fraud/risk\
             │\
             ▼\
TransferService\
             │\
             ▼\
Database Transaction\
             │\
       ┌─────┼─────┐\
       ▼     ▼     ▼\
    Hold   Transfer Ledger\
             │\
             ▼\
          Outbox\
             │\
             ▼\
          Worker\
             │\
             ▼\
        Provider\
             │\
             ▼\
          Webhook\
             │\
             ▼\
       Reconciliation\
             │\
             ▼\
        Notification\
```\
\
That is how the frontend stays clean while the actual banking operation remains controlled.\
\
---\
\
# 19.35 FINAL CUSTOMER DATA FLOW\
\
```text\
Customer\
   │\
   ▼\
Supabase Auth\
   │\
   ▼\
profiles\
   │\
   ▼\
customers\
   │\
   ├───────────────┐\
   ▼               ▼\
KYC             Preferences\
   │               │\
   ▼               ▼\
Risk            Language\
   │\
   ▼\
Accounts\
   │\
   ▼\
Wallets\
   │\
   ▼\
Transactions\
   │\
   ▼\
Ledger\
```\
\
---\
\
# 19.36 FINAL MONEY MOVEMENT DATA FLOW\
\
```text\
Customer request\
       ↓\
transactions\
       ↓\
transaction_entries\
       ↓\
journal\
       ↓\
ledger_entries\
       ↓\
account balance\
       ↓\
provider\
       ↓\
provider event\
       ↓\
settlement\
       ↓\
reconciliation\
```\
\
The transaction record describes the **business event**.\
\
The ledger describes the **accounting effect**.\
\
The provider records describe the **external execution**.\
\
Reconciliation connects the three.\
\
---\
\
# 19.37 FINAL BANKING CONTROL MODEL\
\
The repository now has five major control layers:\
\
```text\
                 WORLD BANK\
                     │\
       ┌─────────────┼─────────────┐\
       ▼             ▼             ▼\
   SECURITY        FINANCE       OPERATIONS\
       │             │             │\
       ▼             ▼             ▼\
    Identity       Ledger       Queues\
    RBAC           Balances     Exceptions\
    RLS            Posting      Incidents\
    MFA            Settlement   Providers\
       │             │             │\
       └─────────────┼─────────────┘\
                     ▼\
                  AUDIT\
                     │\
                     ▼\
               OBSERVABILITY\
```\
\
---\
\
# 19.38 THE REPOSITORY IS NOW ORGANIZED INTO FOUR MAJOR WORLDS\
\
### Customer banking\
\
```text\
src/app/dashboard\
src/features\
src/components\
```\
\
### Business banking\
\
```text\
src/app/dashboard/business\
src/features/business-banking\
src/features/bulk-payments\
src/features/payroll\
src/features/invoices\
```\
\
### Bank operations\
\
```text\
src/app/admin\
src/features/operations\
src/features/reconciliation\
src/features/settlement\
src/features/compliance\
```\
\
### Banking infrastructure\
\
```text\
src/domain\
src/application\
src/services\
src/repositories\
src/integrations\
src/server\
src/security\
supabase\
infra\
```\
\
---\
\
# 19.39 FINAL REPOSITORY RULE\
\
The most important architectural rule going forward is:\
\
\u003e **No feature gets to bypass the financial control plane.**\
\
For example, the UI must not do:\
\
```text\
UPDATE account SET balance = ...\
```\
\
Instead:\
\
```text\
UI\
 ↓\
authorized operation\
 ↓\
financial service\
 ↓\
atomic database transaction\
 ↓\
ledger\
 ↓\
balance/state\
 ↓\
audit\
 ↓\
outbox\
```\
\
Likewise, an admin should never be able to simply modify:\
\
```text\
transaction.amount\
```\
\
to correct a mistake.\
\
The correction must go through the defined reversal/adjustment workflow.\
\
---\
\
# 19.40 WHAT WE HAVE NOW\
\
The World Bank repository now has the complete architecture for:\
\
```text\
✓ Customer banking\
✓ Business banking\
✓ Accounts\
✓ Wallets\
✓ Transactions\
✓ Double-entry ledger\
✓ Transfers\
✓ Payments\
✓ Beneficiaries\
✓ Cards\
✓ Deposits\
✓ Withdrawals\
✓ Savings\
✓ Fixed deposits\
✓ Loans\
✓ Investments\
✓ Multi-currency\
✓ FX\
✓ KYC\
✓ AML\
✓ Fraud\
✓ Risk\
✓ Disputes\
✓ Chargebacks\
✓ Complaints\
✓ Support\
✓ Live chat\
✓ Chatbot\
✓ Notifications\
✓ Statements\
✓ Documents\
✓ Reporting\
✓ Open Banking\
✓ Account aggregation\
✓ Direct debits\
✓ Standing orders\
✓ Payroll\
✓ Bulk payments\
✓ Invoices\
✓ Payment links\
✓ QR payments\
✓ Merchant payments\
✓ Rewards\
✓ Referrals\
✓ Financial insights\
✓ Operations center\
✓ Reconciliation\
✓ Settlement\
✓ Audit\
✓ Security\
✓ Monitoring\
✓ Jobs/workers\
✓ Webhooks\
✓ Idempotency\
✓ Outbox\
✓ RLS\
✓ RBAC\
✓ CI/CD\
✓ Backups\
✓ Disaster recovery\
✓ Full testing\
```\
\
**The next implementation step is the actual source code foundation:** create the repository files, install the dependency set, configure Next.js/TypeScript/Supabase, create the initial migrations and RLS framework, implement authentication/session handling, then build the shared application shell and first working `/dashboard`. From there we can implement each banking domain against this structure rather than generating disconnected demo code.",{},{"_428":14023,"_435":14172,"_54":14173,"_56":14173,"_439":14174,"_441":442,"_444":445,"_446":14175,"_448":449},"0159e7df-4b64-48ba-8bce-dd7a2abdb677",[14013],{"_923":937,"_446":14178},1790048674.763462,{"_918":919,"_920":14177},{"_933":34,"_477":14176,"_461":109,"_467":14036,"_469":470,"_471":14037,"_473":14037,"_474":109,"_66":67,"_476":14170,"_479":10,"_475":14},"bf78d2d4-647f-4873-b95a-34c15576d593",[936],{},{"_428":14170,"_435":14182,"_54":14183,"_56":14184,"_439":14185,"_441":442,"_444":445,"_446":14186,"_448":449},"6ebec6c0-d260-482f-b8b7-e353f4f923c0",[14023],{"_923":952,"_446":14189},1790052300.9431129,1790048750.40378,{"_918":919,"_920":14187},{"_948":14,"_947":14,"_467":14036,"_949":-5,"_471":14037,"_473":14037,"_477":14176,"_479":10,"_475":14},[14188],"Very good go on, the full repository and structure and everything ",{},{"_428":14180,"_435":14193,"_54":14194,"_56":14195,"_439":14196,"_441":442,"_443":34,"_444":445,"_446":14197,"_448":449,"_450":451},"bc343417-adbd-46fc-afa7-586602bfd70b",[14170],{"_923":924,"_446":14866},1790047014.45398,1790047125.704786,{"_918":919,"_920":14864},{"_452":14198,"_454":34,"_455":14199,"_457":14200,"_459":14201,"_461":109,"_462":14202,"_464":14203,"_466":34,"_467":14204,"_469":470,"_471":14205,"_473":14205,"_474":109,"_66":67,"_475":34,"_476":14206,"_477":14207,"_479":10},{"_50":914,"_915":14863},[],[],[],{"_480":14208,"_482":14209,"_484":14210,"_486":14211,"_488":14212,"_490":14213,"_492":14214,"_494":14215,"_496":14216,"_498":14217,"_500":14218,"_502":14219,"_504":14220,"_506":14221,"_508":14222,"_510":14223,"_512":14224,"_514":14225,"_516":14226,"_518":14227,"_520":14228,"_522":14229,"_524":14230,"_526":14231,"_528":14232,"_530":14233,"_532":14234,"_534":14235,"_536":14236,"_538":14237,"_540":14238,"_542":14239,"_544":14240,"_546":14241,"_548":14242,"_550":14243,"_552":14244,"_554":14245,"_556":14246,"_558":14247,"_560":14248,"_562":14249,"_564":14250,"_566":14251,"_568":14252,"_570":14253,"_572":14254,"_574":14255,"_576":14256,"_578":14257,"_580":14258,"_582":14259,"_584":14260,"_586":14261,"_588":14262,"_590":14263,"_592":14264,"_594":14265,"_596":14266,"_598":14267,"_600":14268,"_602":14269,"_604":14270,"_606":14271,"_608":14272,"_610":14273,"_612":14274,"_614":14275,"_616":14276,"_618":14277,"_620":14278,"_622":14279,"_624":14280,"_626":14281,"_628":14282,"_630":14283,"_632":14284,"_634":14285,"_636":14286,"_638":14287,"_640":14288,"_642":14289,"_644":14290,"_646":14291,"_648":14292,"_650":14293,"_652":14294,"_654":14295,"_656":14296,"_658":14297,"_660":14298,"_662":14299,"_664":14300,"_666":14301,"_668":14302,"_670":14303,"_672":14304,"_674":14305,"_676":14306,"_678":14307,"_680":14308,"_682":14309,"_684":14310,"_686":14311,"_688":14312,"_690":14313,"_692":14314,"_694":14315,"_696":14316,"_698":14317,"_700":14318,"_702":14319,"_704":14320,"_706":14321,"_708":14322,"_710":14323,"_712":14324,"_714":14325,"_716":14326,"_718":14327,"_720":14328,"_722":14329,"_724":14330,"_726":14331,"_728":14332,"_730":14333,"_732":14334,"_734":14335,"_736":14336,"_738":14337,"_740":14338,"_742":14339,"_3230":14340,"_3232":14341,"_3234":14342,"_3236":14343,"_3238":14344,"_3240":14345,"_3242":14346,"_3244":14347,"_3246":14348,"_3248":14349,"_3250":14350,"_3252":14351,"_3254":14352,"_3256":14353,"_3258":14354,"_3260":14355,"_3262":14356,"_3264":14357,"_3266":14358,"_3268":14359,"_3270":14360,"_3272":14361,"_3274":14362,"_3276":14363,"_3278":14364,"_3280":14365,"_3282":14366,"_3284":14367,"_3286
