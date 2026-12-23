# PHASE 5

PHASE 5\
# Beneficiaries, Transfers, Approvals \u0026 Settlement\
\
Now we build the **transfer engine**. This is where the account, wallet, ledger, fraud, authentication, audit, reconciliation, and external-provider architecture all come together.\
\
The goal is that `/dashboard/transfers/new` is not just a form—it is the front end of a complete controlled financial operation.\
\
---\
\
# 1. Transfer architecture\
\
```text id=\"q6o8ua\"\
Customer\
   │\
   ▼\
Transfer UI\
   │\
   ▼\
Validation\
   │\
   ▼\
Authentication\
   │\
   ▼\
Beneficiary\
   │\
   ▼\
Authorization\
   │\
   ▼\
Idempotency\
   │\
   ▼\
Limits\
   │\
   ▼\
Balance / Holds\
   │\
   ▼\
Fraud + Risk\
   │\
   ▼\
Transfer Engine\
   │\
   ├───────────────┐\
   ▼               ▼\
Internal        External\
Transfer        Provider\
   │               │\
   └───────┬───────┘\
           ▼\
       Transaction\
           │\
           ▼\
         Ledger\
           │\
     ┌─────┼─────┐\
     ▼     ▼     ▼\
   Audit Outbox Reconciliation\
```\
\
---\
\
# 2. Feature structure\
\
Create:\
\
```text id=\"4q5m8j\"\
src/features/beneficiaries/\
├── components/\
│   ├── beneficiary-list.tsx\
│   ├── beneficiary-card.tsx\
│   ├── beneficiary-form.tsx\
│   ├── beneficiary-verification.tsx\
│   ├── beneficiary-status.tsx\
│   └── beneficiary-security.tsx\
│\
├── actions/\
│   ├── create-beneficiary.ts\
│   ├── update-beneficiary.ts\
│   ├── delete-beneficiary.ts\
│   ├── verify-beneficiary.ts\
│   ├── block-beneficiary.ts\
│   └── unblock-beneficiary.ts\
│\
├── queries/\
│   ├── list-beneficiaries.ts\
│   ├── get-beneficiary.ts\
│   └── get-beneficiary-history.ts\
│\
├── services/\
│   ├── beneficiary-service.ts\
│   ├── beneficiary-verification-service.ts\
│   └── beneficiary-security-service.ts\
│\
├── repositories/\
│   ├── beneficiary-repository.ts\
│   └── beneficiary-event-repository.ts\
│\
├── schemas/\
│   ├── create-beneficiary.schema.ts\
│   ├── update-beneficiary.schema.ts\
│   └── verify-beneficiary.schema.ts\
│\
└── types/\
    └── beneficiary.ts\
```\
\
Transfer:\
\
```text id=\"g5thuj\"\
src/features/transfers/\
├── components/\
│   ├── transfer-form.tsx\
│   ├── transfer-review.tsx\
│   ├── transfer-status.tsx\
│   ├── transfer-timeline.tsx\
│   ├── transfer-receipt.tsx\
│   └── transfer-filters.tsx\
│\
├── actions/\
│   ├── create-transfer.ts\
│   ├── cancel-transfer.ts\
│   ├── approve-transfer.ts\
│   ├── reject-transfer.ts\
│   └── reverse-transfer.ts\
│\
├── queries/\
│   ├── get-transfer.ts\
│   ├── list-transfers.ts\
│   ├── get-transfer-events.ts\
│   └── get-transfer-receipt.ts\
│\
├── services/\
│   ├── transfer-service.ts\
│   ├── internal-transfer-service.ts\
│   ├── external-transfer-service.ts\
│   ├── transfer-limit-service.ts\
│   └── transfer-status-service.ts\
│\
├── repositories/\
│   ├── transfer-repository.ts\
│   ├── transfer-event-repository.ts\
│   └── transfer-attempt-repository.ts\
│\
├── schemas/\
│   ├── create-transfer.schema.ts\
│   ├── approve-transfer.schema.ts\
│   └── reverse-transfer.schema.ts\
│\
└── types/\
    └── transfer.ts\
```\
\
---\
\
# 3. Beneficiary database\
\
The beneficiary is the destination identity.\
\
```sql id=\"c8b8f3\"\
create table public.beneficiaries (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete cascade,\
\
    beneficiary_type text not null,\
\
    name text not null,\
\
    nickname text,\
\
    status text not null default 'pending',\
\
    trusted boolean not null default false,\
\
    verified_at timestamptz,\
\
    blocked_at timestamptz,\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now()\
);\
```\
\
Types:\
\
```text id=\"z7k3dw\"\
internal_account\
wallet\
domestic_bank\
international_bank\
merchant\
```\
\
---\
\
# 4. Beneficiary bank details\
\
Sensitive destination information should be separated from the basic beneficiary record.\
\
```sql id=\"9bfl2f\"\
create table public.beneficiary_bank_accounts (\
    id uuid primary key default gen_random_uuid(),\
\
    beneficiary_id uuid not null\
        references public.beneficiaries(id)\
        on delete cascade,\
\
    bank_name text,\
\
    bank_code text,\
\
    account_name text,\
\
    account_number text,\
\
    country_code text,\
\
    currency_code text,\
\
    verification_status text not null default 'pending',\
\
    verified_at timestamptz,\
\
    created_at timestamptz not null default now()\
);\
```\
\
In a production system, the storage/protection of sensitive banking information needs additional controls and should follow applicable regulatory/security requirements.\
\
---\
\
# 5. Beneficiary events\
\
Every important beneficiary change needs history.\
\
```sql id=\"8m8tqk\"\
create table public.beneficiary_events (\
    id uuid primary key default gen_random_uuid(),\
\
    beneficiary_id uuid not null\
        references public.beneficiaries(id)\
        on delete cascade,\
\
    event_type text not null,\
\
    previous_status text,\
\
    new_status text,\
\
    reason text,\
\
    actor_id uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Examples:\
\
```text id=\"xv6u4b\"\
created\
updated\
verified\
trusted\
blocked\
unblocked\
deleted\
verification_failed\
security_review\
```\
\
---\
\
# 6. Beneficiary security\
\
A new beneficiary should not necessarily become immediately trusted.\
\
For example:\
\
```text id=\"gj6gtr\"\
Customer adds beneficiary\
        ↓\
pending\
        ↓\
verification\
        ↓\
security delay / policy\
        ↓\
trusted\
```\
\
The actual delay or verification requirements should be configurable.\
\
This helps protect against an attacker who gains access to a customer's account and immediately creates a new destination.\
\
---\
\
# 7. Beneficiary verification\
\
Create:\
\
```text id=\"h0j8vl\"\
src/application/beneficiaries/\
├── create-beneficiary/\
├── verify-beneficiary/\
├── trust-beneficiary/\
├── block-beneficiary/\
├── unblock-beneficiary/\
└── delete-beneficiary/\
```\
\
A verification operation can check:\
\
```text id=\"mbx8ju\"\
customer ownership\
destination validity\
bank details\
account-name match where available\
risk indicators\
fraud rules\
security requirements\
```\
\
---\
\
# 8. Transfer database\
\
Now:\
\
```sql id=\"gqz6oh\"\
create table public.transfers (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_number text not null unique,\
\
    customer_id uuid not null\
        references public.customers(id),\
\
    source_account_id uuid\
        references public.bank_accounts(id),\
\
    source_wallet_account_id uuid\
        references public.wallet_accounts(id),\
\
    beneficiary_id uuid\
        references public.beneficiaries(id),\
\
    amount numeric(20,4) not null,\
\
    fee_amount numeric(20,4) not null default 0,\
\
    total_amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    transfer_type text not null,\
\
    status text not null default 'pending',\
\
    transaction_id uuid\
        references public.transactions(id),\
\
    journal_id uuid\
        references public.journals(id),\
\
    idempotency_key text,\
\
    description text,\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz\
);\
```\
\
---\
\
# 9. Transfer types\
\
```text id=\"k1xw3g\"\
internal\
wallet\
domestic\
international\
scheduled\
recurring\
merchant\
```\
\
---\
\
# 10. Transfer parties\
\
We don't want every transfer to depend entirely on mutable customer records.\
\
Create a transaction-time party snapshot:\
\
```sql id=\"9b7f0n\"\
create table public.transfer_parties (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id)\
        on delete cascade,\
\
    party_role text not null,\
\
    customer_id uuid,\
\
    name text,\
\
    account_identifier text,\
\
    institution_name text,\
\
    country_code text,\
\
    currency_code text,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This preserves what the transfer actually looked like when it was created.\
\
---\
\
# 11. Transfer events\
\
```sql id=\"wq2x5a\"\
create table public.transfer_events (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id)\
        on delete cascade,\
\
    event_type text not null,\
\
    previous_status text,\
\
    new_status text,\
\
    actor_type text,\
\
    actor_id uuid,\
\
    reason text,\
\
    metadata jsonb,\
\
    created_at timestamptz not null default now()\
);\
```\
\
So we can show the customer:\
\
```text id=\"nq4v2g\"\
Transfer created\
       ↓\
Beneficiary verified\
       ↓\
Security verification completed\
       ↓\
Transfer processing\
       ↓\
Transfer submitted\
       ↓\
Transfer completed\
```\
\
---\
\
# 12. Transfer attempts\
\
External systems can fail independently from the transfer itself.\
\
```sql id=\"xuw5kn\"\
create table public.transfer_attempts (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id)\
        on delete cascade,\
\
    attempt_number integer not null,\
\
    provider text,\
\
    provider_reference text,\
\
    status text not null,\
\
    error_code text,\
\
    error_message text,\
\
    submitted_at timestamptz,\
\
    completed_at timestamptz,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This gives:\
\
```text id=\"z8h0q5\"\
Transfer\
  │\
  ├── Attempt 1 → timeout\
  ├── Attempt 2 → provider unavailable\
  └── Attempt 3 → successful\
```\
\
---\
\
# 13. Transfer failures\
\
```sql id=\"6t4xj3\"\
create table public.transfer_failures (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id)\
        on delete cascade,\
\
    failure_code text not null,\
\
    failure_category text,\
\
    message text,\
\
    retryable boolean not null default false,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This distinction is important:\
\
```text id=\"2txd8v\"\
temporary provider failure\
```\
\
is different from:\
\
```text id=\"c2m9v7\"\
invalid beneficiary\
```\
\
which is different from:\
\
```text id=\"j4w8p0\"\
insufficient funds\
```\
\
---\
\
# 14. Transfer approvals\
\
Some transfers may require approval based on configurable rules.\
\
```sql id=\"pln8cx\"\
create table public.transfer_approvals (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id)\
        on delete cascade,\
\
    approval_type text not null,\
\
    status text not null default 'pending',\
\
    requested_at timestamptz not null default now(),\
\
    requested_by uuid,\
\
    approved_at timestamptz,\
\
    approved_by uuid,\
\
    rejected_at timestamptz,\
\
    rejected_by uuid,\
\
    reason text\
);\
```\
\
---\
\
# 15. Approval flow\
\
For an operation requiring review:\
\
```text id=\"oqq5xn\"\
Transfer\
   ↓\
Risk / policy engine\
   ↓\
approval_required = true\
   ↓\
pending_approval\
   ↓\
Reviewer\
   ├── approve\
   └── reject\
```\
\
Only after approval:\
\
```text id=\"8y8h5t\"\
approved\
   ↓\
processing\
   ↓\
ledger / provider\
```\
\
---\
\
# 16. Never let the same person bypass dual control\
\
For sensitive operations:\
\
```text id=\"akb1zv\"\
Requester ≠ Approver\
```\
\
The authorization system should explicitly enforce this where dual control is required.\
\
For example:\
\
```ts id=\"o5b6f2\"\
if (approval.requestedBy === currentStaff.id) {\
  throw new Error(\
    \"Requester cannot approve this operation\"\
  );\
}\
```\
\
The exact policy belongs in the authorization/application layer.\
\
---\
\
# 17. Transfer limits\
\
Create:\
\
```sql id=\"ym1s9f\"\
create table public.transfer_limits (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid,\
\
    customer_type text,\
\
    transfer_type text not null,\
\
    currency_code text not null,\
\
    per_transaction_limit numeric(20,4),\
\
    daily_limit numeric(20,4),\
\
    monthly_limit numeric(20,4),\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now()\
);\
```\
\
The system should evaluate:\
\
```text id=\"0f2wz8\"\
per transaction\
+\
daily accumulated\
+\
monthly accumulated\
+\
beneficiary-specific limits\
+\
account-specific limits\
+\
risk-based restrictions\
```\
\
---\
\
# 18. Scheduled transfers\
\
```sql id=\"tbk0v7\"\
create table public.scheduled_transfers (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id),\
\
    transfer_template jsonb not null,\
\
    frequency text not null,\
\
    next_execution_at timestamptz not null,\
\
    end_at timestamptz,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now()\
);\
```\
\
Possible schedules:\
\
```text id=\"1tq9c2\"\
once\
daily\
weekly\
monthly\
custom\
```\
\
The scheduler should create a real transfer operation when the execution time arrives rather than directly manipulating balances.\
\
---\
\
# 19. Recurring transfer execution\
\
```text id=\"7v5d2n\"\
Scheduled Transfer\
       ↓\
Job Queue\
       ↓\
Create Transfer\
       ↓\
Idempotency\
       ↓\
Validation\
       ↓\
Risk\
       ↓\
Ledger / Provider\
       ↓\
Result\
       ↓\
Schedule next execution\
```\
\
If execution fails:\
\
```text id=\"1ct3vl\"\
Transfer failed\
       ↓\
record failure\
       ↓\
notify customer\
       ↓\
schedule retry if policy allows\
```\
\
---\
\
# 20. Internal transfer\
\
An internal transfer is the simplest path.\
\
```text id=\"4e2hhy\"\
Customer A\
   │\
Account A\
   │\
   └──── ₦50,000 ────► Account B\
                           │\
                       Customer B\
```\
\
The transaction can remain entirely inside World Bank.\
\
Flow:\
\
```text id=\"s5xt6v\"\
Source validation\
      ↓\
Destination validation\
      ↓\
Balance\
      ↓\
Limits\
      ↓\
Fraud\
      ↓\
Create transaction\
      ↓\
Balanced journal\
      ↓\
Debit source ledger account\
      ↓\
Credit destination ledger account\
      ↓\
Commit\
      ↓\
Audit\
      ↓\
Notification\
```\
\
---\
\
# 21. External transfer\
\
External transfer adds another layer:\
\
```text id=\"u6ppn4\"\
World Bank\
   ↓\
Transfer Engine\
   ↓\
External Provider\
   ↓\
Clearing / Network\
   ↓\
Destination Institution\
```\
\
Now we need:\
\
```text id=\"5h5dqd\"\
provider\
provider account\
provider transaction ID\
submission status\
acknowledgment\
settlement status\
failure\
retry\
reconciliation\
```\
\
---\
\
# 22. Provider abstraction\
\
Do not put provider-specific logic inside the transfer page.\
\
Create:\
\
```text id=\"1p1khh\"\
src/integrations/payments/\
├── providers/\
│   ├── provider-a/\
│   │   ├── client.ts\
│   │   ├── transfers.ts\
│   │   ├── webhooks.ts\
│   │   └── mapper.ts\
│   │\
│   ├── provider-b/\
│   │   ├── client.ts\
│   │   ├── transfers.ts\
│   │   ├── webhooks.ts\
│   │   └── mapper.ts\
│   │\
│   └── index.ts\
│\
├── interfaces/\
│   ├── transfer-provider.ts\
│   ├── payment-provider.ts\
│   └── settlement-provider.ts\
│\
└── errors/\
    └── provider-errors.ts\
```\
\
---\
\
# 23. Provider interface\
\
```ts id=\"n9h8g1\"\
export interface TransferProvider {\
  createTransfer(\
    request: CreateProviderTransferRequest\
  ): Promise\u003cProviderTransferResult\u003e;\
\
  getTransferStatus(\
    providerReference: string\
  ): Promise\u003cProviderTransferStatus\u003e;\
\
  cancelTransfer(\
    providerReference: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Then the transfer engine doesn't care which provider is underneath.\
\
```text id=\"n0ahk1\"\
Transfer Engine\
      ↓\
TransferProvider\
      ↓\
Provider A\
```\
\
or:\
\
```text id=\"w25kgo\"\
Transfer Engine\
      ↓\
TransferProvider\
      ↓\
Provider B\
```\
\
---\
\
# 24. Provider webhooks\
\
External providers may send asynchronous events.\
\
Create:\
\
```text id=\"cqg8po\"\
src/app/api/webhooks/\
├── payments/\
├── transfers/\
├── cards/\
└── settlement/\
```\
\
And database:\
\
```sql id=\"4aw55q\"\
create table public.webhook_events (\
    id uuid primary key default gen_random_uuid(),\
\
    provider text not null,\
\
    event_type text not null,\
\
    provider_event_id text not null,\
\
    payload jsonb not null,\
\
    signature_valid boolean not null default false,\
\
    processing_status text not null default 'pending',\
\
    processed_at timestamptz,\
\
    created_at timestamptz not null default now(),\
\
    unique(provider, provider_event_id)\
);\
```\
\
The unique provider event ID is important for webhook idempotency.\
\
---\
\
# 25. Webhook flow\
\
```text id=\"9h8l7w\"\
External Provider\
       ↓\
Webhook\
       ↓\
Verify signature\
       ↓\
Check provider event ID\
       ↓\
Already processed?\
       ├── YES → return existing result\
       └── NO\
             ↓\
        Store event\
             ↓\
        Process event\
             ↓\
        Update transfer\
             ↓\
        Ledger if appropriate\
             ↓\
        Audit\
             ↓\
        Reconciliation\
```\
\
---\
\
# 26. Transfer state machine\
\
A robust state model could be:\
\
```text id=\"yb0g76\"\
DRAFT\
  ↓\
PENDING_VERIFICATION\
  ↓\
VERIFIED\
  ↓\
PENDING_APPROVAL\
  ↓\
APPROVED\
  ↓\
PROCESSING\
  ↓\
SUBMITTED\
  ↓\
COMPLETED\
```\
\
Alternative exits:\
\
```text id=\"qajz8e\"\
DRAFT → CANCELLED\
\
PENDING_VERIFICATION → FAILED\
\
PENDING_APPROVAL → REJECTED\
\
PROCESSING → FAILED\
\
SUBMITTED → FAILED\
\
COMPLETED → REVERSAL_REQUESTED → REVERSED\
```\
\
Not every transfer needs every state.\
\
The transfer type and risk policy determine the applicable path.\
\
---\
\
# 27. Customer transfer pages\
\
Now the existing route tree gets a complete backend:\
\
```text id=\"0f6cga\"\
/dashboard/transfers/\
├── page.tsx\
├── new/\
│   ├── page.tsx\
│   ├── recipient/\
│   ├── source-account/\
│   ├── amount/\
│   ├── schedule/\
│   ├── review/\
│   ├── verification/\
│   └── success/\
│\
├── pending/\
├── scheduled/\
├── completed/\
├── failed/\
├── cancelled/\
├── reversed/\
│\
└── [transferId]/\
    ├── page.tsx\
    ├── receipt/\
    ├── timeline/\
    └── dispute/\
```\
\
---\
\
# 28. Transfer review page\
\
The review page should show a complete transaction summary:\
\
```text id=\"2s4y8p\"\
FROM\
John's Checking Account\
****1234\
\
TO\
Jane Doe\
Bank XYZ\
****7890\
\
AMOUNT\
₦50,000.00\
\
FEE\
₦100.00\
\
TOTAL\
₦50,100.00\
\
DELIVERY\
Standard\
\
REFERENCE\
Family support\
\
DATE\
September 22, 2026\
```\
\
Then:\
\
```text id=\"7c5g9n\"\
Confirm\
   ↓\
transaction verification\
   ↓\
submit\
```\
\
The review screen itself does not perform the financial posting.\
\
---\
\
# 29. Transfer receipt\
\
After completion:\
\
```text id=\"m5db17\"\
/dashboard/transfers/[transferId]/receipt\
```\
\
Should contain:\
\
```text id=\"l8t5ja\"\
World Bank\
Transfer Receipt\
\
Transfer Number\
WB-TRF-XXXXXXXX\
\
Status\
Completed\
\
Date / Time\
\
From\
\
To\
\
Amount\
\
Fee\
\
Total\
\
Currency\
\
Reference\
\
Provider Reference\
```\
\
The receipt should be generated from the transaction record rather than trusting values supplied by the browser.\
\
---\
\
# 30. Transfer timeline\
\
```text id=\"s88g4y\"\
Created\
   │\
   ├── Beneficiary verified\
   │\
   ├── Security verification\
   │\
   ├── Risk review\
   │\
   ├── Approved\
   │\
   ├── Submitted\
   │\
   └── Completed\
```\
\
This can be populated directly from:\
\
```text\
transfer_events\
+\
transaction_status_history\
+\
provider events\
```\
\
---\
\
# 31. Admin transfer operations\
\
Create:\
\
```text id=\"g2rj9q\"\
/admin/transfers/\
├── page.tsx\
├── [transferId]/\
│   ├── page.tsx\
│   ├── timeline/\
│   ├── transaction/\
│   ├── journal/\
│   ├── provider/\
│   ├── attempts/\
│   ├── risk/\
│   ├── approvals/\
│   ├── audit/\
│   ├── reconciliation/\
│   └── dispute/\
│\
├── pending/\
├── processing/\
├── failed/\
├── exceptions/\
├── approvals/\
├── reversals/\
└── reconciliation/\
```\
\
An operations employee can therefore trace a transfer all the way through the system.\
\
---\
\
# 32. Admin transfer investigation\
\
For a transfer:\
\
```text id=\"a1gn8j\"\
WB-TRF-001234\
```\
\
the admin view should be able to navigate:\
\
```text id=\"r7t0kz\"\
Transfer\
   │\
   ├── Customer\
   ├── Beneficiary\
   ├── Transaction\
   ├── Journal\
   ├── Ledger entries\
   ├── Provider attempts\
   ├── Risk decision\
   ├── Approval\
   ├── Audit events\
   ├── Notifications\
   ├── Reconciliation\
   └── Settlement\
```\
\
That is what makes the system operationally useful.\
\
---\
\
# 33. Transfer reversal\
\
A completed transfer should not be deleted.\
\
Instead:\
\
```text id=\"f8q7bz\"\
Completed Transfer\
       ↓\
Reversal requested\
       ↓\
Reason\
       ↓\
Authorization\
       ↓\
Approval if required\
       ↓\
Reversal transaction\
       ↓\
Reversal journal\
       ↓\
Audit\
       ↓\
Notification\
       ↓\
Reconciliation\
```\
\
Database:\
\
```sql id=\"a4u4v1\"\
create table public.transfer_reversals (\
    id uuid primary key default gen_random_uuid(),\
\
    transfer_id uuid not null\
        references public.transfers(id),\
\
    reversal_transfer_id uuid\
        references public.transfers(id),\
\
    reason text not null,\
\
    requested_by uuid,\
\
    approved_by uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 34. Settlement\
\
External transfers eventually connect to settlement.\
\
```text id=\"5m0r3x\"\
Transfer\
   ↓\
Provider\
   ↓\
Clearing\
   ↓\
Settlement Batch\
   ↓\
Settlement Account\
   ↓\
Reconciliation\
```\
\
Create:\
\
```sql id=\"s3t1am\"\
create table public.settlement_batches (\
    id uuid primary key default gen_random_uuid(),\
\
    batch_number text not null unique,\
\
    provider text,\
\
    currency_code text not null,\
\
    direction text not null,\
\
    total_amount numeric(20,4) not null default 0,\
\
    transaction_count integer not null default 0,\
\
    status text not null default 'pending',\
\
    settlement_date date,\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz\
);\
```\
\
---\
\
# 35. Settlement items\
\
```sql id=\"e3f4de\"\
create table public.settlement_items (\
    id uuid primary key default gen_random_uuid(),\
\
    settlement_batch_id uuid not null\
        references public.settlement_batches(id)\
        on delete cascade,\
\
    transfer_id uuid\
        references public.transfers(id),\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    provider_reference text,\
\
    status text not null default 'pending',\
\
    created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36. Settlement exceptions\
\
```sql id=\"7j5g2e\"\
create table public.settlement_exceptions (\
    id uuid primary key default gen_random_uuid(),\
\
    settlement_batch_id uuid\
        references public.settlement_batches(id),\
\
    settlement_item_id uuid\
        references public.settlement_items(id),\
\
    exception_type text not null,\
\
    expected_amount numeric(20,4),\
\
    actual_amount numeric(20,4),\
\
    status text not null default 'open',\
\
    reason text,\
\
    resolved_at timestamptz,\
\
    resolved_by uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This feeds directly into:\
\
```text\
/admin/settlement/exceptions\
```\
\
and:\
\
```text\
/admin/reconciliation/mismatches\
```\
\
---\
\
# 37. The complete transfer backbone\
\
We now have:\
\
```text id=\"5q9i3d\"\
                  CUSTOMER\
                     │\
                     ▼\
               TRANSFER UI\
                     │\
                     ▼\
               BENEFICIARY\
                     │\
                     ▼\
             SECURITY CHECK\
                     │\
                     ▼\
             AUTHORIZATION\
                     │\
                     ▼\
                IDEMPOTENCY\
                     │\
                     ▼\
                  LIMITS\
                     │\
                     ▼\
               BALANCE/HOLD\
                     │\
                     ▼\
              FRAUD / RISK\
                     │\
                     ▼\
              APPROVAL POLICY\
                     │\
                     ▼\
             TRANSFER ENGINE\
                 │       │\
          INTERNAL      EXTERNAL\
              │            │\
              ▼            ▼\
          TRANSACTION   PROVIDER\
              │            │\
              └──────┬─────┘\
                     ▼\
                   LEDGER\
                     │\
          ┌──────────┼──────────┐\
          ▼          ▼          ▼\
        AUDIT      OUTBOX   SETTLEMENT\
                                │\
                                ▼\
                         RECONCILIATION\
```\
\
This is now a proper **money-transfer subsystem**, not simply a transfer form.\
\
---\
\
# 38. Updated World Bank financial domains\
\
We now have three major pieces integrated:\
\
```text id=\"t8w2g7\"\
1. ACCOUNTS\
   ├── balances\
   ├── holders\
   ├── limits\
   ├── holds\
   └── lifecycle\
\
2. LEDGER\
   ├── chart of accounts\
   ├── journals\
   ├── entries\
   ├── postings\
   ├── reversals\
   └── accounting periods\
\
3. MONEY MOVEMENT\
   ├── wallet\
   ├── deposits\
   ├── withdrawals\
   ├── beneficiaries\
   ├── transfers\
   ├── approvals\
   ├── providers\
   ├── settlement\
   └── reconciliation\
```\
\
The next major layer is **Payments + Bills + Cards**, where we'll connect merchant payments, bill payments, card authorization/capture/refunds, payment providers, payment disputes, card limits, card security, and the ledger. That will make the customer side of World Bank's everyday spending stack substantially complete.",{},{"_428":16951,"_435":17106,"_54":17107,"_56":17107,"_439":17108,"_441":442,"_444":445,"_446":17109,"_448":449},"4f23a6e8-6e5a-4f09-b3e1-651bd75299a2",[16941],{"_923":937,"_446":17112},1790038732.409962,{"_918":919,"_920":17111},{"_933":34,"_477":17110,"_461":109,"_467":16964,"_469":470,"_471":16965,"_473":16965,"_474":109,"_66":67,"_476":17104,"_479":10,"_475":14},"7a3c21c5-699e-4275-93b6-f6ed6917a3c5",[936],{},{"_428":17104,"_435":17116,"_54":17117,"_56":17118,"_439":17119,"_441":442,"_444":445,"_446":17120,"_448":449},"4ae8594b-ad33-4e11-8afd-c3bd1637b66a",[16951],{"_923":952,"_446":17122},1790042358.943572,1790038772.943656,{"_918":919,"_920":17121},{"_947":14,"_948":14,"_467":16964,"_949":-5,"_471":16965,"_473":16965,"_477":17110,"_479":10,"_475":14},[16502],{},{"_428":17114,"_435":17126,"_54":17127,"_56":17128,"_439":17129,"_441":442,"_443":34,"_444":445,"_446":17130,"_448":449,"_450":451},"bd09ecc4-62d5-468a-9bfb-853a8d959303",[17104],{"_923":924,"_446":17283},1790037962.586022,1790037996.358575,{"_918":919,"_920":17281},{"_452":17131,"_454":34,"_455":17132,"_457":17133,"_459":17134,"_461":109,"_462":17135,"_464":17136,"_466":34,"_467":17137,"_469":470,"_471":17138,"_473":17138,"_474":109,"_66":67,"_475":34,"_476":17124,"_477":17139,"_479":10},{"_50":914,"_915":17280},[],[],[],{"_480":17140,"_482":17141,"_484":17142,"_486":17143,"_488":17144,"_490":17145,"_492":17146,"_494":17147,"_496":17148,"_498":17149,"_500":17150,"_502":17151,"_504":17152,"_506":17153,"_508":17154,"_510":17155,"_512":17156,"_514":17157,"_516":17158,"_518":17159,"_520":17160,"_522":17161,"_524":17162,"_526":17163,"_528":17164,"_530":17165,"_532":17166,"_534":17167,"_536":17168,"_538":17169,"_540":17170,"_542":17171,"_544":17172,"_546":17173,"_548":17174,"_550":17175,"_552":17176,"_554":17177,"_556":17178,"_558":17179,"_560":17180,"_562":17181,"_564":17182,"_566":17183,"_568":17184,"_570":17185,"_572":17186,"_574":17187,"_576":17188,"_578":17189,"_580":17190,"_582":17191,"_584":17192,"_586":17193,"_588":17194,"_590":17195,"_592":17196,"_594":17197,"_596":17198,"_598":17199,"_600":17200,"_602":17201,"_604":17202,"_606":17203,"_608":17204,"_610":17205,"_612":17206,"_614":17207,"_616":17208,"_618":17209},[],"c48a13ce-8c54-4432-88f7-bf4743066743","3e0642d9-0463-422e-8f68-6b9e65c0b1d7","fc83a4df-5b13-421c-a202-486fa521ec4a",{"_428":17279,"_745":14,"_746":14,"_747":-5},{"_428":17278,"_745":14,"_746":14,"_747":-5},{"_428":17277,"_745":14,"_746":14,"_747":-5},{"_428":17276,"_745":14,"_746":14,"_747":-5},{"_428":17275,"_745":14,"_746":14,"_747":-5},{"_428":17274,"_745":14,"_746":14,"_747":-5},{"_428":17273,"_745":14,"_746":14,"_747":-5},{"_428":17272,"_745":14,"_746":14,"_747":-5},{"_428":17271,"_745":14,"_746":14,"_747":-5},{"_428":17270,"_745":14,"_746":14,"_747":-5},{"_428":17269,"_745":14,"_746":14,"_747":-5},{"_428":17268,"_745":14,"_746":14,"_747":-5},{"_428":17267,"_745":14,"_746":14,"_747":-5},{"_428":17266,"_745":14,"_746":14,"_747":-5},{"_428":17265,"_745":14,"_746":14,"_747":-5},{"_428":17264,"_745":14,"_746":14,"_747":-5},{"_428":17263,"_745":14,"_746":14,"_747":-5},{"_428":17262,"_745":14,"_746":14,"_747":-5},{"_428":17261,"_745":14,"_746":14,"_747":-5},{"_428":17260,"_745":14,"_746":14,"_747":-5},{"_428":17259,"_745":14,"_746":14,"_747":-5},{"_428":17258,"_745":14,"_746":14,"_747":-5},{"_428":17257,"_745":14,"_746":14,"_747":-5},{"_428":17256,"_745":14,"_746":14,"_747":-5},{"_428":17255,"_745":14,"_746":14,"_747":-5},{"_428":17254,"_745":14,"_746":14,"_747":-5},{"_428":17253,"_745":14,"_746":14,"_747":-5},{"_428":17252,"_745":14,"_746":14,"_747":-5},{"_428":17251,"_745":14,"_746":14,"_747":-5},{"_428":17250,"_745":14,"_746":14,"_747":-5},{"_428":17249,"_745":14,"_746":14,"_747":-5},{"_428":17248,"_745":14,"_746":14,"_747":-5},{"_428":17247,"_745":14,"_746":14,"_747":-5},{"_428":17246,"_745":14,"_746":14,"_747":-5},{"_428":17245,"_745":14,"_746":14,"_747":-5},{"_428":17244,"_745":14,"_746":14,"_747":-5},{"_428":17243,"_745":14,"_746":14,"_747":-5},{"_428":17242,"_745":14,"_746":14,"_747":-5},{"_428":17241,"_745":14,"_746":14,"_747":-5},{"_428":17240,"_745":14,"_746":14,"_747":-5},{"_428":17239,"_745":14,"_746":14,"_747":-5},{"_428":17238,"_745":14,"_746":14,"_747":-5},{"_428":17237,"_745":14,"_746":14,"_747":-5},{"_428":17236,"_745":14,"_746":14,"_747":-5},{"_428":17235,"_745":14,"_746":14,"_747":-5},{"_428":17234,"_745":14,"_746":14,"_747":-5},{"_428":17233,"_745":14,"_746":14,"_747":-5},{"_428":17232,"_745":14,"_746":14,"_747":-5},{"_428":17231,"_745":14,"_746":14,"_747":-5},{"_428":17230,"_745":14,"_746":14,"_747":-5},{"_428":17229,"_745":14,"_746":14,"_747":-5},{"_428":17228,"_745":14,"_746":14,"_747":-5},{"_428":17227,"_745":14,"_746":14,"_747":-5},{"_428":17226,"_745":14,"_746":14,"_747":-5},{"_428":17225,"_745":14,"_746":14,"_747":-5},{"_428":17224,"_745":14,"_746":14,"_747":-5},{"_428":17223,"_745":14,"_746":14,"_747":-5},{"_428":17222,"_745":14,"_746":14,"_747":-5},{"_428":17221,"_745":14,"_746":14,"_747":-5},{"_428":17220,"_745":14,"_746":14,"_747":-5},{"_428":17219,"_745":14,"_746":14,"_747":-5},{"_428":17218,"_745":14,"_746":14,"_747":-5},{"_428":17217,"_745":14,"_746":14,"_747":-5},{"_428":17216,"_745":14,"_746":14,"_747":-5},{"_428":17215,"_745":14,"_746":14,"_747":-5},{"_428":17214,"_745":14,"_746":14,"_747":-5},{"_428":17213,"_745":14,"_746":14,"_747":-5},{"_428":17212,"_745":14,"_746":14,"_747":-5},{"_428":17211,"_745":14,"_746":14,"_747":-5},{"_428":17210,"_745":14,"_746":14,"_747":-5},"roa73q","vt4zub","gipa32","et9ubr","f4o634","g81pwj","mse6bs","3813t0","gqx9fm","9fo5du","uyn9x3","rcmafc","cpnfv2","0l8sgk","6fuc3q","madwi4","f46ge5","8zjocv","bgzl1w","xyyaqh","y0p9tp","gclkyi","kjt75n","5b9r2l","wqe10o","farne8","7012m8","v488i4","fzabmt","rbwn74","jwiopf","o3bw18","3ns747","a192op","z9em0y","ljru9u","vb24iz","txrv26","6rj579","r79ncx","6a3ilk","w84ift","fnlbc3","0xvtl2","ujsvbl","0efzfp","3916op","idr7bt","dlmfnu","54k9zg","1rjesq","yr8fg8","xbitdo","frsbmo","ku445z","eto5x7","p1llfq","onic93","mcww1e","ljayg8","7iwd6w","qgmlbf","kg07ya","2i0uj9","qn6f9q","vp4i90","y4amt5","tk3o2m","nloct4","48w8g3",[917],[17282],"# WORLD BANK — 
