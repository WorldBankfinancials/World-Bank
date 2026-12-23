# Phase 60 establishes the **single authoritative API catalog** for World Bank.

Phase 60 establishes the **single authoritative API catalog** for World Bank.\
\
The API layer is not the business logic itself. Its responsibility is to receive requests safely, authenticate and authorize them, validate input, establish idempotency where required, invoke the correct application use case, and return a stable API response.\
\
The canonical flow is:\
\
```text id=\"r7m2qa\"\
CLIENT\
  ↓\
DNS / CDN / WAF\
  ↓\
NEXT.JS ROUTE HANDLER\
  ↓\
REQUEST ID / TRACE ID\
  ↓\
AUTHENTICATION\
  ↓\
AUTHORIZATION\
  ↓\
SCHEMA VALIDATION\
  ↓\
RATE LIMIT\
  ↓\
IDEMPOTENCY\
  ↓\
APPLICATION USE CASE\
  ↓\
DOMAIN / SERVICE\
  ↓\
REPOSITORY / DATABASE / PROVIDER\
  ↓\
AUDIT\
  ↓\
OUTBOX\
  ↓\
API RESPONSE\
```\
\
The most important rule:\
\
\u003e **API routes orchestrate. Domain and application services decide. Database transactions enforce financial atomicity.**\
\
---\
\
# 60.1 — Canonical API repository\
\
The complete API surface lives under:\
\
```text id=\"w7g5se\"\
src/app/api/\
├── auth/\
├── customers/\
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
├── investments/\
├── insurance/\
├── currency/\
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
├── account-aggregation/\
├── KYC/\
├── KYB/\
├── AML/\
├── fraud/\
├── risk/\
├── model-governance/\
├── customer-service/\
├── CRM/\
├── communications/\
├── notifications/\
├── documents/\
├── statements/\
├── reporting/\
├── reconciliation/\
├── settlement/\
├── treasury/\
├── accounting/\
├── data-platform/\
├── performance/\
├── testing/\
├── disaster-recovery/\
├── production-launch/\
├── health/\
└── webhooks/\
```\
\
---\
\
# 60.2 — API versioning\
\
The public API contract should be versioned.\
\
Canonical external form:\
\
```text id=\"e7n2qk\"\
GET /api/v1/accounts\
POST /api/v1/transfers\
GET /api/v1/transfers/:id\
```\
\
Internally, Next.js route organization may remain:\
\
```text id=\"a7b2mf\"\
src/app/api/v1/\
```\
\
or use a compatibility layer around the existing route structure.\
\
The important rule is that the **public contract must have a stable version**.\
\
Breaking changes require a new API version.\
\
---\
\
# 60.3 — Standard API response envelope\
\
Successful responses:\
\
```ts id=\"1e4h8z\"\
export interface ApiSuccess\u003cT\u003e {\
  success: true;\
  data: T;\
  requestId: string;\
}\
```\
\
Paginated response:\
\
```ts id=\"u6e3qk\"\
export interface ApiPaginated\u003cT\u003e {\
  success: true;\
  data: T[];\
  pagination: {\
    page: number;\
    pageSize: number;\
    total?: number;\
    nextCursor?: string;\
    previousCursor?: string;\
  };\
  requestId: string;\
}\
```\
\
Error:\
\
```ts id=\"0o7wz4\"\
export interface ApiError {\
  success: false;\
  error: {\
    code: string;\
    message: string;\
    details?: unknown;\
  };\
  requestId: string;\
}\
```\
\
The internal error object must never leak:\
\
```text id=\"h8f4s1\"\
SQL\
stack traces\
database credentials\
provider secrets\
internal tokens\
PII not required by the client\
security detection details\
```\
\
---\
\
# 60.4 — Standard API error codes\
\
Common errors:\
\
```text id=\"k9c4jp\"\
AUTHENTICATION_REQUIRED\
SESSION_EXPIRED\
MFA_REQUIRED\
DEVICE_VERIFICATION_REQUIRED\
\
FORBIDDEN\
INSUFFICIENT_PERMISSION\
RESOURCE_NOT_FOUND\
RESOURCE_CONFLICT\
\
VALIDATION_ERROR\
INVALID_PARAMETER\
INVALID_STATE\
INVALID_CURRENCY\
INVALID_AMOUNT\
\
IDEMPOTENCY_KEY_REQUIRED\
IDEMPOTENCY_CONFLICT\
REQUEST_ALREADY_PROCESSED\
\
ACCOUNT_RESTRICTED\
ACCOUNT_FROZEN\
ACCOUNT_CLOSED\
INSUFFICIENT_FUNDS\
\
LIMIT_EXCEEDED\
RISK_REVIEW_REQUIRED\
COMPLIANCE_REVIEW_REQUIRED\
\
PROVIDER_UNAVAILABLE\
PROVIDER_TIMEOUT\
PROVIDER_UNKNOWN_STATE\
\
CONCURRENCY_CONFLICT\
TEMPORARY_UNAVAILABLE\
\
INTERNAL_ERROR\
```\
\
Financial errors must be deterministic enough for clients to understand what happened without exposing sensitive internal reasoning.\
\
---\
\
# 60.5 — Authentication API\
\
```text id=\"2t3s0h\"\
POST /api/v1/auth/register\
POST /api/v1/auth/login\
POST /api/v1/auth/logout\
POST /api/v1/auth/refresh\
POST /api/v1/auth/verify-email\
POST /api/v1/auth/forgot-password\
POST /api/v1/auth/reset-password\
POST /api/v1/auth/change-password\
POST /api/v1/auth/mfa/setup\
POST /api/v1/auth/mfa/verify\
POST /api/v1/auth/mfa/recovery\
GET  /api/v1/auth/session\
GET  /api/v1/auth/devices\
POST /api/v1/auth/devices/:id/revoke\
```\
\
Security-sensitive operations require:\
\
```text id=\"n8c3xy\"\
authentication\
+\
session validation\
+\
risk/device checks\
+\
MFA/step-up where required\
+\
audit\
```\
\
---\
\
# 60.6 — Customer API\
\
```text id=\"bq0x2z\"\
GET   /api/v1/customers/me\
PATCH /api/v1/customers/me\
GET   /api/v1/customers/me/profile\
PATCH /api/v1/customers/me/profile\
GET   /api/v1/customers/me/preferences\
PATCH /api/v1/customers/me/preferences\
GET   /api/v1/customers/me/relationships\
GET   /api/v1/customers/me/activity\
```\
\
Administrative:\
\
```text id=\"q7x9na\"\
GET   /api/v1/customers\
GET   /api/v1/customers/:customerId\
PATCH /api/v1/customers/:customerId\
GET   /api/v1/customers/:customerId/360\
GET   /api/v1/customers/:customerId/activity\
```\
\
Administrative customer searches require explicit permissions and are audited.\
\
---\
\
# 60.7 — Accounts API\
\
```text id=\"f0w4tk\"\
GET  /api/v1/accounts\
POST /api/v1/accounts\
GET  /api/v1/accounts/:accountId\
PATCH /api/v1/accounts/:accountId\
GET  /api/v1/accounts/:accountId/balance\
GET  /api/v1/accounts/:accountId/transactions\
GET  /api/v1/accounts/:accountId/holds\
GET  /api/v1/accounts/:accountId/statements\
POST /api/v1/accounts/:accountId/freeze\
POST /api/v1/accounts/:accountId/unfreeze\
POST /api/v1/accounts/:accountId/close\
```\
\
Account ownership must be checked before exposing account information.\
\
---\
\
# 60.8 — Wallet API\
\
```text id=\"7v0e2x\"\
GET  /api/v1/wallets\
POST /api/v1/wallets\
GET  /api/v1/wallets/:walletId\
GET  /api/v1/wallets/:walletId/balance\
POST /api/v1/wallets/:walletId/fund\
POST /api/v1/wallets/:walletId/withdraw\
POST /api/v1/wallets/:walletId/freeze\
POST /api/v1/wallets/:walletId/unfreeze\
```\
\
Wallet operations are financial operations and therefore require the complete financial pipeline.\
\
---\
\
# 60.9 — Transaction API\
\
```text id=\"z7p2ca\"\
GET /api/v1/transactions\
GET /api/v1/transactions/:transactionId\
GET /api/v1/transactions/:transactionId/events\
GET /api/v1/transactions/:transactionId/receipt\
POST /api/v1/transactions/:transactionId/reverse\
```\
\
A completed transaction cannot be edited through:\
\
```text id=\"h2c7wm\"\
PATCH /transactions/:id\
```\
\
Instead:\
\
```text id=\"s3z6dk\"\
original transaction\
       ↓\
reversal transaction\
       ↓\
balancing ledger journal\
```\
\
---\
\
# 60.10 — Ledger API\
\
The ledger API is primarily internal/admin.\
\
```text id=\"3v0j5p\"\
GET  /api/v1/ledger/journals\
GET  /api/v1/ledger/journals/:journalId\
GET  /api/v1/ledger/accounts\
GET  /api/v1/ledger/accounts/:ledgerAccountId\
GET  /api/v1/ledger/accounts/:ledgerAccountId/entries\
POST /api/v1/ledger/reconcile\
POST /api/v1/ledger/rebuild-balance\
```\
\
Direct public customer access to ledger posting must not exist.\
\
A customer may see a transaction or balance, not arbitrary internal journal-writing capability.\
\
---\
\
# 60.11 — Transfer API\
\
```text id=\"f3g7p2\"\
POST /api/v1/transfers\
GET  /api/v1/transfers\
GET  /api/v1/transfers/:transferId\
POST /api/v1/transfers/:transferId/cancel\
POST /api/v1/transfers/:transferId/confirm\
GET  /api/v1/transfers/:transferId/status\
GET  /api/v1/transfers/:transferId/events\
```\
\
Creation requires:\
\
```text id=\"8n0x5j\"\
Idempotency-Key\
```\
\
for financial execution.\
\
Example:\
\
```http\
POST /api/v1/transfers\
Idempotency-Key: 8d1b4...\
```\
\
A retry using the same key must not create another transfer.\
\
---\
\
# 60.12 — Beneficiary API\
\
```text id=\"a1q6v8\"\
GET  /api/v1/beneficiaries\
POST /api/v1/beneficiaries\
GET  /api/v1/beneficiaries/:beneficiaryId\
PATCH /api/v1/beneficiaries/:beneficiaryId\
DELETE /api/v1/beneficiaries/:beneficiaryId\
POST /api/v1/beneficiaries/:beneficiaryId/verify\
POST /api/v1/beneficiaries/:beneficiaryId/freeze\
```\
\
New beneficiaries may trigger:\
\
```text\
risk\
velocity controls\
device checks\
step-up authentication\
cooling-off periods\
fraud monitoring\
```\
\
---\
\
# 60.13 — Payment API\
\
```text id=\"2s8y4k\"\
POST /api/v1/payments\
GET  /api/v1/payments\
GET  /api/v1/payments/:paymentId\
POST /api/v1/payments/:paymentId/authorize\
POST /api/v1/payments/:paymentId/cancel\
POST /api/v1/payments/:paymentId/refund\
POST /api/v1/payments/:paymentId/capture\
GET  /api/v1/payments/:paymentId/status\
```\
\
Payment state remains authoritative in the payment aggregate.\
\
---\
\
# 60.14 — Card API\
\
```text id=\"d5j8qa\"\
GET  /api/v1/cards\
POST /api/v1/cards\
GET  /api/v1/cards/:cardId\
POST /api/v1/cards/:cardId/activate\
POST /api/v1/cards/:cardId/freeze\
POST /api/v1/cards/:cardId/unfreeze\
POST /api/v1/cards/:cardId/block\
POST /api/v1/cards/:cardId/replace\
GET  /api/v1/cards/:cardId/controls\
PATCH /api/v1/cards/:cardId/controls\
GET  /api/v1/cards/:cardId/limits\
PATCH /api/v1/cards/:cardId/limits\
GET  /api/v1/cards/:cardId/transactions\
```\
\
Never return:\
\
```text id=\"6j3z4q\"\
full PAN\
CVV\
PIN\
PIN block\
track data\
provider secrets\
```\
\
Only safe masked/tokenized representations are exposed.\
\
---\
\
# 60.15 — Deposit / withdrawal / cash APIs\
\
Deposits:\
\
```text id=\"1w3g6e\"\
POST /api/v1/deposits\
GET  /api/v1/deposits\
GET  /api/v1/deposits/:depositId\
```\
\
Withdrawals:\
\
```text id=\"8k5s1m\"\
POST /api/v1/withdrawals\
GET  /api/v1/withdrawals\
GET  /api/v1/withdrawals/:withdrawalId\
POST /api/v1/withdrawals/:withdrawalId/cancel\
```\
\
Cash:\
\
```text id=\"9j4p2b\"\
POST /api/v1/cash/withdraw\
POST /api/v1/cash/deposit\
GET  /api/v1/cash/:cashTransactionId\
```\
\
All financial execution requires idempotency and concurrency protection.\
\
---\
\
# 60.16 — Savings API\
\
```text id=\"4f7n8s\"\
GET  /api/v1/savings/products\
POST /api/v1/savings/accounts\
GET  /api/v1/savings/accounts\
GET  /api/v1/savings/accounts/:id\
POST /api/v1/savings/accounts/:id/fund\
POST /api/v1/savings/accounts/:id/withdraw\
GET  /api/v1/savings/accounts/:id/accruals\
```\
\
---\
\
# 60.17 — Fixed deposit API\
\
```text id=\"k4v1z7\"\
GET  /api/v1/fixed-deposits/products\
POST /api/v1/fixed-deposits\
GET  /api/v1/fixed-deposits\
GET  /api/v1/fixed-deposits/:id\
POST /api/v1/fixed-deposits/:id/fund\
POST /api/v1/fixed-deposits/:id/mature\
POST /api/v1/fixed-deposits/:id/withdraw\
```\
\
Maturity and payout operations must use server-side financial services.\
\
---\
\
# 60.18 — Loan API\
\
```text id=\"2j7q9w\"\
GET  /api/v1/loans/products\
POST /api/v1/loans/applications\
GET  /api/v1/loans/applications\
GET  /api/v1/loans/applications/:id\
POST /api/v1/loans/applications/:id/submit\
POST /api/v1/loans/applications/:id/accept-offer\
\
GET  /api/v1/loans\
GET  /api/v1/loans/:loanId\
GET  /api/v1/loans/:loanId/schedule\
GET  /api/v1/loans/:loanId/payments\
POST /api/v1/loans/:loanId/repay\
POST /api/v1/loans/:loanId/restructure\
```\
\
Loan disbursement and repayment are financial events.\
\
---\
\
# 60.19 — Investment API\
\
```text id=\"5b2q1m\"\
GET  /api/v1/investments/products\
GET  /api/v1/investments/portfolios\
GET  /api/v1/investments/portfolios/:id\
POST /api/v1/investments/orders\
GET  /api/v1/investments/orders\
GET  /api/v1/investments/orders/:id\
POST /api/v1/investments/orders/:id/cancel\
GET  /api/v1/investments/positions\
GET  /api/v1/investments/transactions\
```\
\
Provider execution remains behind the investment provider interface.\
\
---\
\
# 60.20 — FX API\
\
```text id=\"7p8d2n\"\
GET  /api/v1/currency/rates\
POST /api/v1/currency/quotes\
GET  /api/v1/currency/quotes/:quoteId\
POST /api/v1/currency/orders\
GET  /api/v1/currency/orders\
GET  /api/v1/currency/orders/:orderId\
POST /api/v1/currency/orders/:orderId/cancel\
```\
\
Quote expiration must be checked server-side.\
\
The client must never determine the final exchange rate.\
\
---\
\
# 60.21 — Insurance API\
\
```text id=\"n7f4v1\"\
GET  /api/v1/insurance/products\
POST /api/v1/insurance/quotes\
GET  /api/v1/insurance/quotes/:id\
POST /api/v1/insurance/applications\
GET  /api/v1/insurance/policies\
GET  /api/v1/insurance/policies/:id\
POST /api/v1/insurance/policies/:id/pay\
POST /api/v1/insurance/claims\
GET  /api/v1/insurance/claims\
GET  /api/v1/insurance/claims/:id\
```\
\
Insurance APIs remain separate from the banking ledger API even when premium payments use bank rails.\
\
---\
\
# 60.22 — Business banking API\
\
```text id=\"y6n1c8\"\
GET  /api/v1/business/organizations\
POST /api/v1/business/organizations\
GET  /api/v1/business/organizations/:id\
\
GET  /api/v1/business/members\
POST /api/v1/business/members\
PATCH /api/v1/business/members/:id\
\
GET  /api/v1/business/roles\
POST /api/v1/business/roles\
\
GET  /api/v1/business/accounts\
GET  /api/v1/business/approvals\
```\
\
Organization isolation must exist at:\
\
```text id=\"2m8k0c\"\
API authorization\
+\
application authorization\
+\
database RLS\
```\
\
---\
\
# 60.23 — Bulk payments API\
\
```text id=\"9z4x2m\"\
POST /api/v1/bulk-payments\
GET  /api/v1/bulk-payments\
GET  /api/v1/bulk-payments/:batchId\
POST /api/v1/bulk-payments/:batchId/validate\
POST /api/v1/bulk-payments/:batchId/submit\
POST /api/v1/bulk-payments/:batchId/approve\
POST /api/v1/bulk-payments/:batchId/cancel\
GET  /api/v1/bulk-payments/:batchId/items\
```\
\
Maker/checker controls apply.\
\
---\
\
# 60.24 — Payroll API\
\
```text id=\"r1k8v3\"\
POST /api/v1/payroll/runs\
GET  /api/v1/payroll/runs\
GET  /api/v1/payroll/runs/:id\
POST /api/v1/payroll/runs/:id/employees\
POST /api/v1/payroll/runs/:id/validate\
POST /api/v1/payroll/runs/:id/submit\
POST /api/v1/payroll/runs/:id/approve\
POST /api/v1/payroll/runs/:id/process\
```\
\
Processing must not occur until required approvals are complete.\
\
---\
\
# 60.25 — Open Banking API\
\
```text id=\"x2c7p5\"\
GET  /api/v1/open-banking/consents\
POST /api/v1/open-banking/consents\
GET  /api/v1/open-banking/consents/:id\
POST /api/v1/open-banking/consents/:id/authorize\
POST /api/v1/open-banking/consents/:id/revoke\
\
GET /api/v1/open-banking/accounts\
GET /api/v1/open-banking/accounts/:id/balance\
GET /api/v1/open-banking/accounts/:id/transactions\
```\
\
Consent is the authorization boundary.\
\
A revoked consent must immediately stop permitted third-party access.\
\
---\
\
# 60.26 — KYC / KYB APIs\
\
KYC:\
\
```text id=\"b6q9y2\"\
GET  /api/v1/kyc/status\
POST /api/v1/kyc/cases\
GET  /api/v1/kyc/cases/:id\
POST /api/v1/kyc/cases/:id/submit\
POST /api/v1/kyc/cases/:id/documents\
```\
\
KYB:\
\
```text id=\"z2x6m4\"\
POST /api/v1/kyb/cases\
GET  /api/v1/kyb/cases/:id\
POST /api/v1/kyb/cases/:id/submit\
POST /api/v1/kyb/cases/:id/documents\
```\
\
Internal decision endpoints require elevated permissions.\
\
---\
\
# 60.27 — AML / fraud / risk APIs\
\
These are primarily internal APIs.\
\
```text id=\"h7k2q1\"\
GET  /api/v1/aml/cases\
GET  /api/v1/aml/cases/:id\
POST /api/v1/aml/cases/:id/review\
POST /api/v1/aml/cases/:id/escalate\
\
GET  /api/v1/fraud/cases\
GET  /api/v1/fraud/cases/:id\
POST /api/v1/fraud/cases/:id/review\
POST /api/v1/fraud/cases/:id/resolve\
\
GET  /api/v1/risk/evaluations\
GET  /api/v1/risk/evaluations/:id\
```\
\
Customer-facing endpoints must never expose internal fraud rules or confidential detection signals.\
\
---\
\
# 60.28 — Model governance API\
\
```text id=\"p0q6t3\"\
GET  /api/v1/model-governance/models\
POST /api/v1/model-governance/models\
GET  /api/v1/model-governance/models/:id\
\
GET  /api/v1/model-governance/versions\
POST /api/v1/model-governance/versions\
\
POST /api/v1/model-governance/validation\
POST /api/v1/model-governance/approvals\
POST /api/v1/model-governance/deployments\
POST /api/v1/model-governance/rollback\
\
GET  /api/v1/model-governance/monitoring\
GET  /api/v1/model-governance/incidents\
```\
\
Model deployment requires separation of duties.\
\
---\
\
# 60.29 — Customer service / CRM API\
\
```text id=\"5g8n2x\"\
GET  /api/v1/customer-service/cases\
POST /api/v1/customer-service/cases\
GET  /api/v1/customer-service/cases/:id\
POST /api/v1/customer-service/cases/:id/assign\
POST /api/v1/customer-service/cases/:id/escalate\
POST /api/v1/customer-service/cases/:id/resolve\
\
GET  /api/v1/crm/profiles\
GET  /api/v1/crm/profiles/:id\
GET  /api/v1/crm/profiles/:id/interactions\
GET  /api/v1/crm/profiles/:id/relationships\
```\
\
Support APIs may initiate approved workflows but cannot bypass financial domain services.\
\
---\
\
# 60.30 — Communications API\
\
```text id=\"v3k7q1\"\
GET  /api/v1/communications/preferences\
PATCH /api/v1/communications/preferences\
\
GET  /api/v1/communications/history\
GET  /api/v1/communications/messages/:id\
\
GET  /api/v1/communications/templates\
POST /api/v1/communications/templates\
POST /api/v1/communications/templates/:id/approve\
POST /api/v1/communications/templates/:id/archive\
```\
\
Internal:\
\
```text id=\"w8p4m2\"\
POST /api/v1/communications/test\
POST /api/v1/communications/retry\
GET  /api/v1/communications/deliveries\
GET  /api/v1/communications/providers\
```\
\
No endpoint may accept secrets intended to be delivered to customers.\
\
---\
\
# 60.31 — Documents API\
\
```text id=\"f5m1z8\"\
GET  /api/v1/documents\
POST /api/v1/documents\
GET  /api/v1/documents/:id\
POST /api/v1/documents/:id/download\
POST /api/v1/documents/:id/archive\
```\
\
Download flow:\
\
```text id=\"r0k6y1\"\
authenticate\
 ↓\
authorize\
 ↓\
retention/legal-hold check\
 ↓\
generate short-lived signed URL\
 ↓\
return URL\
```\
\
No permanent public object URL.\
\
---\
\
# 60.32 — Statements API\
\
```text id=\"c8v2n5\"\
GET  /api/v1/statements\
POST /api/v1/statements/generate\
GET  /api/v1/statements/:id\
POST /api/v1/statements/:id/download\
```\
\
Statement generation must use authoritative financial records.\
\
---\
\
# 60.33 — Reporting API\
\
```text id=\"j2x7m9\"\
GET  /api/v1/reporting/reports\
POST /api/v1/reporting/reports\
GET  /api/v1/reporting/reports/:id\
POST /api/v1/reporting/reports/:id/run\
GET  /api/v1/reporting/runs/:id\
POST /api/v1/reporting/exports\
```\
\
Large reports are asynchronous.\
\
---\
\
# 60.34 — Reconciliation API\
\
Internal/admin only:\
\
```text id=\"v5k8p0\"\
GET  /api/v1/reconciliation/runs\
POST /api/v1/reconciliation/runs\
GET  /api/v1/reconciliation/runs/:id\
GET  /api/v1/reconciliation/exceptions\
POST /api/v1/reconciliation/exceptions/:id/resolve\
```\
\
Resolution must not silently alter original financial history.\
\
---\
\
# 60.35 — Settlement API\
\
```text id=\"n4y7q2\"\
GET  /api/v1/settlement/batches\
GET  /api/v1/settlement/batches/:id\
POST /api/v1/settlement/batches/:id/process\
POST /api/v1/settlement/batches/:id/reconcile\
```\
\
Settlement execution requires appropriate finance/operations permissions.\
\
---\
\
# 60.36 — Treasury API\
\
```text id=\"q8m3x1\"\
GET  /api/v1/treasury/positions\
GET  /api/v1/treasury/liquidity\
GET  /api/v1/treasury/cash\
GET  /api/v1/treasury/maturity\
GET  /api/v1/treasury/stress-scenarios\
POST /api/v1/treasury/stress-runs\
```\
\
Stress scenarios are analytical scenarios, not predictions.\
\
---\
\
# 60.37 — Accounting API\
\
```text id=\"s7p2k4\"\
GET  /api/v1/accounting/chart-of-accounts\
GET  /api/v1/accounting/journals\
POST /api/v1/accounting/adjustments\
GET  /api/v1/accounting/trial-balance\
GET  /api/v1/accounting/financial-statements\
POST /api/v1/accounting/periods/:id/close\
POST /api/v1/accounting/periods/:id/lock\
```\
\
Manual adjustments require maker/checker-style controls where applicable.\
\
---\
\
# 60.38 — Data platform API\
\
```text id=\"m5v9q1\"\
GET  /api/v1/data-platform/sources\
GET  /api/v1/data-platform/ingestion\
GET  /api/v1/data-platform/quality\
GET  /api/v1/data-platform/lineage\
GET  /api/v1/data-platform/metrics\
GET  /api/v1/data-platform/dashboards\
POST /api/v1/data-platform/exports\
```\
\
Sensitive datasets require explicit data permissions.\
\
---\
\
# 60.39 — Disaster recovery API\
\
Highly restricted.\
\
```text id=\"x9c3n7\"\
GET  /api/v1/disaster-recovery/status\
GET  /api/v1/disaster-recovery/backups\
GET  /api/v1/disaster-recovery/recovery-points\
GET  /api/v1/disaster-recovery/plans\
POST /api/v1/disaster-recovery/exercises\
POST /api/v1/disaster-recovery/restore\
POST /api/v1/disaster-recovery/failover\
POST /api/v1/disaster-recovery/failback\
```\
\
Production restore/failover requires:\
\
```text\
authorization\
+\
SoD\
+\
approval\
+\
reason\
+\
audit\
+\
recovery validation\
```\
\
---\
\
# 60.40 — Performance/testing APIs\
\
Testing:\
\
```text id=\"h1q5z7\"\
GET  /api/v1/testing/suites\
POST /api/v1/testing/runs\
GET  /api/v1/testing/runs/:id\
GET  /api/v1/testing/results\
GET  /api/v1/testing/release-gates\
```\
\
Performance:\
\
```text id=\"p3m8x6\"\
GET  /api/v1/performance/profiles\
POST /api/v1/performance/runs\
GET  /api/v1/performance/runs/:id\
GET  /api/v1/performance/metrics\
```\
\
These APIs are internal.\
\
---\
\
# 60.41 — Production-launch API\
\
Extremely restricted:\
\
```text id=\"j6v2r9\"\
GET  /api/v1/production-launch/releases\
POST /api/v1/production-launch/releases\
GET  /api/v1/production-launch/releases/:id\
POST /api/v1/production-launch/releases/:id/preflight\
POST /api/v1/production-launch/releases/:id/approve\
POST /api/v1/production-launch/releases/:id/deploy\
POST /api/v1/production-launch/releases/:id/verify\
POST /api/v1/production-launch/releases/:id/rollback\
```\
\
A deployment API must not permit arbitrary shell commands or arbitrary SQL.\
\
---\
\
# 60.42 — Health APIs\
\
```text id=\"k7m3x1\"\
GET /api/health\
GET /api/health/live\
GET /api/health/ready\
GET /api/health/database\
GET /api/health/providers\
GET /api/health/dependencies\
```\
\
### Liveness\
\
Answers:\
\
```text\
\"Is the process alive?\"\
```\
\
### Readiness\
\
Answers:\
\
```text\
\"Can this instance safely receive traffic?\"\
```\
\
A database outage may make readiness fail while liveness remains healthy.\
\
---\
\
# 60.43 — Webhook API\
\
Provider callbacks:\
\
```text id=\"q3x8m5\"\
POST /api/v1/webhooks/payments\
POST /api/v1/webhooks/transfers\
POST /api/v1/webhooks/cards\
POST /api/v1/webhooks/investments\
POST /api/v1/webhooks/insurance\
POST /api/v1/webhooks/open-banking\
POST /api/v1/webhooks/identity\
POST /api/v1/webhooks/settlement\
POST /api/v1/webhooks/communications\
```\
\
Webhook processing:\
\
```text id=\"v5n0r7\"\
REQUEST\
 ↓\
RAW PAYLOAD\
 ↓\
SIGNATURE VALIDATION\
 ↓\
TIMESTAMP VALIDATION\
 ↓\
PROVIDER EVENT ID\
 ↓\
DUPLICATE CHECK\
 ↓\
PERSIST EVENT\
 ↓\
STATE VALIDATION\
 ↓\
PROCESS\
 ↓\
FINANCIAL EFFECT IF APPLICABLE\
 ↓\
AUDIT\
 ↓\
OUTBOX\
 ↓\
ACKNOWLEDGE\
```\
\
Never acknowledge a critical webhook before safely persisting enough information to retry it.\
\
---\
\
# 60.44 — Idempotency policy\
\
Idempotency is mandatory for operations capable of creating a financial side effect.\
\
Examples:\
\
```text id=\"s8j4k2\"\
POST /transfers\
POST /payments\
POST /withdrawals\
POST /deposits\
POST /loans/:id/repay\
POST /investments/orders\
POST /currency/orders\
POST /insurance/policies/:id/pay\
POST /bulk-payments/:id/submit\
POST /payroll/:id/process\
```\
\
Header:\
\
```http\
Idempotency-Key: \u003copaque-client-generated-key\u003e\
```\
\
The key is scoped by:\
\
```text id=\"q4m7x1\"\
customer / organization\
+\
operation\
+\
endpoint\
```\
\
The server stores:\
\
```text id=\"r2p9k6\"\
request hash\
response\
status\
resource ID\
created_at\
expires_at\
```\
\
If the same key is reused with a different request:\
\
```text\
IDEMPOTENCY_CONFLICT\
```\
\
---\
\
# 60.45 — Financial transaction boundary\
\
For a transfer API:\
\
```text id=\"e6q2m8\"\
HTTP REQUEST\
   ↓\
validate\
   ↓\
authorize\
   ↓\
idempotency\
   ↓\
database transaction\
   ├── transfer\
   ├── transaction\
   ├── ledger journal\
   ├── balance projection\
   ├── audit\
   └── outbox\
   ↓\
COMMIT\
   ↓\
provider / async processing where applicable\
   ↓\
response\
```\
\
The API route must not perform:\
\
```text id=\"f7p3x9\"\
ledger debit\
await email\
ledger credit\
```\
\
as separate uncontrolled operations.\
\
---\
\
# 60.46 — API permission model\
\
Each endpoint maps to a permission.\
\
Example:\
\
| Endpoint | Permission |\
|---|---|\
| `GET /accounts` | `accounts.read` |\
| `POST /accounts` | `accounts.create` |\
| `POST /accounts/:id/freeze` | `accounts.freeze` |\
| `GET /transactions` | `transactions.read` |\
| `POST /transfers` | `transfers.create` |\
| `POST /transfers/:id/approve` | `transfers.approve` |\
| `POST /transactions/:id/reverse` | `transactions.reverse` |\
| `GET /audit/events` | `audit.read` |\
| `GET /audit/exports` | `audit.export` |\
| `POST /staff` | `staff.create` |\
| `POST /roles/assign` | `roles.assign` |\
\
Business banking adds organization-scoped permissions.\
\
---\
\
# 60.47 — API authorization hierarchy\
\
Every protected request follows:\
\
```text id=\"g4x8n2\"\
SESSION\
 ↓\
CUSTOMER / STAFF IDENTITY\
 ↓\
ROLE\
 ↓\
PERMISSION\
 ↓\
RESOURCE OWNERSHIP\
 ↓\
ORGANIZATION SCOPE\
 ↓\
STATE\
 ↓\
RISK / STEP-UP\
 ↓\
EXECUTION\
```\
\
Possessing a permission alone is not enough.\
\
For example:\
\
```text\
transactions.reverse\
```\
\
does not mean an employee can reverse:\
\
```text\
any transaction\
```\
\
The transaction must also satisfy authorization, ownership/scope, state, policy, and approval requirements.\
\
---\
\
# 60.48 — API rate limiting\
\
Rate limits are categorized.\
\
### Authentication\
\
```text\
login\
password reset\
OTP\
MFA\
device verification\
```\
\
### Financial\
\
```text\
beneficiary creation\
transfer creation\
payment creation\
withdrawal\
card operations\
```\
\
### Communication\
\
```text\
chat\
callbacks\
messages\
```\
\
### Internal\
\
```text\
admin search\
exports\
reports\
reconciliation\
DR\
testing\
```\
\
Financial operations require both:\
\
```text\
technical rate limit\
+\
business velocity limit\
```\
\
---\
\
# 60.49 — Pagination\
\
Collection APIs use cursor pagination where appropriate.\
\
Example:\
\
```http\
GET /api/v1/transactions?limit=50\u0026cursor=abc123\
```\
\
Response:\
\
```json id=\"f8k3r0\"\
{\
  \"success\": true,\
  \"data\": [],\
  \"pagination\": {\
    \"nextCursor\": \"def456\"\
  },\
  \"requestId\": \"req_...\"\
}\
```\
\
Cursor values must not expose database internals unnecessarily.\
\
---\
\
# 60.50 — Filtering and sorting\
\
Financial APIs must use allowlisted fields.\
\
Unsafe:\
\
```text\
?sort=${arbitrary_sql_expression}\
```\
\
Safe:\
\
```text\
?sort=createdAt\
\u0026direction=desc\
```\
\
The server maps:\
\
```text\
createdAt\
```\
\
to a known database column.\
\
---\
\
# 60.51 — API request validation\
\
Schemas live under:\
\
```text id=\"c4n7x9\"\
src/schemas/\
```\
\
Example:\
\
```ts id=\"k2p5m8\"\
export const CreateTransferSchema = z.object({\
  sourceAccountId: z.string().uuid(),\
  beneficiaryId: z.string().uuid(),\
  amount: z.string(),\
  currency: z.string().length(3),\
  description: z.string().max(140).optional(),\
});\
```\
\
Money remains represented safely.\
\
Do not use:\
\
```ts id=\"z7q1v4\"\
amount: z.number()\
```\
\
for financial precision where it could introduce floating-point problems.\
\
---\
\
# 60.52 — API request context\
\
Every request should establish:\
\
```ts id=\"m8x3p0\"\
export interface RequestContext {\
  requestId: string;\
  traceId: string;\
  actorId?: string;\
  actorType: \"CUSTOMER\" | \"STAFF\" | \"SYSTEM\" | \"PROVIDER\";\
  sessionId?: string;\
  organizationId?: string;\
  deviceId?: string;\
  ipAddress?: string;\
  userAgent?: string;\
  permissions: string[];\
}\
```\
\
Sensitive values must be redacted before logging.\
\
---\
\
# 60.53 — API audit requirements\
\
High-risk API operations generate audit events.\
\
Examples:\
\
```text id=\"z6p2m7\"\
AUTH_LOGIN\
AUTH_LOGOUT\
MFA_ENABLED\
MFA_DISABLED\
\
ACCOUNT_CREATED\
ACCOUNT_FROZEN\
ACCOUNT_CLOSED\
\
TRANSFER_CREATED\
TRANSFER_APPROVED\
TRANSFER_CANCELLED\
TRANSFER_COMPLETED\
TRANSFER_REVERSED\
\
PAYMENT_CREATED\
PAYMENT_CAPTURED\
PAYMENT_REFUNDED\
\
CARD_ACTIVATED\
CARD_FROZEN\
CARD_BLOCKED\
CARD_REPLACED\
\
BENEFICIARY_CREATED\
BENEFICIARY_CHANGED\
\
KYC_SUBMITTED\
KYC_DECISIONED\
\
ADMIN_CUSTOMER_VIEWED\
BREAK_GLASS_USED\
\
DR_FAILOVER_STARTED\
DR_RESTORE_STARTED\
\
PRODUCTION_RELEASE_APPROVED\
PRODUCTION_ROLLBACK\
```\
\
---\
\
# 60.54 — API-to-event mapping\
\
A financial endpoint generally creates:\
\
```text id=\"m9x4c2\"\
API REQUEST\
 ↓\
DOMAIN EVENT\
 ↓\
OUTBOX EVENT\
 ↓\
ASYNC CONSUMERS\
```\
\
Example:\
\
```text id=\"h3q8v5\"\
POST /transfers\
        ↓\
TransferCreated\
        ↓\
TransferAuthorized\
        ↓\
TransferSubmitted\
        ↓\
TransferCompleted\
```\
\
The exact event only occurs when the underlying state transition succeeds.\
\
---\
\
# 60.55 — API provider interaction rule\
\
Never put provider SDK calls directly into route handlers.\
\
Bad:\
\
```ts id=\"q7m2n8\"\
export async function POST() {\
  const provider = new SomeProvider();\
  await provider.transfer();\
}\
```\
\
Correct:\
\
```text id=\"z8p4k1\"\
Route\
 ↓\
Application Use Case\
 ↓\
Transfer Service\
 ↓\
Transfer Provider Interface\
 ↓\
Provider Adapter\
 ↓\
External Provider\
```\
\
This keeps providers replaceable and testable.\
\
---\
\
# 60.56 — API timeout policy\
\
External provider calls require bounded timeouts.\
\
The API must not wait indefinitely.\
\
```text id=\"b4x7q9\"\
REQUEST\
 ↓\
TIMEOUT\
 ↓\
UNKNOWN PROVIDER STATE\
 ↓\
PERSIST UNKNOWN STATE\
 ↓\
RECONCILIATION\
```\
\
Never assume:\
\
```text\
timeout = failed\
```\
\
A provider may have successfully executed an operation even though the response was lost.\
\
---\
\
# 60.57 — API retry policy\
\
Retries are safe only when the operation supports idempotency.\
\
Safe pattern:\
\
```text id=\"v2n6k8\"\
request\
 ↓\
timeout\
 ↓\
same idempotency key\
 ↓\
retry\
```\
\
Unsafe pattern:\
\
```text id=\"c8q4m1\"\
transfer\
 ↓\
timeout\
 ↓\
new idempotency key\
 ↓\
transfer again\
```\
\
The latter can produce duplicate financial execution.\
\
---\
\
# 60.58 — API security requirements\
\
All production APIs require:\
\
```text id=\"x1m7q4\"\
TLS\
authentication where required\
authorization\
schema validation\
rate limiting\
CSRF protection where applicable\
security headers\
input normalization\
output encoding\
audit\
redaction\
request tracing\
abuse detection\
```\
\
Admin APIs additionally require:\
\
```text\
strong authentication\
MFA\
privileged authorization\
session controls\
break-glass controls where applicable\
audit\
```\
\
---\
\
# 60.59 — Internal versus public APIs\
\
The API catalog must explicitly classify every route:\
\
```ts id=\"p5r8x2\"\
type ApiExposure =\
  | \"PUBLIC\"\
  | \"CUSTOMER\"\
  | \"BUSINESS\"\
  | \"STAFF\"\
  | \"ADMIN\"\
  | \"SYSTEM\"\
  | \"PROVIDER\";\
```\
\
Example:\
\
```text id=\"s2m7v4\"\
POST /transfers\
→ CUSTOMER\
\
POST /reconciliation/runs\
→ STAFF/ADMIN\
\
POST /disaster-recovery/failover\
→ ADMIN/OPERATIONS\
\
POST /webhooks/payments\
→ PROVIDER\
\
POST /outbox/process\
→ SYSTEM\
```\
\
---\
\
# 60.60 — API contract testing\
\
Every provider-facing API and major public API requires contract tests.\
\
Test:\
\
```text id=\"y4n8c1\"\
status codes\
response schema\
error schema\
required headers\
authentication\
authorization\
idempotency\
pagination\
state transitions\
webhook behavior\
version compatibility\
```\
\
Breaking changes must be detected before deployment.\
\
---\
\
# 60.61 — API observability\
\
Every request records:\
\
```text id=\"j6q1x8\"\
request_id\
trace_id\
route\
method\
status\
duration\
actor_type\
customer_id where appropriate\
organization_id where appropriate\
provider\
error_code\
rate_limit outcome\
```\
\
Never record:\
\
```text\
password\
OTP\
MFA secret\
CVV\
PIN\
service-role key\
access token\
refresh token\
private key\
full card number\
```\
\
---\
\
# 60.62 — API health and dependency model\
\
A request may depend on:\
\
```text id=\"p2v7m9\"\
Supabase/Postgres\
Redis\
queue\
object storage\
payment provider\
transfer provider\
card provider\
KYC provider\
AML provider\
email provider\
SMS provider\
push provider\
Open Banking provider\
investment provider\
insurance provider\
```\
\
Dependency failures must produce controlled degraded behavior.\
\
---\
\
# 60.63 — API graceful degradation\
\
For example:\
\
### Email unavailable\
\
```text id=\"e1m8q5\"\
financial transaction\
      ↓\
COMMIT\
      ↓\
outbox\
      ↓\
email delayed\
```\
\
Not:\
\
```text\
email failure\
      ↓\
financial transaction rollback\
```\
\
### Provider unavailable\
\
```text id=\"x4p9n2\"\
request\
 ↓\
provider unavailable\
 ↓\
PENDING / PROVIDER_UNAVAILABLE\
 ↓\
retry/reconciliation\
```\
\
The system must not falsely report completion.\
\
---\
\
# 60.64 — API testing matrix\
\
Every important endpoint receives:\
\
```text id=\"d7k3m1\"\
authentication test\
authorization test\
validation test\
ownership test\
RLS test\
idempotency test\
concurrency test\
state-machine test\
provider failure test\
timeout test\
retry test\
audit test\
outbox test\
rate-limit test\
security test\
contract test\
```\
\
Financial endpoints additionally require:\
\
```text\
ledger invariant\
balance invariant\
reconciliation\
duplicate execution\
rollback/forward-fix\
unknown provider state\
```\
\
---\
\
# 60.65 — API master catalog metadata\
\
The canonical API registry should contain:\
\
```ts id=\"c8v5r2\"\
export interface ApiRegistryEntry {\
  method: HttpMethod;\
  path: string;\
\
  exposure:\
    | \"PUBLIC\"\
    | \"CUSTOMER\"\
    | \"BUSINESS\"\
    | \"STAFF\"\
    | \"ADMIN\"\
    | \"SYSTEM\"\
    | \"PROVIDER\";\
\
  permission?: string;\
\
  authenticationRequired: boolean;\
  mfaRequired: boolean;\
\
  idempotencyRequired: boolean;\
\
  requestSchema?: string;\
  responseSchema?: string;\
\
  applicationUseCase: string;\
\
  transactionBoundary:\
    | \"NONE\"\
    | \"DATABASE\"\
    | \"FINANCIAL\";\
\
  auditEvent?: string;\
  outboxEvent?: string;\
\
  rateLimitPolicy?: string;\
\
  provider?: string;\
\
  financialSignificance:\
    | \"NONE\"\
    | \"LOW\"\
    | \"MEDIUM\"\
    | \"HIGH\"\
    | \"CRITICAL\";\
}\
```\
\
---\
\
# 60.66 — API registry organization\
\
The final documentation should contain:\
\
```text id=\"n5x7q3\"\
docs/api/\
├── README.md\
├── authentication.md\
├── customers.md\
├── accounts.md\
├── wallets.md\
├── transactions.md\
├── ledger.md\
├── transfers.md\
├── payments.md\
├── cards.md\
├── deposits.md\
├── withdrawals.md\
├── loans.md\
├── investments.md\
├── insurance.md\
├── currency.md\
├── business-banking.md\
├── open-banking.md\
├── KYC.md\
├── KYB.md\
├── AML.md\
├── fraud.md\
├── risk.md\
├── model-governance.md\
├── customer-service.md\
├── CRM.md\
├── communications.md\
├── documents.md\
├── statements.md\
├── reporting.md\
├── reconciliation.md\
├── settlement.md\
├── treasury.md\
├── accounting.md\
├── data-platform.md\
├── disaster-recovery.md\
├── testing.md\
├── performance.md\
├── production-launch.md\
└── webhooks.md\
```\
\
---\
\
# 60.67 — OpenAPI generation\
\
The API contract should ultimately generate an OpenAPI specification:\
\
```text id=\"f3q8m6\"\
docs/api/openapi.yaml\
```\
\
Generation flow:\
\
```text\
Zod / request schemas\
        ↓\
API metadata\
        ↓\
OpenAPI generator\
        ↓\
openapi.yaml\
        ↓\
contract validation\
        ↓\
SDK/client generation\
```\
\
Generated artifacts belong under:\
\
```text\
src/generated/\
```\
\
and must never become a second manually maintained source of truth.\
\
---\
\
# 60.68 — API source-of-truth hierarchy\
\
```text id=\"w2k7p4\"\
DOMAIN RULE\
    ↓\
APPLICATION USE CASE\
    ↓\
API CONTRACT\
    ↓\
ROUTE HANDLER\
```\
\
The route is not the source of the business rule.\
\
For example:\
\
```text\
Transfer limit\
```\
\
must not be implemented only inside:\
\
```text\
/api/transfers/route.ts\
```\
\
It belongs in the appropriate application/domain service so that:\
\
```text\
API\
worker\
admin action\
scheduled operation\
provider reconciliation\
```\
\
all use the same rule.\
\
---\
\
# 60.69 — Complete API dependency model\
\
```text id=\"u4n8x6\"\
HTTP\
 │\
 ▼\
ROUTE HANDLER\
 │\
 ├── Request Context\
 ├── Authentication\
 ├── Authorization\
 ├── Validation\
 ├── Rate Limit\
 └── Idempotency\
 │\
 ▼\
APPLICATION USE CASE\
 │\
 ▼\
DOMAIN SERVICE\
 │\
 ├── Risk\
 ├── Limits\
 ├── Compliance\
 ├── Balance/Holds\
 └── Business Rules\
 │\
 ▼\
DATABASE TRANSACTION\
 │\
 ├── Financial State\
 ├── Ledger\
 ├── Audit\
 └── Outbox\
 │\
 ▼\
PROVIDER / WORKER\
 │\
 ▼\
RECONCILIATION\
```\
\
---\
\
# 60.70 — Master API principles\
\
The complete API architecture follows these rules:\
\
```text id=\"k8q3m1\"\
1. Route handlers remain thin.\
2. Business rules live below HTTP.\
3. Financial operations are transactional.\
4. Idempotency protects retryable financial operations.\
5. Authentication does not equal authorization.\
6. Authorization does not equal ownership.\
7. Ownersh
