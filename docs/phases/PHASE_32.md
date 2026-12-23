# PHASE 32 — RECONCILIATION + SETTLEMENT + CLEARING + END-OF-DAY BANK OPERATIONS

PHASE 32 — RECONCILIATION + SETTLEMENT + CLEARING + END-OF-DAY BANK OPERATIONS\
\
This phase connects the financial ledger to the outside world.\
\
```text\
                         WORLD BANK\
                            │\
             ┌──────────────┼──────────────┐\
             │              │              │\
        Customer      Payment Provider   Card Network\
        Accounts          │              │\
             │             │              │\
             ▼             ▼              ▼\
          Ledger       Provider       Settlement\
             │          Records          Files\
             │             │              │\
             └─────────────┼──────────────┘\
                           ▼\
                    RECONCILIATION\
                           │\
                ┌──────────┼──────────┐\
                ▼          ▼          ▼\
              MATCH      BREAK      EXCEPTION\
                │          │          │\
                ▼          ▼          ▼\
             CLOSED     INVESTIGATE  OPERATIONS\
                           │\
                           ▼\
                       RESOLUTION\
                           │\
                           ▼\
                       APPROVAL\
                           │\
                           ▼\
                    LEDGER ADJUSTMENT\
```\
\
---\
\
# 32.1 — WHY RECONCILIATION IS CRITICAL\
\
Your ledger might say:\
\
```text\
Customer balance:\
₦10,000,000\
```\
\
while a payment provider says:\
\
```text\
Settlement amount:\
₦9,950,000\
```\
\
The system must not simply change the customer ledger to make the numbers match.\
\
Instead:\
\
```text\
Ledger\
   ↓\
Provider record\
   ↓\
Compare\
   ↓\
Difference\
   ↓\
Reconciliation break\
   ↓\
Investigation\
   ↓\
Determine cause\
   ↓\
Approved resolution\
   ↓\
Accounting adjustment if necessary\
```\
\
This preserves the audit trail.\
\
---\
\
# 32.2 — NEW DATABASE MIGRATIONS\
\
Continue:\
\
```text\
156_settlement_accounts.sql\
157_settlement_batches.sql\
158_settlement_items.sql\
159_provider_statements.sql\
160_provider_statement_items.sql\
161_reconciliation_runs.sql\
162_reconciliation_matches.sql\
163_reconciliation_breaks.sql\
164_reconciliation_exceptions.sql\
165_reconciliation_adjustments.sql\
166_suspense_accounts.sql\
167_clearing_accounts.sql\
168_accounting_periods.sql\
169_end_of_day_runs.sql\
170_end_of_day_tasks.sql\
171_settlement_rls.sql\
172_reconciliation_rls.sql\
173_settlement_indexes.sql\
174_reconciliation_functions.sql\
175_end_of_day_functions.sql\
```\
\
---\
\
# 32.3 — SETTLEMENT ACCOUNTS\
\
External financial relationships need internal accounting representation.\
\
```sql\
create table public.settlement_accounts (\
  id uuid primary key default gen_random_uuid(),\
\
  provider_id uuid,\
\
  account_name text not null,\
\
  account_type text not null\
    check (account_type in (\
      'BANK_ACCOUNT',\
      'PROVIDER_BALANCE',\
      'CLEARING',\
      'NOSTRO',\
      'VOSTRO',\
      'SUSPENSE'\
    )),\
\
  currency text not null,\
\
  external_reference text,\
\
  ledger_account_id uuid,\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'ACTIVE',\
      'FROZEN',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
The important connection is:\
\
```text\
External settlement account\
          ↓\
Internal ledger account\
```\
\
---\
\
# 32.4 — CLEARING ACCOUNTS\
\
A clearing account represents funds that are temporarily between states.\
\
For example:\
\
```text\
Customer\
   ↓\
Payment initiated\
   ↓\
Clearing\
   ↓\
External provider\
   ↓\
Settlement\
```\
\
The clearing account prevents the system from pretending settlement has happened when it hasn't.\
\
Example:\
\
```text\
Debit Customer Deposits\
Credit Payment Clearing\
```\
\
Later:\
\
```text\
Debit Payment Clearing\
Credit Provider Settlement Account\
```\
\
---\
\
# 32.5 — SUSPENSE ACCOUNTS\
\
Unexpected money should never disappear.\
\
For example:\
\
```text\
Provider sends ₦100,000\
```\
\
but the system cannot identify the transaction.\
\
Instead of silently assigning it:\
\
```text\
Unknown funds\
     ↓\
