# PHASE 25 — DEPOSITS + WITHDRAWALS + CASH OPERATIONS

PHASE 25 — DEPOSITS + WITHDRAWALS + CASH OPERATIONS\
\
This phase connects **physical cash operations** to the bank's account balances and double-entry ledger.\
\
The central rule is:\
\
\u003e **Cash movement is an operational event; the ledger is the financial source of truth.**\
\
A teller cannot simply increase an account balance. A cash deposit must create a controlled operational transaction, pass authorization/verification rules, and ultimately produce a balanced accounting journal.\
\
---\
\
# 25.1 — CASH OPERATIONS ARCHITECTURE\
\
Use this architecture:\
\
```text\
                    CUSTOMER\
                       │\
             ┌─────────┴─────────┐\
             │                   │\
        CASH DEPOSIT        CASH WITHDRAWAL\
             │                   │\
             ▼                   ▼\
      Deposit Request       Withdrawal Request\
             │                   │\
             ▼                   ▼\
       Validation           Authorization\
             │                   │\
             ├──────────┬────────┤\
             │          │\
             ▼          ▼\
        KYC/Risk     Limits/Holds\
             │          │\
             └────┬─────┘\
                  ▼\
          Operations Workflow\
                  │\
        ┌─────────┴─────────┐\
        │                   │\
        ▼                   ▼\
   Teller/Branch          ATM\
   Cash Drawer          Cash Module\
        │                   │\
        └─────────┬─────────┘\
                  ▼\
            Cash Movement\
                  │\
                  ▼\
             Ledger Posting\
                  │\
                  ▼\
          Account Projection\
                  │\
          ┌───────┴────────┐\
          ▼                ▼\
       Audit            Reconciliation\
```\
\
The physical cash layer and customer account layer must remain separate.\
\
---\
\
# 25.2 — CASH OPERATION TYPES\
\
Create:\
\
```text\
src/domain/cash/\
├── cash-operation.ts\
├── cash-session.ts\
├── cash-drawer.ts\
├── cash-denomination.ts\
├── deposit.ts\
├── withdrawal.ts\
├── limits.ts\
├── reconciliation.ts\
├── transitions.ts\
└── errors.ts\
```\
\
Cash operation types:\
\
```ts\
export type CashOperationType =\
  | \"CASH_DEPOSIT\"\
  | \"CASH_WITHDRAWAL\"\
  | \"CASH_TRANSFER\"\
  | \"CASH_ADJUSTMENT\"\
  | \"CASH_REPLENISHMENT\"\
  | \"CASH_COLLECTION\"\
  | \"CASH_RETURN\";\
```\
\
Sources:\
\
```ts\
export type CashOperationSource =\
  | \"TELLER\"\
  | \"ATM\"\
  | \"BRANCH\"\
  | \"VAULT\"\
  | \"ARMORED_CARRIER\"\
  | \"BACK_OFFICE\";\
```\
\
---\
\
# 25.3 — CASH OPERATION STATES\
\
Do not use one generic `completed = true` field.\
\
Use explicit states.\
\
```ts\
export type CashOperationStatus =\
  | \"CREATED\"\
  | \"PENDING_VERIFICATION\"\
  | \"PENDING_AUTHORIZATION\"\
  | \"AUTHORIZED\"\
  | \"PROCESSING\"\
  | \"CASH_RECEIVED\"\
  | \"CASH_DISPENSED\"\
  | \"COMPLETED\"\
  | \"REJECTED\"\
  | \"FAILED\"\
  | \"CANCELLED\"\
  | \"REVERSED\"\
  | \"DISPUTED\";\
```\
\
Deposit:\
\
```text\
CREATED\
   ↓\
PENDING_VERIFICATION\
   ↓\
AUTHORIZED\
   ↓\
CASH_RECEIVED\
   ↓\
PROCESSING\
   ↓\
COMPLETED\
```\
\
Withdrawal:\
\
```text\
CREATED\
   ↓\
PENDING_AUTHORIZATION\
   ↓\
AUTHORIZED\
   ↓\
PROCESSING\
   ↓\
CASH_DISPENSED\
   ↓\
COMPLETED\
```\
\
Failure before completion must not silently become a completed financial transaction.\
\
---\
\
# 25.4 — DATABASE MIGRATION\
\
Create:\
\
```text\
supabase/migrations/056_cash_operations.sql\
```\
\
```sql\
create type public.cash_operation_type as enum (\
    'CASH_DEPOSIT',\
    'CASH_WITHDRAWAL',\
    'CASH_TRANSFER',\
    'CASH_ADJUSTMENT',\
    'CASH_REPLENISHMENT',\
    'CASH_COLLECTION',\
    'CASH_RETURN'\
);\
\
create type public.cash_operation_source as enum (\
    'TELLER',\
    'ATM',\
    'BRANCH',\
    'VAULT',\
    'ARMORED_CARRIER',\
    'BACK_OFFICE'\
);\
\
create type public.cash_operation_status as enum (\
    'CREATED',\
    'PENDING_VERIFICATION',\
    'PENDING_AUTHORIZATION',\
    'AUTHORIZED',\
    'PROCESSING',\
    'CASH_RECEIVED',\
    'CASH_DISPENSED',\
    'COMPLETED',\
    'REJECTED',\
    'FAILED',\
    'CANCELLED',\
    'REVERSED',\
    'DISPUTED'\
);\
\
create table if not exists public.cash_operations (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    operation_type public.cash_operation_type not null,\
\
    source public.cash_operation_source not null,\
\
    status public.cash_operation_status not null\
        default 'CREATED',\
\
    customer_id uuid\
        references public.customers(id)\
        on delete restrict,\
\
    account_id uuid\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    branch_id uuid,\
\
    teller_id uuid,\
\
    cash_drawer_id uuid,\
\
    currency char(3) not null,\
\
    amount numeric(20, 4) not null\
        check (amount \u003e 0),\
\
    fee_amount numeric(20, 4) not null\
        default 0\
        check (fee_amount \u003e= 0),\
\
    reference text not null unique,\
\
    idempotency_key text,\
\
    external_reference text,\
\
    purpose text,\
\
    notes text,\
\
    metadata jsonb not null\
        default '{}'::jsonb,\
\
    created_at timestamptz not null\
        default now(),\
\
    authorized_at timestamptz,\
\
    cash_received_at timestamptz,\
\
    cash_dispensed_at timestamptz,\
\
    completed_at timestamptz,\
\
    failed_at timestamptz,\
\
    cancelled_at timestamptz,\
\
    reversed_at timestamptz,\
\
    created_by uuid,\
\
    authorized_by uuid,\
\
    completed_by uuid,\
\
    updated_at timestamptz not null\
        default now()\
);\
\
create index cash_operations_customer_idx\
on public.cash_operations(customer_id);\
\
create index cash_operations_account_idx\
on public.cash_operations(account_id);\
\
create index cash_operations_branch_idx\
on public.cash_operations(branch_id);\
\
create index cash_operations_teller_idx\
on public.cash_operations(teller_id);\
\
create index cash_operations_status_idx\
on public.cash_operations(status);\
\
create index cash_operations_created_idx\
on public.cash_operations(created_at);\
\
create unique index cash_operations_idempotency_idx\
on public.cash_operations(idempotency_key)\
where idempotency_key is not null;\
```\
\
---\
\
# 25.5 — DENOMINATIONS\
\
A cash transaction should be capable of recording the actual notes received or dispensed.\
\
Create:\
\
```text\
supabase/migrations/057_cash_denominations.sql\
```\
\
```sql\
create type public.cash_denomination_direction as enum (\
    'RECEIVED',\
    'DISPENSED'\
);\
\
create table if not exists public.cash_denominations (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    cash_operation_id uuid not null\
        references public.cash_operations(id)\
        on delete restrict,\
\
    currency char(3) not null,\
\
    denomination numeric(20, 4) not null\
        check (denomination \u003e 0),\
\
    quantity integer not null\
        check (quantity \u003e 0),\
\
    direction public.cash_denomination_direction not null,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create index cash_denominations_operation_idx\
on public.cash_denominations(cash_operation_id);\
```\
\
For example:\
\
```text\
USD 100 × 5\
USD 50  × 2\
USD 20  × 3\
```\
\
The system calculates:\
\
```text\
500\
+100\
+60\
----\
660\
```\
\
The denomination total must equal the operation amount.\
\
---\
\
# 25.6 — CASH DRAWERS\
\
Each teller should operate against a specific cash drawer.\
\
Create:\
\
```text\
supabase/migrations/058_cash_drawers.sql\
```\
\
```sql\
create type public.cash_drawer_status as enum (\
    'OPEN',\
    'CLOSED',\
    'SUSPENDED',\
    'RECONCILIATION_REQUIRED'\
);\
\
create table if not exists public.cash_drawers (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    branch_id uuid not null,\
\
    assigned_staff_id uuid,\
\
    drawer_number text not null,\
\
    currency char(3) not null,\
\
    status public.cash_drawer_status not null\
        default 'CLOSED',\
\
    opening_balance numeric(20,4) not null\
        default 0,\
\
    expected_balance numeric(20,4) not null\
        default 0,\
\
    actual_balance numeric(20,4),\
\
    opened_at timestamptz,\
\
    closed_at timestamptz,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    unique(branch_id, drawer_number, currency)\
);\
```\
\
The expected balance is calculated from recorded cash movements.\
\
---\
\
# 25.7 — CASH SESSIONS\
\
A teller needs an explicit session.\
\
```text\
supabase/migrations/059_cash_sessions.sql\
```\
\
```sql\
create type public.cash_session_status as enum (\
    'OPEN',\
    'SUSPENDED',\
    'CLOSING',\
    'CLOSED',\
    'RECONCILIATION_REQUIRED'\
);\
\
create table if not exists public.cash_sessions (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    drawer_id uuid not null\
        references public.cash_drawers(id)\
        on delete restrict,\
\
    staff_id uuid not null,\
\
    status public.cash_session_status not null\
        default 'OPEN',\
\
    opening_balance numeric(20,4) not null,\
\
    expected_balance numeric(20,4) not null,\
\
    actual_balance numeric(20,4),\
\
    variance numeric(20,4),\
\
    opened_at timestamptz not null\
        default now(),\
\
    closed_at timestamptz\
);\
```\
\
A teller should not perform cash operations unless:\
\
```text\
authenticated\
+\
authorized\
+\
active cash session\
+\
assigned drawer\
```\
\
---\
\
# 25.8 — DEPOSIT ACCOUNTING\
\
A customer cash deposit is fundamentally:\
\
```text\
DR Bank Cash\
CR Customer Deposit Liability\
```\
\
Example:\
\
Customer deposits ₦100,000 cash.\
\
```text\
Debit:\
Cash on Hand                  ₦100,000\
\
Credit:\
Customer Deposit Liability   ₦100,000\
```\
\
The customer balance increases by ₦100,000.\
\
The bank's physical cash position also increases by ₦100,000.\
\
---\
\
# 25.9 — WITHDRAWAL ACCOUNTING\
\
Customer withdraws ₦100,000:\
\
```text\
Debit:\
Customer Deposit Liability   ₦100,000\
\
Credit:\
Cash on Hand                  ₦100,000\
```\
\
The customer balance decreases.\
\
The physical cash position decreases.\
\
---\
\
# 25.10 — CASH LEDGER ACCOUNTS\
\
The existing ledger should be extended with physical cash accounts.\
\
Create:\
\
```text\
supabase/migrations/060_cash_ledger_accounts.sql\
```\
\
Example system accounts:\
\
```sql\
insert into public.ledger_accounts (\
    code,\
    name,\
    account_type,\
    currency,\
    is_active\
)\
values\
(\
    '101000',\
    'Cash - Branch Main',\
    'ASSET',\
    'NGN',\
    true\
),\
(\
    '101100',\
    'Cash - Teller',\
    'ASSET',\
    'NGN',\
    true\
),\
(\
    '101200',\
    'Cash - ATM',\
    'ASSET',\
    'NGN',\
    true\
),\
(\
    '101300',\
    'Cash - Vault',\
    'ASSET',\
    'NGN',\
    true\
)\
on conflict (code) do nothing;\
```\
\
For a production system, the exact chart of accounts should be configured according to the institution's accounting requirements.\
\
---\
\
# 25.11 — DEPOSIT WORKFLOW\
\
Customer deposits cash:\
\
```text\
POST /api/cash/deposits\
```\
\
Pipeline:\
\
```text\
Request\
 ↓\
Authenticate\
 ↓\
Authorize\
 ↓\
Validate account\
 ↓\
Validate ownership\
 ↓\
Validate account status\
 ↓\
Validate currency\
 ↓\
Validate amount\
 ↓\
Check cash limits\
 ↓\
Check AML/risk rules\
 ↓\
Check teller session\
 ↓\
Create operation\
 ↓\
Record denominations\
 ↓\
Verify denomination total\
 ↓\
Receive physical cash\
 ↓\
Lock relevant records\
 ↓\
Post ledger journal\
 ↓\
Update balance projection\
 ↓\
Mark operation COMPLETED\
 ↓\
Audit event\
 ↓\
Outbox event\
 ↓\
Receipt/notification\
```\
\
---\
\
# 25.12 — DEPOSIT APPLICATION SERVICE\
\
Create:\
\
```text\
src/application/cash/deposit-cash.ts\
```\
\
```ts\
import { Money } from \"@/domain/money/money\";\
\
export type DepositCashRequest = {\
  customerId: string;\
  accountId: string;\
  branchId: string;\
  tellerId: string;\
  drawerId: string;\
  sessionId: string;\
  amount: Money;\
  currency: string;\
  idempotencyKey: string;\
  denominations: Array\u003c{\
    denomination: Money;\
    quantity: number;\
  }\u003e;\
  purpose?: string;\
};\
\
export type DepositCashResult = {\
  operationId: string;\
  reference: string;\
  status: \"COMPLETED\" | \"PENDING_VERIFICATION\";\
  journalId?: string;\
};\
```\
\
Service:\
\
```ts\
export async function depositCash(\
  request: DepositCashRequest\
): Promise\u003cDepositCashResult\u003e {\
  /*\
   * 1. Authenticate caller.\
   * 2. Verify teller permission.\
   * 3. Verify active cash session.\
   * 4. Verify account ownership.\
   * 5. Verify account status.\
   * 6. Validate currency.\
   * 7. Validate amount.\
   * 8. Validate denomination total.\
   * 9. Validate cash limits.\
   * 10. Apply risk/AML rules.\
   * 11. Enforce idempotency.\
   * 12. Create cash operation.\
   * 13. Record denominations.\
   * 14. Atomically post ledger.\
   * 15. Update account balance projection.\
   * 16. Complete operation.\
   * 17. Write audit event.\
   * 18. Publish outbox event.\
   */\
\
  throw new Error(\"IMPLEMENTATION_REQUIRED\");\
}\
```\
\
The important point is that the service should orchestrate the workflow; the database transaction must guarantee atomicity.\
\
---\
\
# 25.13 — WITHDRAWAL WORKFLOW\
\
Withdrawal is more sensitive because money leaves the bank's physical cash position.\
\
```text\
POST /api/cash/withdrawals\
```\
\
Pipeline:\
\
```text\
Request\
 ↓\
Authenticate\
 ↓\
Authorize\
 ↓\
Verify account ownership\
 ↓\
Verify account status\
 ↓\
Check restrictions\
 ↓\
Check available balance\
 ↓\
Check withdrawal limit\
 ↓\
Check cash availability\
 ↓\
Check risk/fraud\
 ↓\
Step-up authentication if required\
 ↓\
Create authorization\
 ↓\
Place account hold\
 ↓\
Approve withdrawal\
 ↓\
Teller prepares cash\
 ↓\
Cash counted\
 ↓\
Customer receives cash\
 ↓\
Confirm cash dispensed\
 ↓\
Capture hold\
 ↓\
Post ledger\
 ↓\
Complete\
 ↓\
Audit\
 ↓\
Notification\
```\
\
---\
\
# 25.14 — WITHDRAWAL HOLD\
\
This should integrate directly with the existing hold system.\
\
Suppose:\
\
```text\
Available balance: ₦500,000\
Withdrawal: ₦100,000\
```\
\
Before cash is dispensed:\
\
```text\
Available: ₦500,000\
Held:      ₦100,000\
Spendable: ₦400,000\
```\
\
After successful withdrawal:\
\
```text\
Available: ₦400,000\
Held:      ₦0\
```\
\
Then the ledger records:\
\
```text\
DR Customer Deposit Liability ₦100,000\
CR Cash - Teller              ₦100,000\
```\
\
If the withdrawal fails before cash is dispensed:\
\
```text\
Hold released\
No completed withdrawal\
No customer debit\
No cash reduction\
```\
\
That distinction is critical.\
\
---\
\
# 25.15 — WITHDRAWAL DATABASE\
\
Create:\
\
```text\
supabase/migrations/061_cash_withdrawal_details.sql\
```\
\
```sql\
create table if not exists public.cash_withdrawal_details (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    cash_operation_id uuid not null\
        references public.cash_operations(id)\
        on delete restrict,\
\
    hold_id uuid\
        references public.account_holds(id)\
        on delete restrict,\
\
    authentication_method text,\
\
    authorization_code text,\
\
    cash_dispensed boolean not null\
        default false,\
\
    customer_confirmed boolean not null\
        default false,\
\
    created_at timestamptz not null\
        default now(),\
\
    dispensed_at timestamptz,\
\
    confirmed_at timestamptz\
);\
\
create unique index cash_withdrawal_details_operation_idx\
on public.cash_withdrawal_details(cash_operation_id);\
```\
\
Do **not** store:\
\
```text\
PIN\
CVV\
full card credentials\
OTP\
authentication secrets\
```\
\
---\
\
# 25.16 — TELLER AUTHORIZATION\
\
Create explicit permissions:\
\
```text\
cash.deposit.create\
cash.deposit.verify\
cash.withdrawal.create\
cash.withdrawal.authorize\
cash.withdrawal.complete\
cash.drawer.open\
cash.drawer.close\
cash.drawer.reconcile\
cash.adjustment.create\
cash.adjustment.approve\
cash.vault.transfer\
```\
\
Separate permissions where possible.\
\
For example:\
\
```text\
Teller:\
cash.deposit.create\
cash.withdrawal.create\
\
Senior Teller:\
cash.deposit.verify\
cash.withdrawal.authorize\
\
Branch Manager:\
cash.adjustment.approve\
cash.drawer.reconcile\
```\
\
This supports separation of duties.\
\
---\
\
# 25.17 — DUAL CONTROL\
\
High-value cash operations may require dual authorization.\
\
Example:\
\
```text\
Withdrawal\
    │\
    ▼\
Amount ≤ teller threshold?\
    │\
 ┌──┴───┐\
YES     NO\
 │       │\
 ▼       ▼\
Teller   Second authorization\
          │\
          ▼\
       Branch officer\
```\
\
Never encode sensitive thresholds solely in frontend code.\
\
Use server-side policy:\
\
```ts\
export interface CashAuthorizationPolicy {\
  requiresDualControl(\
    operation: {\
      type: \"DEPOSIT\" | \"WITHDRAWAL\";\
      amount: Money;\
      currency: string;\
    }\
  ): boolean;\
}\
```\
\
---\
\
# 25.18 — CASH LIMITS\
\
Create:\
\
```text\
supabase/migrations/062_cash_limits.sql\
```\
\
```sql\
create table if not exists public.cash_limits (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    branch_id uuid,\
\
    staff_id uuid,\
\
    operation_type public.cash_operation_type not null,\
\
    currency char(3) not null,\
\
    per_transaction_limit numeric(20,4) not null\
        check (per_transaction_limit \u003e 0),\
\
    daily_limit numeric(20,4) not null\
        check (daily_limit \u003e 0),\
\
    monthly_limit numeric(20,4),\
\
    is_active boolean not null\
        default true,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
```\
\
Limits should be evaluated across:\
\
```text\
customer\
account\
card\
teller\
branch\
channel\
currency\
operation type\
risk profile\
```\
\
depending on policy.\
\
---\
\
# 25.19 — ATM CASH OPERATIONS\
\
The ATM is a separate cash source.\
\
Architecture:\
\
```text\
Customer\
   ↓\
Card\
   ↓\
ATM\
   ↓\
Card Authorization\
   ↓\
Withdrawal Authorization\
   ↓\
ATM Cash Module\
   ↓\
Dispense\
   ↓\
Provider/ATM Event\
   ↓\
Capture\
   ↓\
Ledger\
   ↓\
Reconciliation\
```\
\
The existing card withdrawal model becomes:\
\
```text\
CARD\
 ↓\
ATM AUTHORIZATION\
 ↓\
CASH WITHDRAWAL\
 ↓\
DISPENSE\
 ↓\
CAPTURE\
```\
\
---\
\
# 25.20 — ATM CASH INVENTORY\
\
Create:\
\
```text\
supabase/migrations/063_atm_cash_inventory.sql\
```\
\
```sql\
create table if not exists public.atm_cash_inventory (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    atm_id uuid not null,\
\
    currency char(3) not null,\
\
    denomination numeric(20,4) not null\
        check (denomination \u003e 0),\
\
    quantity integer not null\
        default 0\
        check (quantity \u003e= 0),\
\
    reserved_quantity integer not null\
        default 0\
        check (reserved_quantity \u003e= 0),\
\
    updated_at timestamptz not null\
        default now(),\
\
    unique(atm_id, currency, denomination)\
);\
```\
\
Available ATM cash:\
\
```text\
available =\
quantity - reserved_quantity\
```\
\
Never dispense based on an unconstrained application-level calculation.\
\
Inventory updates need database concurrency control.\
\
---\
\
# 25.21 — ATM DISPENSE FAILURE\
\
This is one of the most important failure cases.\
\
Customer requests:\
\
```text\
₦100,000\
```\
\
Authorization succeeds.\
\
ATM attempts dispensing.\
\
But only:\
\
```text\
₦60,000\
```\
\
is physically dispensed.\
\
The system must **not** automatically treat this as a successful ₦100,000 withdrawal.\
\
Instead:\
\
```text\
Authorized amount\
      ↓\
Actual dispensed amount\
      ↓\
ATM evidence\
      ↓\
Exception/reconciliation\
```\
\
Possible state:\
\
```text\
DISPUTED\
```\
\
with an operational case.\
\
The final accounting depends on the verified dispense result.\
\
---\
\
# 25.22 — CASH RECONCILIATION\
\
Every cash location needs reconciliation.\
\
For a teller:\
\
```text\
Opening cash\
+ Deposits received\
+ Cash transfers in\
+ Cash adjustments in\
- Withdrawals paid\
- Cash transfers out\
- Cash collections\
± approved adjustments\
=\
Expected closing cash\
```\
\
Then:\
\
```text\
Expected cash\
vs\
Physical cash\
```\
\
Example:\
\
```text\
Expected:  ₦5,250,000\
Actual:    ₦5,245,000\
Variance: -₦5,000\
```\
\
This becomes:\
\
```text\
RECONCILIATION_REQUIRED\
```\
\
It should not simply be edited away.\
\
---\
\
# 25.23 — CASH RECONCILIATION TABLE\
\
Create:\
\
```text\
supabase/migrations/064_cash_reconciliation.sql\
```\
\
```sql\
create type public.cash_reconciliation_status as enum (\
    'OPEN',\
    'COUNTING',\
    'VARIANCE_FOUND',\
    'UNDER_REVIEW',\
    'APPROVED',\
    'RESOLVED',\
    'CLOSED'\
);\
\
create table if not exists public.cash_reconciliations (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    drawer_id uuid\
        references public.cash_drawers(id)\
        on delete restrict,\
\
    session_id uuid\
        references public.cash_sessions(id)\
        on delete restrict,\
\
    currency char(3) not null,\
\
    expected_amount numeric(20,4) not null,\
\
    actual_amount numeric(20,4),\
\
    variance numeric(20,4),\
\
    status public.cash_reconciliation_status not null\
        default 'OPEN',\
\
    counted_by uuid,\
\
    reviewed_by uuid,\
\
    approved_by uuid,\
\
    notes text,\
\
    created_at timestamptz not null\
        default now(),\
\
    counted_at timestamptz,\
\
    resolved_at timestamptz\
);\
```\
\
---\
\
# 25.24 — RECONCILIATION MUST NOT ALTER HISTORY\
\
Suppose:\
\
```text\
Expected = ₦1,000,000\
Actual   = ₦999,500\
```\
\
Do not change the original withdrawals/deposits to make the numbers match.\
\
Instead:\
\
```text\
Variance detected\
       ↓\
Exception created\
       ↓\
Investigation\
       ↓\
Evidence\
       ↓\
Approval\
       ↓\
Accounting adjustment if justified\
       ↓\
Audit event\
```\
\
If an accounting adjustment is required, create a new balanced journal.\
\
---\
\
# 25.25 — CASH ADJUSTMENTS\
\
Create:\
\
```text\
supabase/migrations/065_cash_adjustments.sql\
```\
\
```sql\
create type public.cash_adjustment_reason as enum (\
    'COUNTING_ERROR',\
    'SHORTAGE',\
    'OVERAGE',\
    'DAMAGED_CASH',\
    'COUNTERFEIT_SUSPECTED',\
    'SYSTEM_ERROR',\
    'RECONCILIATION_CORRECTION',\
    'OTHER'\
);\
\
create table if not exists public.cash_adjustments (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    drawer_id uuid not null\
        references public.cash_drawers(id)\
        on delete restrict,\
\
    reconciliation_id uuid\
        references public.cash_reconciliations(id)\
        on delete restrict,\
\
    amount numeric(20,4) not null\
        check (amount \u003c\u003e 0),\
\
    currency char(3) not null,\
\
    reason public.cash_adjustment_reason not null,\
\
    explanation text not null,\
\
    status text not null\
        default 'PENDING_APPROVAL',\
\
    requested_by uuid not null,\
\
    approved_by uuid,\
\
    journal_id uuid,\
\
    created_at timestamptz not null\
        default now(),\
\
    approved_at timestamptz\
);\
```\
\
An adjustment should require:\
\
```text\
reason\
+\
explanation\
+\
actor\
+\
review\
+\
approval\
+\
journal\
+\
audit\
```\
\
---\
\
# 25.26 — CASH TRANSFERS\
\
Physical cash also moves between locations.\
\
Examples:\
\
```text\
Vault → Teller\
Teller → Vault\
Vault → ATM\
ATM → Vault\
Branch A → Branch B\
```\
\
These should not modify customer balances.\
\
For example:\
\
```text\
Branch Vault\
      ↓\
Teller Drawer\
```\
\
Accounting:\
\
```text\
DR Cash - Teller\
CR Cash - Vault\
```\
\
Total bank cash remains unchanged.\
\
---\
\
# 25.27 — CASH TRANSFER STATES\
\
```text\
REQUESTED\
   ↓\
APPROVED\
   ↓\
PREPARING\
   ↓\
IN_TRANSIT\
   ↓\
RECEIVED\
   ↓\
VERIFIED\
   ↓\
COMPLETED\
```\
\
For high-risk movements:\
\
```text\
REQUESTOR ≠ APPROVER ≠ RECEIVER\
```\
\
where operational policy requires separation.\
\
---\
\
# 25.28 — PHYSICAL CASH CHAIN OF CUSTODY\
\
Add:\
\
```text\
supabase/migrations/066_cash_chain_of_custody.sql\
```\
\
```sql\
create table if not exists public.cash_chain_events (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    cash_operation_id uuid\
        references public.cash_operations(id)\
        on delete restrict,\
\
    event_type text not null,\
\
    from_location text,\
\
    to_location text,\
\
    actor_id uuid,\
\
    reference text,\
\
    metadata jsonb not null\
        default '{}'::jsonb,\
\
    created_at timestamptz not null\
        default now()\
);\
```\
\
This allows the bank to reconstruct:\
\
```text\
Vault\
 ↓\
Cash bag #123\
 ↓\
Branch\
 ↓\
Teller\
 ↓\
Customer\
```\
\
or:\
\
```text\
Vault\
 ↓\
ATM\
 ↓\
Customer withdrawal\
```\
\
---\
\
# 25.29 — API STRUCTURE\
\
Add:\
\
```text\
src/app/api/cash/\
├── deposits/\
│   ├── route.ts\
│   └── [operationId]/\
│       ├── route.ts\
│       ├── verify/\
│       ├── complete/\
│       └── cancel/\
│\
├── withdrawals/\
│   ├── route.ts\
│   └── [operationId]/\
│       ├── route.ts\
│       ├── authorize/\
│       ├── dispense/\
│       ├── complete/\
│       ├── cancel/\
│       └── reverse/\
│\
├── operations/\
│   ├── route.ts\
│   └── [operationId]/route.ts\
│\
├── drawers/\
│   ├── route.ts\
│   └── [drawerId]/\
│       ├── open/\
│       ├── close/\
│       ├── reconcile/\
│       └── balance/\
│\
├── sessions/\
│   ├── route.ts\
│   └── [sessionId]/\
│       ├── suspend/\
│       ├── resume/\
│       └── close/\
│\
├── transfers/\
│   ├── route.ts\
│   └── [transferId]/\
│       ├── approve/\
│       ├── receive/\
│       └── complete/\
│\
├── reconciliation/\
│   ├── route.ts\
│   └── [reconciliationId]/\
│       ├── count/\
│       ├── review/\
│       ├── approve/\
│       └── resolve/\
│\
└── adjustments/\
    ├── route.ts\
    └── [adjustmentId]/\
        ├── approve/\
        └── reject/\
```\
\
---\
\
# 25.30 — CUSTOMER DEPOSIT UI\
\
Customer-facing:\
\
```text\
Dashboard\
   ↓\
Deposit\
   ↓\
Cash Deposit\
   ↓\
Select Account\
   ↓\
Amount\
   ↓\
Currency\
   ↓\
Purpose\
   ↓\
Review\
   ↓\
Confirmation\
```\
\
For branch deposits, the customer should receive:\
\
```text\
Deposit reference\
Amount\
Currency\
Account\
Date/time\
Branch\
Teller/transaction reference\
Status\
```\
\
Do not expose unnecessary internal staff information.\
\
---\
\
# 25.31 — TELLER UI\
\
Add:\
\
```text\
src/app/admin/cash/\
├── dashboard/\
├── deposits/\
├── withdrawals/\
├── drawers/\
├── sessions/\
├── transfers/\
├── reconciliation/\
├── adjustments/\
├── vault/\
├── atm/\
└── reports/\
```\
\
Teller dashboard:\
\
```text\
┌──────────────────────────────────────┐\
│ CASH OPERATIONS                      │\
├──────────────────────────────────────┤\
│ Drawer: T-04                         │\
│ Session: OPEN                        │\
│ Currency: NGN                         │\
│ Expected Cash: ₦2,450,000            │\
├──────────────────────────────────────┤\
│ Today's Deposits      ₦8,420,000      │\
│ Today's Withdrawals   ₦5,100,000      │\
│ Transfers In          ₦1,000,000      │\
│ Transfers Out           ₦500,000      │\
├──────────────────────────────────────┤\
│ Pending Verification:  3             │\
│ Pending Authorization: 2              │\
│ Exceptions:            1              │\
└──────────────────────────────────────┘\
```\
\
---\
\
# 25.32 — TELLER DEPOSIT SCREEN\
\
```text\
Customer\
Account\
Currency\
Amount\
\
Denominations\
────────────────────\
₦1,000 × 20\
₦500   × 10\
₦200   × 5\
\
Calculated total:\
₦25,000\
\
Entered amount:\
₦25,000\
\
✓ Amount matches\
```\
\
The server recalculates the total.\
\
Never trust:\
\
```ts\
clientCalculatedTotal\
```\
\
for financial accounting.\
\
---\
\
# 25.33 — WITHDRAWAL SCREEN\
\
```text\
Customer\
Account\
Available Balance\
\
Withdrawal Amount\
Cash Denominations\
\
Authentication\
Authorization\
\
[ AUTHORIZE ]\
\
Cash Dispensed\
\
[ CONFIRM DISPENSE ]\
```\
\
For high-risk transactions:\
\
```text\
Additional authorization required\
```\
\
rather than allowing the teller to bypass policy.\
\
---\
\
# 25.34 — CASH FEATURE TREE\
\
Add:\
\
```text\
src/features/cash/\
├── components/\
│   ├── cash-operation-list.tsx\
│   ├── cash-operation-details.tsx\
│   ├── deposit-form.tsx\
│   ├── withdrawal-form.tsx\
│   ├── denomination-entry.tsx\
│   ├── cash-drawer.tsx\
│   ├── cash-session.tsx\
│   ├── cash-transfer.tsx\
│   ├── reconciliation.tsx\
│   ├── variance-review.tsx\
│   ├── adjustment-form.tsx\
│   ├── atm-inventory.tsx\
│   └── cash-receipt.tsx\
│\
├── actions/\
│   ├── create-deposit.ts\
│   ├── verify-deposit.ts\
│   ├── complete-deposit.ts\
│   ├── create-withdrawal.ts\
│   ├── authorize-withdrawal.ts\
│   ├── dispense-withdrawal.ts\
│   ├── complete-withdrawal.ts\
│   ├── open-drawer.ts\
│   ├── close-drawer.ts\
│   ├── reconcile-drawer.ts\
│   ├── create-cash-transfer.ts\
│   └── create-adjustment.ts\
│\
├── queries/\
│   ├── get-cash-operation.ts\
│   ├── list-cash-operations.ts\
│   ├── get-drawer.ts\
│   ├── get-session.ts\
│   ├── get-cash-balance.ts\
│   └── get-reconciliation.ts\
│\
├── services/\
│   ├── cash-service.ts\
│   ├── deposit-service.ts\
│   ├── withdrawal-service.ts\
│   ├── drawer-service.ts\
│   ├── session-service.ts\
│   ├── cash-transfer-service.ts\
│   ├── reconciliation-service.ts\
│   └── cash-limit-service.ts\
│\
├── repositories/\
│   ├── cash-operation-repository.ts\
│   ├── cash-drawer-repository.ts\
│   ├── cash-session-repository.ts\
│   ├── cash-reconciliation-repository.ts\
│   └── cash-adjustment-repository.ts\
│\
├── workflows/\
│   ├── deposit-cash.ts\
│   ├── withdraw-cash.ts\
│   ├── open-cash-session.ts\
│   ├── close-cash-session.ts\
│   ├── transfer-cash.ts\
│   └── reconcile-cash.ts\
│\
├── schemas/\
│   ├── deposit-schema.ts\
│   ├── withdrawal-schema.ts\
│   ├── denomination-schema.ts\
│   ├── transfer-schema.ts\
│   └── adjustment-schema.ts\
│\
└── types/\
    ├── cash-operation.ts\
    ├── cash-drawer.ts\
    ├── cash-session.ts\
    └── reconciliation.ts\
```\
\
---\
\
# 25.35 — CASH AUDIT EVENTS\
\
Add these event types:\
\
```text\
CASH_DEPOSIT_CREATED\
CASH_DEPOSIT_VERIFIED\
CASH_DEPOSIT_COMPLETED\
\
CASH_WITHDRAWAL_CREATED\
CASH_WITHDRAWAL_AUTHORIZED\
CASH_WITHDRAWAL_DISPENSED\
CASH_WITHDRAWAL_COMPLETED\
CASH_WITHDRAWAL_FAILED\
CASH_WITHDRAWAL_REVERSED\
\
CASH_DRAWER_OPENED\
CASH_DRAWER_CLOSED\
CASH_SESSION_OPENED\
CASH_SESSION_CLOSED\
\
CASH_TRANSFER_CREATED\
CASH_TRANSFER_APPROVED\
CASH_TRANSFER_RECEIVED\
CASH_TRANSFER_COMPLETED\
\
CASH_RECONCILIATION_STARTED\
CASH_VARIANCE_DETECTED\
CASH_ADJUSTMENT_CREATED\
CASH_ADJUSTMENT_APPROVED\
\
ATM_CASH_LOW\
ATM_CASH_REPLENISHED\
ATM_DISPENSE_EXCEPTION\
```\
\
---\
\
# 25.36 — CRITICAL SECURITY RULE\
\
Never allow this:\
\
```text\
POST /api/cash/deposits\
\
{\
  \"accountId\": \"...\",\
  \"amount\": 100000\
}\
```\
\
to directly execute:\
\
```text\
UPDATE account_balances\
SET available_balance = available_balance + 100000\
```\
\
That bypasses the financial architecture.\
\
Instead:\
\
```text\
cash operation\
      ↓\
validation\
      ↓\
physical cash confirmation\
      ↓\
ledger journal\
      ↓\
balance projection\
```\
\
The projection follows the ledger.\
\
---\
\
# 25.37 — DEPOSIT JOURNAL EXAMPLE\
\
Customer deposits:\
\
```text\
₦250,000\
```\
\
Ledger:\
\
```text\
Journal: CASH-DEP-20260922-00001\
\
DR 101100 Cash - Teller              ₦250,000\
CR Customer Deposit Liability        ₦250,000\
```\
\
Balance:\
\
```text\
Before: ₦500,000\
Deposit: ₦250,000\
After:  ₦750,000\
```\
\
---\
\
# 25.38 — WITHDRAWAL JOURNAL EXAMPLE\
\
Customer withdraws:\
\
```text\
₦100,000\
```\
\
Ledger:\
\
```text\
Journal: CASH-WDL-20260922-00001\
\
DR Customer Deposit Liability        ₦100,000\
CR 101100 Cash - Teller              ₦100,000\
```\
\
Customer:\
\
```text\
Before: ₦750,000\
Withdraw: ₦100,000\
After: ₦650,000\
```\
\
Bank cash:\
\
```text\
Before: ₦2,500,000\
Withdrawal: ₦100,000\
After: ₦2,400,000\
```\
\
---\
\
# 25.39 — FEE HANDLING\
\
Suppose:\
\
```text\
Withdrawal: ₦100,000\
Fee: ₦500\
```\
\
Customer pays ₦100,500 in total.\
\
Journal:\
\
```text\
DR Customer Deposit Liability       ₦100,500\
CR Cash - Teller                    ₦100,000\
CR Cash Withdrawal Fee Revenue          ₦500\
```\
\
Total:\
\
```text\
Debit  = ₦100,500\
Credit = ₦100,500\
```\
\
Balanced.\
\
---\
\
# 25.40 — CONCURRENCY REQUIREMENT\
\
Two simultaneous withdrawals:\
\
```text\
Balance = ₦100,000\
\
Request A = ₦80,000\
Request B = ₦80,000\
```\
\
Both cannot succeed.\
\
The database must serialize the balance/hold decision.\
\
Expected:\
\
```text\
Request A → success\
Request B → insufficient funds\
```\
\
or the reverse.\
\
Never:\
\
```text\
A reads ₦100k\
B reads ₦100k\
A withdraws ₦80k\
B withdraws ₦80k\
```\
\
That is a double-spend vulnerability.\
\
---\
\
# 25.41 — IDEMPOTENCY\
\
Suppose the teller clicks **Complete Deposit** twice.\
\
The system must not create:\
\
```text\
₦100,000\
+\
₦100,000\
```\
\
from one physical deposit.\
\
Instead:\
\
```text\
same idempotency key\
       ↓\
existing operation\
       ↓\
return original result\
```\
\
This applies to:\
\
```text\
deposit\
withdrawal\
cash transfer\
drawer opening\
reconciliation\
adjustment\
ATM dispense completion\
```\
\
where applicable.\
\
---\
\
# 25.42 — 
