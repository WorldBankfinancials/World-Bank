# PHASE 12 — BUSINESS BANKING, OPEN BANKING, DIRECT DEBITS, STANDING ORDERS, QR PAYMENTS, MERCHANT SERVICES, PAYROLL

PHASE 12 — BUSINESS BANKING, OPEN BANKING, DIRECT DEBITS, STANDING ORDERS, QR PAYMENTS, MERCHANT SERVICES, PAYROLL \u0026 BULK PAYMENTS\
\
This phase expands **World Bank** from a personal-banking platform into a broader banking platform capable of supporting individuals, businesses, merchants, employers, and authorized third-party financial connections.\
\
---\
\
# 12.1 Business Banking\
\
Business banking should be a separate domain from personal banking because a business account has:\
\
- Organizations\
- Multiple users\
- Roles\
- Approval policies\
- Account signatories\
- Maker/checker workflows\
- Business cards\
- Bulk payments\
- Payroll\
- Invoices\
- Payment links\
- Business beneficiaries\
- Organization-level limits\
- Business reports\
- Organization audit trails\
\
Create:\
\
```text\
src/features/business-banking/\
├── components/\
│   ├── business-dashboard.tsx\
│   ├── organization-switcher.tsx\
│   ├── organization-header.tsx\
│   ├── business-account-card.tsx\
│   ├── business-balance-card.tsx\
│   ├── business-member-list.tsx\
│   ├── business-role-list.tsx\
│   ├── business-permission-list.tsx\
│   ├── approval-request-list.tsx\
│   ├── approval-request-card.tsx\
│   ├── approval-timeline.tsx\
│   ├── business-limit-card.tsx\
│   ├── business-beneficiary-list.tsx\
│   ├── business-transfer-form.tsx\
│   ├── bulk-payment-upload.tsx\
│   ├── payroll-dashboard.tsx\
│   ├── business-report-list.tsx\
│   └── organization-settings.tsx\
│\
├── actions/\
│   ├── create-organization.ts\
│   ├── update-organization.ts\
│   ├── invite-member.ts\
│   ├── remove-member.ts\
│   ├── assign-role.ts\
│   ├── create-approval-request.ts\
│   ├── approve-request.ts\
│   ├── reject-request.ts\
│   ├── create-business-transfer.ts\
│   ├── update-business-limits.ts\
│   └── switch-organization.ts\
│\
├── queries/\
│   ├── get-organization.ts\
│   ├── get-organization-members.ts\
│   ├── get-organization-accounts.ts\
│   ├── get-organization-roles.ts\
│   ├── get-approval-requests.ts\
│   ├── get-business-transactions.ts\
│   └── get-business-limits.ts\
│\
├── services/\
│   ├── organization-service.ts\
│   ├── member-service.ts\
│   ├── role-service.ts\
│   ├── approval-service.ts\
│   ├── business-transfer-service.ts\
│   ├── business-limit-service.ts\
│   └── organization-audit-service.ts\
│\
├── repositories/\
│   ├── organization-repository.ts\
│   ├── member-repository.ts\
│   ├── role-repository.ts\
│   ├── approval-repository.ts\
│   └── business-account-repository.ts\
│\
├── schemas/\
│   ├── organization.schema.ts\
│   ├── member.schema.ts\
│   ├── role.schema.ts\
│   ├── approval.schema.ts\
│   ├── transfer.schema.ts\
│   └── limits.schema.ts\
│\
├── workflows/\
│   ├── organization-onboarding.ts\
│   ├── business-payment-workflow.ts\
│   ├── approval-workflow.ts\
│   └── organization-offboarding.ts\
│\
├── permissions/\
│   ├── business-permissions.ts\
│   └── business-role-policy.ts\
│\
├── types/\
│   ├── organization.ts\
│   ├── member.ts\
│   ├── approval.ts\
│   ├── business-transfer.ts\
│   └── limits.ts\
│\
└── index.ts\
```\
\
---\
\
# 12.2 Business Banking Routes\
\
Add:\
\
```text\
src/app/dashboard/business/\
├── page.tsx\
├── layout.tsx\
├── loading.tsx\
├── error.tsx\
│\
├── organization/\
│   ├── page.tsx\
│   ├── profile/\
│   ├── verification/\
│   ├── documents/\
│   ├── tax/\
│   └── settings/\
│\
├── members/\
│   ├── page.tsx\
│   ├── invite/\
│   ├── pending/\
│   └── [memberId]/\
│       ├── page.tsx\
│       ├── roles/\
│       ├── permissions/\
│       └── security/\
│\
├── roles/\
│   ├── page.tsx\
│   ├── create/\
│   └── [roleId]/\
│       ├── page.tsx\
│       └── permissions/\
│\
├── accounts/\
│   ├── page.tsx\
│   ├── open/\
│   └── [accountId]/\
│       ├── page.tsx\
│       ├── transactions/\
│       ├── statements/\
│       ├── beneficiaries/\
│       ├── limits/\
│       └── settings/\
│\
├── cards/\
│   ├── page.tsx\
│   ├── order/\
│   └── [cardId]/\
│\
├── beneficiaries/\
│   ├── page.tsx\
│   ├── add/\
│   ├── pending/\
│   └── [beneficiaryId]/\
│\
├── transfers/\
│   ├── page.tsx\
│   ├── new/\
│   ├── scheduled/\
│   ├── pending-approval/\
│   └── [transferId]/\
│\
├── approvals/\
│   ├── page.tsx\
│   ├── pending/\
│   ├── approved/\
│   ├── rejected/\
│   └── [approvalId]/\
│\
├── bulk-payments/\
│   ├── page.tsx\
│   ├── upload/\
│   ├── validate/\
│   ├── review/\
│   ├── approvals/\
│   ├── processing/\
│   ├── completed/\
│   ├── failed/\
│   └── [batchId]/\
│\
├── payroll/\
│   ├── page.tsx\
│   ├── employees/\
│   ├── upload/\
│   ├── create/\
│   ├── review/\
│   ├── approvals/\
│   ├── processing/\
│   ├── completed/\
│   ├── failed/\
│   └── [payrollId]/\
│\
├── invoices/\
│   ├── page.tsx\
│   ├── create/\
│   ├── drafts/\
│   ├── sent/\
│   ├── overdue/\
│   └── [invoiceId]/\
│\
├── payment-links/\
│   ├── page.tsx\
│   ├── create/\
│   └── [linkId]/\
│\
├── reports/\
│   ├── page.tsx\
│   ├── transactions/\
│   ├── cash-flow/\
│   ├── payroll/\
│   ├── payments/\
│   └── statements/\
│\
└── settings/\
    ├── page.tsx\
    ├── security/\
    ├── notifications/\
    ├── approval-rules/\
    ├── limits/\
    └── integrations/\
```\
\
---\
\
# 12.3 Organization Database\
\
Add:\
\
```text\
supabase/schemas/\
├── 270_organizations.sql\
├── 271_organization_members.sql\
├── 272_organization_roles.sql\
├── 273_organization_permissions.sql\
├── 274_organization_accounts.sql\
├── 275_organization_approval_rules.sql\
├── 276_organization_approval_requests.sql\
├── 277_organization_limits.sql\
└── 278_organization_audit.sql\
```\
\
Core tables:\
\
```text\
organizations\
organization_members\
organization_roles\
organization_permissions\
organization_member_roles\
organization_accounts\
organization_cards\
organization_beneficiaries\
organization_approval_rules\
organization_approval_requests\
organization_approval_steps\
organization_payment_limits\
organization_audit_events\
organization_documents\
organization_tax_profiles\
organization_contacts\
organization_addresses\
```\
\
Example:\
\
```text\
organizations\
────────────────────────────\
id\
legal_name\
trading_name\
registration_number\
organization_type\
industry\
country_code\
tax_identifier\
status\
risk_level\
kyc_status\
created_at\
updated_at\
```\
\
---\
\
# 12.4 Business Roles\
\
Do not assume every employee has the same authority.\
\
Example roles:\
\
```text\
OWNER\
ADMIN\
FINANCE_MANAGER\
ACCOUNTANT\
PAYMENT_MAKER\
PAYMENT_CHECKER\
PAYROLL_MANAGER\
VIEWER\
AUDITOR\
```\
\
Permissions could include:\
\
```text\
business.organization.read\
business.organization.update\
\
business.members.read\
business.members.invite\
business.members.remove\
\
business.accounts.read\
business.accounts.create\
\
business.transactions.read\
business.transactions.create\
\
business.transfers.create\
business.transfers.approve\
business.transfers.cancel\
\
business.beneficiaries.create\
business.beneficiaries.approve\
\
business.bulk_payments.create\
business.bulk_payments.approve\
\
business.payroll.create\
business.payroll.approve\
\
business.cards.read\
business.cards.manage\
\
business.reports.read\
business.reports.export\
```\
\
---\
\
# 12.5 Maker-Checker / Dual Approval\
\
This is extremely important for business banking.\
\
A business may configure:\
\
```text\
Payment under ₦100,000\
→ 1 approval\
\
₦100,000–₦1,000,000\
→ 2 approvals\
\
Above ₦1,000,000\
→ 2 authorized signatories\
```\
\
The actual rules should come from database configuration rather than hard-coded UI logic.\
\
Workflow:\
\
```text\
MAKER\
  ↓\
Create transaction\
  ↓\
Validate\
  ↓\
Risk checks\
  ↓\
Approval policy\
  ↓\
PENDING_APPROVAL\
  ↓\
CHECKER\
  ↓\
Approve\
  ↓\
Additional approval?\
  ├── YES → NEXT APPROVER\
  └── NO\
       ↓\
READY_FOR_EXECUTION\
       ↓\
Execute\
       ↓\
Ledger\
       ↓\
Settlement\
       ↓\
Audit\
```\
\
Important protection:\
\
**The person who creates a payment should not automatically be able to approve their own payment when the organization policy requires separation of duties.**\
\
---\
\
# 12.6 Approval Database\
\
```text\
organization_approval_rules\
────────────────────────────\
id\
organization_id\
transaction_type\
minimum_amount\
maximum_amount\
required_approvals\
require_different_users\
require_specific_role\
require_signatory\
status\
created_at\
updated_at\
```\
\
```text\
organization_approval_requests\
────────────────────────────\
id\
organization_id\
request_type\
resource_type\
resource_id\
created_by\
status\
required_approvals\
completed_approvals\
created_at\
approved_at\
rejected_at\
```\
\
```text\
organization_approval_steps\
────────────────────────────\
id\
approval_request_id\
step_number\
required_role\
required_permission\
assigned_to\
status\
decision\
decision_reason\
decided_at\
```\
\
---\
\
# 12.7 Bulk Payments\
\
Business customers should be able to submit many payments in one batch.\
\
```text\
src/features/bulk-payments/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── bulk-payment-service.ts\
│   ├── bulk-payment-validation.ts\
│   ├── bulk-payment-processing.ts\
│   └── bulk-payment-reconciliation.ts\
├── repositories/\
├── schemas/\
├── workflows/\
└── types/\
```\
\
Database:\
\
```text\
bulk_payment_batches\
bulk_payment_items\
bulk_payment_approvals\
bulk_payment_events\
bulk_payment_failures\
bulk_payment_retries\
bulk_payment_reconciliation\
```\
\
Lifecycle:\
\
```text\
DRAFT\
↓\
UPLOADED\
↓\
VALIDATING\
↓\
VALIDATED\
↓\
PENDING_APPROVAL\
↓\
APPROVED\
↓\
PROCESSING\
↓\
PARTIALLY_COMPLETED\
↓\
COMPLETED\
```\
\
Failure branches:\
\
```text\
VALIDATING → VALIDATION_FAILED\
\
PROCESSING → PARTIALLY_FAILED\
\
PROCESSING → FAILED\
\
PENDING_APPROVAL → REJECTED\
\
APPROVED → CANCELLED\
```\
\
Validation must check:\
\
```text\
File format\
Column structure\
Required fields\
Account ownership\
Recipient validity\
Duplicate payments\
Amount format\
Currency\
Beneficiary status\
Limits\
Available funds\
Transaction limits\
Fraud rules\
AML rules\
Sanctions screening\
Approval requirements\
```\
\
---\
\
# 12.8 Bulk Payment Processing\
\
Do **not** process a 10,000-item payment file as one giant synchronous HTTP request.\
\
Use:\
\
```text\
Upload\
↓\
Create batch\
↓\
Store batch metadata\
↓\
Validate file\
↓\
Create individual items\
↓\
Queue processing jobs\
↓\
Workers process items\
↓\
Record results\
↓\
Update batch counters\
↓\
Reconcile\
↓\
Notify customer\
```\
\
Example:\
\
```text\
bulk_payment_batches\
────────────────────\
total_items = 10,000\
successful_items = 9,870\
failed_items = 130\
pending_items = 0\
```\
\
Each payment must still receive its own:\
\
```text\
transaction\
ledger posting\
audit event\
idempotency key\
provider reference\
status history\
```\
\
---\
\
# 12.9 Payroll\
\
Add:\
\
```text\
src/features/payroll/\
├── components/\
│   ├── payroll-dashboard.tsx\
│   ├── employee-list.tsx\
│   ├── payroll-upload.tsx\
│   ├── payroll-preview.tsx\
│   ├── payroll-validation.tsx\
│   ├── payroll-approval.tsx\
│   ├── payroll-summary.tsx\
│   └── payroll-result.tsx\
├── actions/\
├── queries/\
├── services/\
│   ├── payroll-service.ts\
│   ├── payroll-validation.ts\
│   ├── payroll-processing.ts\
│   └── payroll-reconciliation.ts\
├── repositories/\
├── schemas/\
├── workflows/\
└── types/\
```\
\
Database:\
\
```text\
payroll_profiles\
payroll_employees\
payroll_batches\
payroll_items\
payroll_approvals\
payroll_events\
payroll_failures\
payroll_reconciliation\
```\
\
Payroll lifecycle:\
\
```text\
DRAFT\
↓\
EMPLOYEES_LOADED\
↓\
VALIDATING\
↓\
VALIDATED\
↓\
PENDING_APPROVAL\
↓\
APPROVED\
↓\
PROCESSING\
↓\
PARTIALLY_COMPLETED\
↓\
COMPLETED\
```\
\
Payroll must support:\
\
```text\
Employee name\
Employee reference\
Bank account\
Bank code\
Amount\
Currency\
Salary period\
Payment date\
Optional deductions\
Payment reference\
```\
\
Sensitive payroll data must receive stronger access restrictions than ordinary business transactions.\
\
---\
\
# 12.10 Standing Orders\
\
A customer or business should be able to schedule recurring payments.\
\
Create:\
\
```text\
src/features/standing-orders/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── standing-order-service.ts\
│   ├── standing-order-scheduler.ts\
│   └── standing-order-executor.ts\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
standing_orders\
standing_order_runs\
standing_order_events\
standing_order_failures\
```\
\
Example:\
\
```text\
standing_orders\
────────────────────────\
id\
customer_id\
source_account_id\
beneficiary_id\
amount\
currency\
frequency\
start_date\
end_date\
next_execution_at\
status\
created_at\
updated_at\
```\
\
Frequencies:\
\
```text\
DAILY\
WEEKLY\
BIWEEKLY\
MONTHLY\
QUARTERLY\
YEARLY\
```\
\
Execution:\
\
```text\
Scheduled time\
↓\
Create run\
↓\
Idempotency check\
↓\
Account status\
↓\
Available balance\
↓\
Limits\
↓\
Risk\
↓\
Create transaction\
↓\
Ledger\
↓\
Provider\
↓\
Update run\
↓\
Schedule next run\
```\
\
A failed standing order should not silently disappear.\
\
Record:\
\
```text\
failure_reason\
attempt_number\
retry_policy\
next_retry_at\
```\
\
---\
\
# 12.11 Direct Debit\
\
Direct debit requires a mandate-based model.\
\
```text\
src/features/direct-debits/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── mandate-service.ts\
│   ├── direct-debit-service.ts\
│   ├── collection-service.ts\
│   └── return-service.ts\
├── repositories/\
├── schemas/\
├── workflows/\
└── types/\
```\
\
Database:\
\
```text\
direct_debit_mandates\
direct_debit_requests\
direct_debit_collections\
direct_debit_returns\
direct_debit_events\
direct_debit_failures\
```\
\
Mandate lifecycle:\
\
```text\
CREATED\
↓\
AUTHORIZED\
↓\
ACTIVE\
↓\
SUSPENDED\
↓\
CANCELLED\
```\
\
Collection:\
\
```text\
Merchant\
↓\
Direct Debit Request\
↓\
Validate Mandate\
↓\
Validate Amount\
↓\
Validate Date\
↓\
Risk/Compliance\
↓\
Customer Account\
↓\
Debit\
↓\
Ledger\
↓\
Settlement\
↓\
Merchant\
```\
\
Returns must be first-class events:\
\
```text\
COLLECTION\
↓\
SETTLED\
↓\
RETURN REQUEST\
↓\
RETURNED\
↓\
REVERSAL/ADJUSTMENT\
```\
\
Never simply modify the original completed transaction.\
\
---\
\
# 12.12 Payment Links\
\
Businesses should be able to create payment links.\
\
```text\
src/features/payment-links/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
payment_links\
payment_link_attempts\
payment_link_events\
payment_link_refunds\
```\
\
Example:\
\
```text\
payment_links\
────────────────────\
id\
merchant_id\
reference\
amount\
currency\
description\
expires_at\
maximum_uses\
used_count\
status\
created_at\
```\
\
Flow:\
\
```text\
Business\
↓\
Create Payment Link\
↓\
Generate unique public reference\
↓\
Customer opens link\
↓\
Payment page\
↓\
Authentication\
↓\
Risk\
↓\
Payment\
↓\
Ledger\
↓\
Merchant settlement\
↓\
Receipt\
```\
\
A public payment link must **not** expose private business account information.\
\
---\
\
# 12.13 QR Payments\
\
Create:\
\
```text\
src/features/qr-payments/\
├── components/\
│   ├── qr-code-display.tsx\
│   ├── qr-scanner.tsx\
│   ├── qr-payment-form.tsx\
│   ├── qr-payment-review.tsx\
│   └── qr-payment-result.tsx\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
qr_codes\
qr_payment_requests\
qr_payment_attempts\
qr_payment_events\
```\
\
Possible QR types:\
\
```text\
STATIC\
DYNAMIC\
```\
\
Dynamic QR:\
\
```text\
Merchant\
↓\
Create payment request\
↓\
Generate QR\
↓\
Customer scans\
↓\
Customer sees amount/merchant\
↓\
Authenticate\
↓\
Risk\
↓\
Payment\
↓\
Merchant settlement\
```\
\
The payment confirmation must come from the banking backend, not merely from scanning the QR.\
\
---\
\
# 12.14 Merchant Services\
\
Create:\
\
```text\
src/features/merchant-services/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── merchant-service.ts\
│   ├── terminal-service.ts\
│   ├── settlement-service.ts\
│   └── merchant-risk-service.ts\
├── repositories/\
├── schemas/\
├── workflows/\
└── types/\
```\
\
Database:\
\
```text\
merchants\
merchant_accounts\
merchant_locations\
merchant_terminals\
merchant_transactions\
merchant_settlements\
merchant_fees\
merchant_disputes\
merchant_events\
```\
\
Merchant lifecycle:\
\
```text\
APPLICATION\
↓\
KYC/KYB\
↓\
RISK REVIEW\
↓\
APPROVED\
↓\
ACTIVE\
↓\
SUSPENDED\
↓\
CLOSED\
```\
\
Merchant transaction lifecycle:\
\
```text\
AUTHORIZED\
↓\
CAPTURED\
↓\
SETTLED\
```\
\
Possible failure:\
\
```text\
AUTHORIZED\
↓\
REVERSED\
```\
\
Merchant settlement:\
\
```text\
Merchant Transactions\
↓\
Settlement Batch\
↓\
Fees\
↓\
Adjustments\
↓\
Net Settlement\
↓\
Merchant Account\
↓\
Reconciliation\
```\
\
---\
\
# 12.15 Open Banking\
\
Now we add the external financial ecosystem.\
\
```text\
src/features/open-banking/\
├── components/\
│   ├── consent-screen.tsx\
│   ├── connection-list.tsx\
│   ├── external-account-list.tsx\
│   ├── external-account-details.tsx\
│   ├── consent-history.tsx\
│   └── connection-status.tsx\
├── actions/\
├── queries/\
├── services/\
│   ├── open-banking-service.ts\
│   ├── consent-service.ts\
│   ├── account-service.ts\
│   ├── transaction-service.ts\
│   └── provider-service.ts\
├── repositories/\
├── consent/\
│   ├── consent-validator.ts\
│   ├── consent-scope.ts\
│   └── consent-revocation.ts\
├── providers/\
│   ├── provider-interface.ts\
│   ├── provider-a.ts\
│   └── provider-b.ts\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
open_banking_consents\
open_banking_connections\
open_banking_accounts\
open_banking_transactions\
open_banking_payment_requests\
open_banking_events\
open_banking_provider_accounts\
```\
\
---\
\
# 12.16 Open Banking Consent\
\
The fundamental model:\
\
```text\
Third-Party Application\
        ↓\
Consent Request\
        ↓\
World Bank\
        ↓\
Customer Authentication\
        ↓\
Customer Reviews Requested Access\
        ↓\
Customer Approves\
        ↓\
Consent Created\
        ↓\
Authorized Access\
```\
\
Consent should explicitly specify scopes.\
\
For example:\
\
```text\
ACCOUNTS_READ\
BALANCES_READ\
TRANSACTIONS_READ\
PAYMENTS_CREATE\
```\
\
Do not create a vague:\
\
```text\
ACCESS_EVERYTHING\
```\
\
model.\
\
Database:\
\
```text\
open_banking_consents\
────────────────────────────\
id\
customer_id\
provider_id\
client_id\
status\
scopes\
created_at\
authorized_at\
expires_at\
revoked_at\
```\
\
Consent states:\
\
```text\
REQUESTED\
PENDING_CUSTOMER\
AUTHORIZED\
EXPIRED\
REVOKED\
DENIED\
```\
\
---\
\
# 12.17 Account Aggregation\
\
Customers may want to view accounts from other financial institutions inside World Bank.\
\
Create:\
\
```text\
src/features/account-aggregation/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── aggregation-service.ts\
│   ├── account-sync-service.ts\
│   ├── transaction-sync-service.ts\
│   └── balance-sync-service.ts\
├── repositories/\
├── providers/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
external_accounts\
external_account_connections\
external_account_balances\
external_account_transactions\
external_account_sync_runs\
external_account_events\
```\
\
Important distinction:\
\
```text\
World Bank Account\
≠\
External Account\
```\
\
External balances should never accidentally enter the internal ledger.\
\
---\
\
# 12.18 External Account Synchronization\
\
Use jobs:\
\
```text\
Customer\
↓\
External Connection\
↓\
Sync Job\
↓\
Provider\
↓\
External Accounts\
↓\
Normalize Data\
↓\
Store External Snapshot\
↓\
Update Sync Timestamp\
↓\
Financial Insights\
```\
\
Never treat external data as authoritative for World Bank's own ledger.\
\
Store:\
\
```text\
provider\
external_account_id\
external_transaction_id\
provider_updated_at\
synced_at\
```\
\
This also helps prevent duplicate imports.\
\
---\
\
# 12.19 Financial Insights\
\
Now connect transaction categorization to customer-facing financial intelligence.\
\
```text\
src/features/financial-insights/\
├── components/\
│   ├── spending-overview.tsx\
│   ├── spending-by-category.tsx\
│   ├── cash-flow-chart.tsx\
│   ├── budget-progress.tsx\
│   ├── recurring-payment-list.tsx\
│   ├── financial-goal-card.tsx\
│   └── insight-card.tsx\
├── actions/\
├── queries/\
├── services/\
│   ├── categorization-service.ts\
│   ├── spending-service.ts\
│   ├── budget-service.ts\
│   ├── cash-flow-service.ts\
│   └── insight-service.ts\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
spending_categories\
transaction_categories\
customer_spending_profiles\
budgets\
budget_periods\
budget_categories\
financial_insights\
financial_goals\
financial_goal_events\
recurring_payment_patterns\
```\
\
Example categories:\
\
```text\
FOOD\
TRANSPORT\
HOUSING\
UTILITIES\
SHOPPING\
HEALTH\
EDUCATION\
ENTERTAINMENT\
TRAVEL\
FINANCIAL\
TRANSFERS\
OTHER\
```\
\
Categorization should be reversible and auditable.\
\
---\
\
# 12.20 Budgeting\
\
Routes:\
\
```text\
dashboard/insights/\
├── page.tsx\
├── spending/\
├── cash-flow/\
├── budgets/\
│   ├── page.tsx\
│   ├── create/\
│   └── [budgetId]/\
├── recurring-payments/\
└── goals/\
```\
\
Budget workflow:\
\
```text\
Create Budget\
↓\
Select Category\
↓\
Set Amount\
↓\
Select Period\
↓\
Activate\
↓\
Track Spending\
↓\
Calculate Remaining\
↓\
Notify Customer\
```\
\
Important:\
\
A budgeting calculation should never modify the financial ledger.\
\
---\
\
# 12.21 Rewards\
\
Add:\
\
```text\
src/features/rewards/\
├── components/\
├── actions/\
├── queries/\
├── services/\
│   ├── rewards-service.ts\
│   ├── points-service.ts\
│   ├── redemption-service.ts\
│   └── rewards-rule-service.ts\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
reward_programs\
reward_accounts\
reward_rules\
reward_events\
reward_points\
reward_redemptions\
reward_adjustments\
```\
\
Points ledger:\
\
```text\
EARN\
↓\
POINT BALANCE\
↓\
REDEEM\
```\
\
Points should also have an auditable history.\
\
Never simply overwrite:\
\
```text\
points = 5000\
```\
\
Instead maintain events:\
\
```text\
+500\
+1,000\
-750\
+250\
```\
\
with the resulting balance calculated safely.\
\
---\
\
# 12.22 Referral Program\
\
```text\
src/features/referrals/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
referral_programs\
referrals\
referral_events\
referral_rewards\
```\
\
Lifecycle:\
\
```text\
REFERRAL_CREATED\
↓\
INVITED\
↓\
REGISTERED\
↓\
KYC_COMPLETED\
↓\
QUALIFIED\
↓\
REWARD_PENDING\
↓\
REWARD_GRANTED\
```\
\
Do not grant rewards merely because someone clicked a referral link.\
\
Eligibility rules should be explicit.\
\
---\
\
# 12.23 Business Invoicing\
\
Add:\
\
```text\
src/features/invoices/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text\
invoices\
invoice_items\
invoice_customers\
invoice_payments\
invoice_events\
invoice_reminders\
invoice_documents\
```\
\
Invoice lifecycle:\
\
```text\
DRAFT\
↓\
ISSUED\
↓\
SENT\
↓\
PARTIALLY_PAID\
↓\
PAID\
```\
\
Alternative:\
\
```text\
SENT → OVERDUE\
SENT → CANCELLED\
OVERDUE → PAID\
```\
\
Invoice payment should ultimately connect to the existing payment/ledger architecture.\
\
---\
\
# 12.24 Business Dashboard\
\
The business dashboard should aggregate:\
\
```text\
Total Balance\
Available Balance\
Pending Balance\
Today's Payments\
Pending Approvals\
Payroll\
Upcoming Payments\
Recent Transactions\
Cash Flow\
Invoices\
Payment Links\
Fraud/Security Alerts\
```\
\
Example:\
\
```text\
┌──────────────────────────────────────┐\
│ BUSINESS OVERVIEW                    │\
├──────────────────────────────────────┤\
│ Available Balance       ₦25,450,000  │\
│ Pending Payments           ₦850,000  │\
│ Pending Approvals                  7 │\
│ Payroll Due              ₦3,200,000  │\
├──────────────────────────────────────┤\
│ Cash Flow                            │\
│ ███████████████████████             │\
├──────────────────────────────────────┤\
│ Recent Transactions                  │\
│ Payroll             ₦1,200,000       │\
│ Supplier Payment      ₦350,000       │\
│ Customer Receipt      ₦850,000       │\
└──────────────────────────────────────┘\
```\
\
---\
\
# 12.25 Business API Routes\
\
Add:\
\
```text\
src/app/api/business/\
├── organizations/\
│   ├── route.ts\
│   └── [organizationId]/\
├── members/\
│   ├── route.ts\
│   └── [memberId]/\
├── roles/\
│   ├── route.ts\
│   └── [roleId]/\
├── approvals/\
│   ├── route.ts\
│   └── [approvalId]/\
├── transfers/\
│   └── route.ts\
├── bulk-payments/\
│   ├── route.ts\
│   ├── validate/\
│   └── [batchId]/\
├── payroll/\
│   ├── route.ts\
│   └── [payrollId]/\
├── invoices/\
│   ├── route.ts\
│   └── [invoiceId]/\
└── payment-links/\
    ├── route.ts\
    └── [linkId]/\
```\
\
---\
\
# 12.26 Open Banking API\
\
```text\
src/app/api/open-banking/\
├── consents/\
│   ├── route.ts\
│   ├── authorize/\
│   └── revoke/\
├── accounts/\
├── balances/\
├── transactions/\
├── payments/\
└── connections/\
```\
\
For third-party access, introduce a dedicated authorization layer rather than allowing arbitrary access to internal API routes.\
\
---\
\
# 12.27 Direct Debit API\
\
```text\
src/app/api/direct-debits/\
├── mandates/\
│   ├── route.ts\
│   ├── authorize/\
│   ├── suspend/\
│   └── cancel/\
├── requests/\
├── collections/\
└── returns/\
```\
\
---\
\
# 12.28 Standing Order API\
\
```text\
src/app/api/standing-orders/\
├── route.ts\
├── [standingOrderId]/\
├── pause/\
├── resume/\
├── cancel/\
└── runs/\
```\
\
---\
\
# 12.29 QR API\
\
```text\
src/app/api/qr/\
├── generate/\
├── validate/\
├── payment-request/\
└── status/\
```\
\
---\
\
# 12.30 Merchant API\
\
```text\
src/app/api/merchant/\
├── onboarding/\
├── accounts/\
├── terminals/\
├── payments/\
├── refunds/\
├── settlements/\
├── reports/\
└── disputes/\
```\
\
---\
\
# 12.31 New Database Layer\
\
Add these migration groups:\
\
```text\
supabase/migrations/\
├── 270_organizations.sql\
├── 271_organization_members.sql\
├── 272_organization_roles.sql\
├── 273_organization_permissions.sql\
├── 274_organization_accounts.sql\
├── 275_organization_approval_rules.sql\
├── 276_organization_approval_requests.sql\
├── 277_organization_limits.sql\
├── 278_organization_audit.sql\
│\
├── 280_bulk_payment_batches.sql\
├── 281_bulk_payment_items.sql\
├── 282_bulk_payment_approvals.sql\
├── 283_bulk_payment_events.sql\
│\
├── 290_payroll_profiles.sql\
├── 291_payroll_employees.sql\
├── 292_payroll_batches.sql\
├── 293_payroll_items.sql\
├── 294_payroll_approvals.sql\
│\
├── 300_standing_orders.sql\
├── 301_standing_order_runs.sql\
├── 302_standing_order_events.sql\
│\
├── 310_direct_debit_mandates.sql\
├── 311_direct_debit_requests.sql\
├── 312_direct_debit_collections.sql\
├── 313_direct_debit_returns.sql\
│\
├── 320_payment_links.sql\
├── 321_payment_link_attempts.sql\
├── 322_payment_link_events.sql\
│\
├── 330_qr_codes.sql\
├── 331_qr_payment_requests.sql\
├── 332_qr_payment_attempts.sql\
│\
├── 340_merchants.sql\
├── 341_merchant_accounts.sql\
├── 342_merchant_terminals.sql\
├── 343_merchant_transactions.sql\
├── 344_merchant_settlements.sql\
├── 345_merchant_fees.sql\
│\
├── 350_open_banking_consents.sql\
├── 351_open_banking_connections.sql\
├── 352_open_banking_accounts.sql\
├── 353_open_banking_transactions.sql\
├── 354_open_banking_payment_requests.sql\
│\
├── 360_external_accounts.sql\
├── 361_external_account_balances.sql\
├── 362_external_account_transactions.sql\
├── 363_external_account_sync_runs.sql\
│\
├── 370_invoices.sql\
├── 371_invoice_items.sql\
├── 372_invoice_payments.sql\
├── 373_invoice_events.sql\
│\
├── 380_spending_categories.sql\
├── 381_transaction_categories.sql\
├── 382_budgets.sql\
├── 383_budget_periods.sql\
├── 384_financial_insights.sql\
│\
├── 390_reward_programs.sql\
├── 391_reward_accounts.sql\
├── 392_reward_events.sql\
├── 393_reward_points.sql\
├── 394_reward_redemptions.sql\
│\
├── 400_referral_programs.sql\
├── 401_referrals.sql\
├── 402_referral_events.sql\
└── 403_referral_rewards.sql\
```\
\
---\
\
# 12.32 Background Jobs\
\
All recurring and asynchronous functions should enter the existing job system.\
\
Add:\
\
```text\
src/server/jobs/\
├── business/\
│   ├── process-approval-expirations.ts\
│   ├── process-business-transfers.ts\
│   └── process-business-notifications.ts\
│\
├── bulk-payments/\
│   ├── validate-batch.ts\
│   ├── process-batch-item.ts\
│   ├── finalize-batch.ts\
│   └── reconcile-batch.ts\
│\
├── payroll/\
│   ├── validate-payroll.ts\
│   ├── process-payroll-item.ts\
│   ├── finalize-payroll.ts\
│   └── reconcile-payroll.ts\
│\
├── standing-orders/\
│   ├── find-due-orders.ts\
│   ├── execute-standing-order.ts\
│   └── retry-standing-order.ts\
│\
├── direct-debit/\
│   ├── process-collections.ts\
│   ├── process-returns.ts\
│   └── reconcile-direct-debits.ts\
│\
├── open-banking/\
│   ├── sync-accounts.ts\
│   ├── sync-balances.ts\
│   └── sync-transactions.ts\
│\
├── merchant/\
│   ├── create-settlement.ts\
│   ├── process-settlement.ts\
│   └── reconcile-settlement.ts\
│\
└── insights/\
    ├── categorize-transactions.ts\
    ├── calculate-budgets.ts\
    └── generate-insights.ts\
```\
\
---\
\
# 12.33 New Events\
\
The outbox/event system should now support:\
\
```text\
organization.created\
organization.updated\
organization.member.invited\
organization.member.removed\
\
approval.created\
approval.approved\
approval.rejected\
approval.expired\
\
bulk_payment.created\
bulk_payment.validated\
bulk_payment.approved\
bulk_payment.processing\
bulk_payment.completed\
bulk_payment.failed\
\
payroll.created\
payroll.approved\
payroll.processing\
payroll.completed\
payroll.failed\
\
standing_order.created\
standing_order.executed\
standing_order.failed\
standing_order.cancelled\
\
direct_debit.mandate.created\
direct_debit.mandate.authorized\
direct_debit.mandate.cancelled\
direct_debit.collection.created\
direct_debit.collection.completed\
direct_debit.collection.returned\
\
payment_link.created\
payment_link.paid\
payment_link.expired\
\
qr.payment.created\
qr.payment.completed\
qr.payment.failed\
\
merchant.created\
merchant.approved\
merchant.suspended\
merchant.settlement.created\
merchant.settlement.completed\
\
open_banking.consent.created\
open_banking.consent.authorized\
open_banking.consent.revoked\
open_banking.connection.created\
open_banking.account.synced\
\
invoice.created\
invoice.sent\
invoice.paid\
invoice.overdue\
\
reward.earned\
reward.redeemed\
\
referral.created\
referral.qualified\
referral.rewarded\
```\
\
---\
\
# 12.34 Security Rules for These New Systems\
\
The new features must inherit the existing security architecture.\
\
### Business banking\
\
```text\
User\
↓\
Authenticated?\
↓\
Organization membership?\
↓\
Correct role?\
↓\
Correct permission?\
↓\
Transaction within organization limit?\
↓\
Approval policy?\
↓\
Risk checks?\
↓\
Execute\
```\
\
### Open banking\
\
```text\
Third Party\
↓\
Valid client?\
↓\
Valid consent?\
↓\
Consent not expired?\
↓\
Requested scope permitted?\
↓\
Customer/resource ownership?\
↓\
Return minimum required data\
```\
\
### Payroll\
\
```text\
Business\
↓\
Authorized payroll role\
↓\
Employee data access\
↓\
Validation\
↓\
Limits\
↓\
Risk\
↓\
Approval\
↓\
Execution\
```\
\
### Payment links\
\
```text\
Public link\
↓\
Validate link\
↓\
Check expiration\
↓\
Check status\
↓\
Resolve amount\
↓\
Customer authentication\
↓\
Risk\
↓\
Payment\
```\
\
---\
\
# 12.35 Updated Master Feature Tree\
\
After 