Suspense account\
```\
\
Then:\
\
```text\
Suspense\
   ↓\
Investigation\
   ↓\
Identification\
   ↓\
Approved accounting movement\
```\
\
Every suspense balance should have an owner, reason, age, and resolution status.\
\
---\
\
# 32.6 — SUSPENSE TABLE\
\
```sql\
create table public.suspense_items (\
  id uuid primary key default gen_random_uuid(),\
\
  suspense_account_id uuid not null,\
\
  external_reference text,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  direction text not null\
    check (direction in (\
      'CREDIT',\
      'DEBIT'\
    )),\
\
  source text not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'INVESTIGATING',\
      'IDENTIFIED',\
      'RESOLVED',\
      'WRITTEN_OFF'\
    )),\
\
  reason text,\
\
  related_transaction_id uuid,\
\
  related_customer_id uuid,\
\
  created_at timestamptz not null default now(),\
\
  resolved_at timestamptz\
);\
```\
\
---\
\
# 32.7 — SETTLEMENT BATCHES\
\
A provider may settle hundreds or thousands of transactions together.\
\
```sql\
create table public.settlement_batches (\
  id uuid primary key default gen_random_uuid(),\
\
  provider_id uuid not null,\
\
  settlement_account_id uuid,\
\
  batch_reference text not null unique,\
\
  currency text not null,\
\
  settlement_date date not null,\
\
  expected_amount numeric(38,18) not null default 0,\
\
  actual_amount numeric(38,18),\
\
  transaction_count bigint not null default 0,\
\
  status text not null\
    check (status in (\
      'EXPECTED',\
      'RECEIVED',\
      'PROCESSING',\
      'RECONCILING',\
      'MATCHED',\
      'PARTIALLY_MATCHED',\
      'BREAK',\
      'SETTLED',\
      'FAILED',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  received_at timestamptz,\
\
  settled_at timestamptz\
);\
```\
\
---\
\
# 32.8 — SETTLEMENT ITEMS\
\
Each transaction in a batch:\
\
```sql\
create table public.settlement_items (\
  id uuid primary key default gen_random_uuid(),\
\
  settlement_batch_id uuid not null\
    references public.settlement_batches(id),\
\
  provider_reference text,\
\
  internal_reference text,\
\
  transaction_id uuid,\
\
  payment_id uuid,\
\
  transfer_id uuid,\
\
  amount numeric(38,18) not null,\
\
  fee numeric(38,18) not null default 0,\
\
  net_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'EXPECTED',\
      'RECEIVED',\
      'MATCHED',\
      'MISMATCHED',\
      'MISSING',\
      'DUPLICATE',\
      'UNEXPECTED'\
    )),\
\
  raw_metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 32.9 — PROVIDER STATEMENTS\
\
Providers may send:\
\
```text\
CSV\
JSON\
API response\
SFTP file\
ISO-style message\
```\
\
Store the imported statement separately from your financial records.\
\
```sql\
create table public.provider_statements (\
  id uuid primary key default gen_random_uuid(),\
\
  provider_id uuid not null,\
\
  statement_reference text not null,\
\
  statement_date date not null,\
\
  currency text,\
\
  opening_balance numeric(38,18),\
\
  closing_balance numeric(38,18),\
\
  total_credits numeric(38,18) not null default 0,\
\
  total_debits numeric(38,18) not null default 0,\
\
  source_type text not null,\
\
  file_reference text,\
\
  checksum text,\
\
  status text not null\
    check (status in (\
      'IMPORTED',\
      'VALIDATED',\
      'PROCESSING',\
      'RECONCILED',\
      'FAILED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 32.10 — STATEMENT ITEMS\
\
```sql\
create table public.provider_statement_items (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_id uuid not null\
    references public.provider_statements(id),\
\
  external_reference text,\
\
  transaction_date timestamptz,\
\
  value_date timestamptz,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  direction text not null,\
\
  description text,\
\
  provider_reference text,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 32.11 — RECONCILIATION RUN\
\
A reconciliation run represents one execution.\
\
```sql\
create table public.reconciliation_runs (\
  id uuid primary key default gen_random_uuid(),\
\
  reconciliation_type text not null,\
\
  provider_id uuid,\
\
  settlement_account_id uuid,\
\
  period_start timestamptz not null,\
\
  period_end timestamptz not null,\
\
  status text not null\
    check (status in (\
      'STARTED',\
      'PROCESSING',\
      'COMPLETED',\
      'FAILED',\
      'PARTIAL'\
    )),\
\
  records_expected bigint not null default 0,\
\
  records_processed bigint not null default 0,\
\
  records_matched bigint not null default 0,\
\
  records_unmatched bigint not null default 0,\
\
  total_expected numeric(38,18) not null default 0,\
\
  total_actual numeric(38,18) not null default 0,\
\
  created_at timestamptz not null default now(),\
\
  completed_at timestamptz\
);\
```\
\
---\
\
# 32.12 — RECONCILIATION MATCHING\
\
A matching engine can compare:\
\
```text\
provider_reference\
internal_reference\
amount\
currency\
date\
transaction type\
customer\
batch\
```\
\
Example:\
\
```text\
Provider:\
REF-99821\
₦100,000\
2026-09-22\
\
Internal:\
TX-88371\
provider_ref=REF-99821\
₦100,000\
2026-09-22\
```\
\
Result:\
\
```text\
MATCHED\
```\
\
---\
\
# 32.13 — MATCHING STRATEGIES\
\
Use multiple levels.\
\
### Exact reference\
\
```text\
provider_reference == internal_provider_reference\
```\
\
### Exact amount\
\
```text\
amount == amount\
```\
\
### Currency\
\
```text\
currency == currency\
```\
\
### Date tolerance\
\
```text\
provider_date\
≈\
internal_value_date\
```\
\
### Composite match\
\
```text\
reference\
+\
amount\
+\
currency\
+\
date\
```\
\
Never use amount alone as a unique identifier.\
\
---\
\
# 32.14 — RECONCILIATION MATCH TABLE\
\
```sql\
create table public.reconciliation_matches (\
  id uuid primary key default gen_random_uuid(),\
\
  reconciliation_run_id uuid not null,\
\
  internal_type text not null,\
\
  internal_id uuid not null,\
\
  external_type text not null,\
\
  external_id uuid not null,\
\
  match_type text not null\
    check (match_type in (\
      'EXACT',\
      'REFERENCE',\
      'COMPOSITE',\
      'MANUAL'\
    )),\
\
  confidence numeric(5,4),\
\
  matched_by_type text not null,\
\
  matched_by uuid,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 32.15 — RECONCILIATION BREAKS\
\
```sql\
create table public.reconciliation_breaks (\
  id uuid primary key default gen_random_uuid(),\
\
  reconciliation_run_id uuid not null,\
\
  break_type text not null,\
\
  internal_id uuid,\
\
  external_id uuid,\
\
  expected_amount numeric(38,18),\
\
  actual_amount numeric(38,18),\
\
  difference numeric(38,18),\
\
  currency text,\
\
  severity text not null\
    check (severity in (\
      'LOW',\
      'MEDIUM',\
      'HIGH',\
      'CRITICAL'\
    )),\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'INVESTIGATING',\
      'WAITING_PROVIDER',\
      'ADJUSTMENT_REQUIRED',\
      'RESOLVED',\
      'CLOSED'\
    )),\
\
  reason text,\
\
  created_at timestamptz not null default now(),\
\
  resolved_at timestamptz\
);\
```\
\
---\
\
# 32.16 — COMMON BREAK TYPES\
\
```text\
MISSING_INTERNAL\
MISSING_PROVIDER\
AMOUNT_MISMATCH\
CURRENCY_MISMATCH\
DUPLICATE_PROVIDER\
DUPLICATE_INTERNAL\
UNKNOWN_REFERENCE\
DATE_MISMATCH\
FEE_MISMATCH\
SETTLEMENT_MISMATCH\
PARTIAL_SETTLEMENT\
UNEXPECTED_CREDIT\
UNEXPECTED_DEBIT\
```\
\
---\
\
# 32.17 — RECONCILIATION WORKFLOW\
\
```text\
Statement Imported\
       ↓\
Validate\
       ↓\
Normalize\
       ↓\
Deduplicate\
       ↓\
Load Internal Records\
       ↓\
Match\
       ↓\
 ┌─────┴─────┐\
 ↓           ↓\
MATCH       BREAK\
 ↓           ↓\
Record      Create\
Match       Exception\
             ↓\
        Investigation\
             ↓\
       Provider Query?\
          ┌──┴──┐\
          ↓     ↓\
         YES    NO\
          ↓     ↓\
       Await   Resolve\
       Reply\
          ↓\
      Resolution\
          ↓\
      Approval\
          ↓\
      Adjustment\
          ↓\
       Ledger\
          ↓\
        Close\
```\
\
---\
\
# 32.18 — NEVER \"FIX\" RECONCILIATION BY EDITING HISTORY\
\
Suppose:\
\
```text\
Internal:\
₦100,000\
\
Provider:\
₦99,500\
```\
\
Do not:\
\
```text\
UPDATE transaction\
SET amount = 99500\
```\
\
Instead:\
\
```text\
Original transaction\
        ↓\
Immutable\
        ↓\
Reconciliation break\
        ↓\
Fee/provider adjustment\
        ↓\
New ledger journal\
        ↓\
Audit\
```\
\
---\
\
# 32.19 — SETTLEMENT SERVICE\
\
Create:\
\
```text\
src/services/settlement/\
├── settlement-service.ts\
├── settlement-batch-service.ts\
├── settlement-item-service.ts\
├── provider-statement-service.ts\
├── clearing-service.ts\
└── suspense-service.ts\
```\
\
Interface:\
\
```ts\
export interface SettlementService {\
  createBatch(\
    request: CreateSettlementBatchRequest\
  ): Promise\u003cSettlementBatch\u003e;\
\
  receiveBatch(\
    batchId: string\
  ): Promise\u003cvoid\u003e;\
\
  reconcileBatch(\
    batchId: string\
  ): Promise\u003cReconciliationResult\u003e;\
\
  closeBatch(\
    batchId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 32.20 — RECONCILIATION SERVICE\
\
```ts\
export interface ReconciliationService {\
  startRun(\
    request: ReconciliationRequest\
  ): Promise\u003cstring\u003e;\
\
  processRun(\
    runId: string\
  ): Promise\u003cvoid\u003e;\
\
  matchRecords(\
    runId: string\
  ): Promise\u003cvoid\u003e;\
\
  createBreak(\
    request: ReconciliationBreakRequest\
  ): Promise\u003cstring\u003e;\
\
  resolveBreak(\
    breakId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 32.21 — END-OF-DAY PROCESSING\
\
A bank needs controlled operational periods.\
\
Create:\
\
```sql\
create table public.end_of_day_runs (\
  id uuid primary key default gen_random_uuid(),\
\
  business_date date not null unique,\
\
  status text not null\
    check (status in (\
      'NOT_STARTED',\
      'RUNNING',\
      'FAILED',\
      'PARTIAL',\
      'COMPLETED',\
      'CLOSED'\
    )),\
\
  started_at timestamptz,\
\
  completed_at timestamptz,\
\
  initiated_by uuid,\
\
  error_summary text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 32.22 — END-OF-DAY TASKS\
\
```sql\
create table public.end_of_day_tasks (\
  id uuid primary key default gen_random_uuid(),\
\
  end_of_day_run_id uuid not null\
    references public.end_of_day_runs(id),\
\
  task_key text not null,\
\
  sequence_number integer not null,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'RUNNING',\
      'FAILED',\
      'COMPLETED',\
      'SKIPPED'\
    )),\
\
  started_at timestamptz,\
\
  completed_at timestamptz,\
\
  attempts integer not null default 0,\
\
  error_message text,\
\
  result jsonb not null default '{}'::jsonb,\
\
  unique(end_of_day_run_id, task_key)\
);\
```\
\
---\
\
# 32.23 — EOD TASK ORDER\
\
```text\
01  Validate system health\
02  Validate ledger integrity\
03  Process pending transactions\
04  Process scheduled transfers\
05  Process standing orders\
06  Process loan schedules\
07  Accrue interest\
08  Process savings accruals\
09  Process card settlement\
10  Process payment settlement\
11  Process provider reconciliation\
12  Process suspense review\
13  Rebuild required projections\
14  Generate statements\
15  Generate financial reports\
16  Calculate operational metrics\
17  Close accounting period\
18  Generate EOD report\
19  Archive operational snapshot\
20  Mark EOD complete\
```\
\
Some tasks may operate continuously rather than literally waiting for end-of-day; the scheduler should support institution-specific operating models.\
\
---\
\
# 32.24 — ACCOUNTING PERIODS\
\
```sql\
create table public.accounting_periods (\
  id uuid primary key default gen_random_uuid(),\
\
  period_name text not null,\
\
  period_start date not null,\
\
  period_end date not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'SOFT_CLOSED',\
      'CLOSED',\
      'LOCKED'\
    )),\
\
  closed_at timestamptz,\
\
  closed_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(period_start, period_end)\
);\
```\
\
Once a period is locked, normal users cannot post into it.\
\
Corrections use controlled adjustment procedures.\
\
---\
\
# 32.25 — LEDGER PERIOD CONTROL\
\
Before posting:\
\
```text\
Ledger Journal\
      ↓\
Determine accounting period\
      ↓\
Period OPEN?\
   ┌──┴──┐\
  YES    NO\
   ↓      ↓\
Post   Reject / controlled adjustment\
```\
\
This protects financial reporting integrity.\
\
---\
\
# 32.26 — DAILY LEDGER CHECK\
\
At EOD:\
\
```text\
Total Debits\
      =\
Total Credits\
```\
\
Then verify:\
\
```text\
Customer balances\
+\
Wallet balances\
+\
Settlement accounts\
+\
Clearing\
+\
Suspense\
+\
Provider balances\
```\
\
against their corresponding ledger accounts.\
\
---\
\
# 32.27 — BANK TRIAL BALANCE\
\
Generate:\
\
```text\
TRIAL BALANCE\
──────────────────────────────\
\
Account                 Debit        Credit\
\
Cash                   50M\
Provider Receivable    20M\
Loans Receivable       90M\
\
Customer Deposits                   130M\
Wallet Liability                    10M\
Settlement Payable                  5M\
\
Fee Revenue                         15M\
Interest Revenue                    10M\
\
Provider Fees         5M\
\
TOTAL                 165M         165M\
```\
\
The actual accounts and classifications depend on the bank's chart of accounts.\
\
---\
\
# 32.28 — GL CONTROL\
\
Add:\
\
```text\
src/features/ledger/\
├── chart-of-accounts/\
├── journal-control/\
├── trial-balance/\
├── accounting-periods/\
└── financial-reports/\
```\
\
Admin:\
\
```text\
src/app/admin/ledger/\
├── chart-of-accounts/\
├── journals/\
├── entries/\
├── balances/\
├── trial-balance/\
├── periods/\
└── integrity/\
```\
\
---\
\
# 32.29 — PROVIDER FILE PROCESSING\
\
Create:\
\
```text\
src/services/provider-files/\
├── file-import-service.ts\
├── file-validation-service.ts\
├── file-parser.ts\
├── checksum-service.ts\
├── duplicate-detector.ts\
└── archive-service.ts\
```\
\
Pipeline:\
\
```text\
File received\
     ↓\
Checksum\
     ↓\
Authenticity / source verification\
     ↓\
File type validation\
     ↓\
Schema validation\
     ↓\
Parse\
     ↓\
Normalize\
     ↓\
Duplicate check\
     ↓\
Import\
     ↓\
Reconcile\
     ↓\
Archive\
```\
\
Never trust an uploaded settlement file simply because its filename looks correct.\
\
---\
\
# 32.30 — PROVIDER FILE DUPLICATION\
\
Store:\
\
```text\
provider\
file_type\
statement_date\
checksum\
file_size\
source_reference\
```\
\
Then:\
\
```text\
same checksum\
      ↓\
already imported\
      ↓\
reject duplicate\
```\
\
This prevents duplicate settlement processing.\
\
---\
\
# 32.31 — SETTLEMENT PROVIDER ABSTRACTION\
\
```ts\
export interface SettlementProvider {\
  fetchSettlement(\
    request: FetchSettlementRequest\
  ): Promise\u003cSettlementData\u003e;\
\
  fetchStatement(\
    request: FetchStatementRequest\
  ): Promise\u003cProviderStatement\u003e;\
\
  acknowledgeSettlement(\
    reference: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Possible implementations:\
\
```text\
BankSettlementProvider\
CardNetworkProvider\
PaymentProcessorProvider\
TransferProvider\
InvestmentSettlementProvider\
FXProvider\
```\
\
---\
\
# 32.32 — CASH RECONCILIATION\
\
This connects 
