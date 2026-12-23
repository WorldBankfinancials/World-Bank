# PHASE 21 — THE WORLD BANK DOUBLE-ENTRY LEDGER ENGINE

PHASE 21 — THE WORLD BANK DOUBLE-ENTRY LEDGER ENGINE\
\
This phase replaces the preliminary balance movement with the **actual accounting control plane**.\
\
The key rule is:\
\
\u003e **No financial feature is allowed to invent its own balance logic.**\
\
Transfers, deposits, withdrawals, payments, fees, interest, refunds, reversals, loans, cards, FX, and investments will eventually all call the same ledger engine.\
\
---\
\
## 21.1 — Final financial architecture\
\
```text\
Customer Action\
      │\
      ▼\
Application Use Case\
      │\
      ├── Authentication\
      ├── Authorization\
      ├── Validation\
      ├── Idempotency\
      ├── Limits\
      └── Risk\
      │\
      ▼\
Financial Service\
      │\
      ▼\
Database Transaction\
      │\
      ├── Lock required accounts\
      │\
      ├── Create transaction\
      │\
      ├── Create journal\
      │\
      ├── Create ledger entries\
      │\
      ├── Update balance projection\
      │\
      ├── Create audit event\
      │\
      └── Create outbox event\
      │\
      ▼\
COMMIT\
      │\
      ├──────────────┐\
      ▼              ▼\
Provider          Notification\
      │\
      ▼\
Webhook\
      │\
      ▼\
Settlement\
      │\
      ▼\
Reconciliation\
```\
\
The ledger is the financial source of truth.\
\
---\
\
# 21.2 — Ledger account mapping\
\
A customer bank account needs a corresponding accounting ledger account.\
\
Create:\
\
```text\
supabase/migrations/\
015_account_ledger_mapping.sql\
```\
\
```sql\
create table if not exists public.account_ledger_mappings (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    bank_account_id uuid not null unique\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    ledger_account_id uuid not null unique\
        references public.ledger_accounts(id)\
        on delete restrict,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create index if not exists\
account_ledger_mappings_bank_account_idx\
on public.account_ledger_mappings(bank_account_id);\
\
create index if not exists\
account_ledger_mappings_ledger_account_idx\
on public.account_ledger_mappings(ledger_account_id);\
```\
\
Now:\
\
```text\
bank_accounts.id\
       │\
       ▼\
account_ledger_mappings\
       │\
       ▼\
ledger_accounts.id\
```\
\
---\
\
# 21.3 — Ledger account hierarchy\
\
A real bank needs more than one generic ledger account.\
\
We establish:\
\
```text\
ASSETS\
├── Cash\
├── Settlement Accounts\
├── Provider Receivables\
└── Loan Receivables\
\
LIABILITIES\
├── Customer Deposits\
├── Customer Wallet Balances\
├── Card Settlement Payables\
└── Other Customer Liabilities\
\
EQUITY\
├── Share Capital\
└── Retained Earnings\
\
REVENUE\
├── Transfer Fees\
├── Card Fees\
├── FX Revenue\
├── Loan Interest Revenue\
└── Other Fees\
\
EXPENSE\
├── Provider Fees\
├── Interest Expense\
├── Operating Expenses\
└── Other Expenses\
```\
\
For customer deposits:\
\
```text\
Bank's accounting view:\
\
Customer deposit\
=\
BANK LIABILITY\
\
Customer's account balance\
=\
amount the bank owes customer\
```\
\
That distinction becomes important when posting debits and credits.\
\
---\
\
# 21.4 — Ledger account seed\
\
Add:\
\
```text\
supabase/migrations/\
016_system_ledger_accounts.sql\
```\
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
\
-- Assets\
(\
    '100000',\
    'Cash - Main',\
    'ASSET',\
    null,\
    true\
),\
\
(\
    '110000',\
    'Settlement Receivables',\
    'ASSET',\
    null,\
    true\
),\
\
(\
    '120000',\
    'Provider Receivables',\
    'ASSET',\
    null,\
    true\
),\
\
(\
    '130000',\
    'Loan Receivables',\
    'ASSET',\
    null,\
    true\
),\
\
-- Liabilities\
(\
    '200000',\
    'Customer Deposits',\
    'LIABILITY',\
    null,\
    true\
),\
\
(\
    '210000',\
    'Customer Wallet Liabilities',\
    'LIABILITY',\
    null,\
    true\
),\
\
(\
    '220000',\
    'Card Settlement Payables',\
    'LIABILITY',\
    null,\
    true\
),\
\
-- Revenue\
(\
    '400000',\
    'Transfer Fee Revenue',\
    'REVENUE',\
    null,\
    true\
),\
\
(\
    '410000',\
    'Card Fee Revenue',\
    'REVENUE',\
    null,\
    true\
),\
\
(\
    '420000',\
    'FX Revenue',\
    'REVENUE',\
    null,\
    true\
),\
\
(\
    '430000',\
    'Loan Interest Revenue',\
    'REVENUE',\
    null,\
    true\
),\
\
-- Expenses\
(\
    '500000',\
    'Provider Fees',\
    'EXPENSE',\
    null,\
    true\
),\
\
(\
    '510000',\
    'Interest Expense',\
    'EXPENSE',\
    null,\
    true\
)\
\
on conflict (code)\
do nothing;\
```\
\
---\
\
# 21.5 — Why customer accounts need liability ledger accounts\
\
Suppose a customer deposits:\
\
```text\
₦100,000\
```\
\
From the bank's accounting perspective:\
\
```text\
Debit:\
Cash                    ₦100,000\
\
Credit:\
Customer Deposit        ₦100,000\
```\
\
Therefore:\
\
```text\
ASSET +100,000\
LIABILITY +100,000\
```\
\
Balanced:\
\
```text\
Debit = ₦100,000\
Credit = ₦100,000\
```\
\
If the customer transfers ₦30,000 to another customer:\
\
```text\
Debit:\
Customer A Deposit      ₦30,000\
\
Credit:\
Customer B Deposit      ₦30,000\
```\
\
The bank's total liability remains unchanged.\
\
---\
\
# 21.6 — Ledger posting request\
\
Create:\
\
```text\
src/domain/ledger/posting.ts\
```\
\
```ts\
import { Money } from \"@/domain/money/money\";\
\
export type LedgerPostingEntry = {\
  ledgerAccountId: string;\
  type: \"DEBIT\" | \"CREDIT\";\
  amount: Money;\
  description?: string;\
};\
\
export type LedgerPostingRequest = {\
  reference: string;\
  description: string;\
  sourceType: string;\
  sourceId?: string;\
  entries: LedgerPostingEntry[];\
};\
```\
\
---\
\
# 21.7 — Ledger validator\
\
Create:\
\
```text\
src/domain/ledger/validate-posting.ts\
```\
\
```ts\
import {\
  Money\
} from \"@/domain/money/money\";\
\
import type {\
  LedgerPostingRequest\
} from \"./posting\";\
\
export function validateLedgerPosting(\
  request: LedgerPostingRequest\
) {\
  if (!request.reference) {\
    throw new Error(\
      \"LEDGER_REFERENCE_REQUIRED\"\
    );\
  }\
\
  if (!request.description) {\
    throw new Error(\
      \"LEDGER_DESCRIPTION_REQUIRED\"\
    );\
  }\
\
  if (request.entries.length \u003c 2) {\
    throw new Error(\
      \"LEDGER_REQUIRES_TWO_OR_MORE_ENTRIES\"\
    );\
  }\
\
  const currencies = new Set(\
    request.entries.map(\
      entry =\u003e\
        entry.amount.currency\
    )\
  );\
\
  if (currencies.size !== 1) {\
    throw new Error(\
      \"LEDGER_CURRENCY_MISMATCH\"\
    );\
  }\
\
  const currency =\
    [...currencies][0];\
\
  let debits =\
    Money.zero(currency);\
\
  let credits =\
    Money.zero(currency);\
\
  for (const entry of request.entries) {\
    if (\
      !entry.amount.isPositive()\
    ) {\
      throw new Error(\
        \"LEDGER_AMOUNT_MUST_BE_POSITIVE\"\
      );\
    }\
\
    if (entry.type === \"DEBIT\") {\
      debits =\
        debits.add(\
          entry.amount\
        );\
    } else {\
      credits =\
        credits.add(\
          entry.amount\
        );\
    }\
  }\
\
  if (\
    debits.toString() !==\
    credits.toString()\
  ) {\
    throw new Error(\
      \"LEDGER_NOT_BALANCED\"\
    );\
  }\
\
  return {\
    currency,\
    totalDebits: debits,\
    totalCredits: credits\
  };\
}\
```\
\
---\
\
# 21.8 — PostgreSQL ledger integrity constraint\
\
Application code alone isn't enough.\
\
We also enforce balance at database level.\
\
Create:\
\
```text\
supabase/migrations/\
017_ledger_balance_validation.sql\
```\
\
```sql\
create or replace function public.validate_journal_balance(\
    p_journal_id uuid\
)\
returns boolean\
language plpgsql\
security definer\
set search_path = public\
as $$\
declare\
    v_debits numeric;\
    v_credits numeric;\
begin\
\
    select\
        coalesce(\
            sum(\
                case\
                    when entry_type = 'DEBIT'\
                    then amount\
                    else 0\
                end\
            ),\
            0\
        ),\
\
        coalesce(\
            sum(\
                case\
                    when entry_type = 'CREDIT'\
                    then amount\
                    else 0\
                end\
            ),\
            0\
        )\
\
    into\
        v_debits,\
        v_credits\
\
    from public.ledger_entries\
    where journal_id = p_journal_id;\
\
    return v_debits = v_credits;\
end;\
$$;\
```\
\
Later we will make the posting function itself atomic so an incomplete journal can never be committed.\
\
---\
\
# 21.9 — Atomic ledger posting function\
\
Create:\
\
```text\
supabase/migrations/\
018_post_ledger_journal.sql\
```\
\
```sql\
create or replace function public.post_ledger_journal(\
    p_reference text,\
    p_description text,\
    p_source_type text,\
    p_source_id uuid,\
    p_entries jsonb\
)\
returns uuid\
language plpgsql\
security definer\
set search_path = public\
as $$\
declare\
    v_journal_id uuid;\
    v_total_debits numeric := 0;\
    v_total_credits numeric := 0;\
\
    v_entry jsonb;\
    v_amount numeric;\
    v_entry_type text;\
    v_ledger_account_id uuid;\
    v_currency text;\
\
begin\
\
    if jsonb_array_length(\
        p_entries\
    ) \u003c 2 then\
\
        raise exception\
            using\
            message =\
                'A journal requires at least two entries';\
\
    end if;\
\
    /*\
     * Create journal.\
     */\
    insert into public.journals (\
        reference,\
        description,\
        source_type,\
        source_id\
    )\
    values (\
        p_reference,\
        p_description,\
        p_source_type,\
        p_source_id\
    )\
    returning id\
    into v_journal_id;\
\
    /*\
     * Validate and insert entries.\
     */\
    for v_entry in\
        select *\
        from jsonb_array_elements(\
            p_entries\
        )\
    loop\
\
        v_ledger_account_id :=\
            (v_entry -\u003e\u003e\
                'ledgerAccountId')::uuid;\
\
        v_entry_type :=\
            upper(\
                v_entry -\u003e\u003e\
                'type'\
            );\
\
        v_amount :=\
            (v_entry -\u003e\u003e\
                'amount')::numeric;\
\
        v_currency :=\
            upper(\
                v_entry -\u003e\u003e\
                'currency'\
            );\
\
        if v_amount \u003c= 0 then\
            raise exception\
                using\
                message =\
                    'Ledger amount must be positive';\
        end if;\
\
        if v_entry_type\
            not in (\
                'DEBIT',\
                'CREDIT'\
            ) then\
\
            raise exception\
                using\
                message =\
                    'Invalid ledger entry type';\
\
        end if;\
\
        if v_entry_type = 'DEBIT' then\
            v_total_debits :=\
                v_total_debits +\
                v_amount;\
        else\
            v_total_credits :=\
                v_total_credits +\
                v_amount;\
        end if;\
\
        insert into public.ledger_entries (\
            journal_id,\
            ledger_account_id,\
            entry_type,\
            amount,\
            currency,\
            description\
        )\
        values (\
            v_journal_id,\
            v_ledger_account_id,\
            v_entry_type::public.ledger_entry_type,\
            v_amount,\
            v_currency,\
            v_entry -\u003e\u003e\
                'description'\
        );\
\
    end loop;\
\
    /*\
     * The journal cannot commit unless\
     * total debit equals total credit.\
     */\
    if v_total_debits\
       \u003c\u003e v_total_credits then\
\
        raise exception\
            using\
            message = format(\
                'Unbalanced journal: debit=%s credit=%s',\
                v_total_debits,\
                v_total_credits\
            );\
\
    end if;\
\
    return v_journal_id;\
\
exception\
    when others then\
        raise;\
end;\
$$;\
```\
\
The entire RPC call executes inside PostgreSQL's transaction boundary.\
\
If the function throws:\
\
```text\
journal\
+\
ledger entries\
```\
\
are rolled back.\
\
---\
\
# 21.10 — Ledger service\
\
Create:\
\
```text\
src/services/ledger/ledger-service.ts\
```\
\
```ts\
import \"server-only\";\
\
import { createAdminSupabaseClient } from \"@/lib/supabase/admin\";\
\
import {\
  Money\
} from \"@/domain/money/money\";\
\
import {\
  validateLedgerPosting\
} from \"@/domain/ledger/validate-posting\";\
\
import type {\
  LedgerPostingRequest\
} from \"@/domain/ledger/posting\";\
\
export class LedgerService {\
  async post(\
    request: LedgerPostingRequest\
  ) {\
    validateLedgerPosting(\
      request\
    );\
\
    const supabase =\
      createAdminSupabaseClient();\
\
    const entries =\
      request.entries.map(\
        entry =\u003e ({\
          ledgerAccountId:\
            entry.ledgerAccountId,\
\
          type:\
            entry.type,\
\
          amount:\
            entry.amount.toString(),\
\
          currency:\
            entry.amount.currency,\
\
          description:\
            entry.description ?? null\
        })\
      );\
\
    const {\
      data,\
      error\
    } = await supabase.rpc(\
      \"post_ledger_journal\",\
      {\
        p_reference:\
          request.reference,\
\
        p_description:\
          request.description,\
\
        p_source_type:\
          request.sourceType,\
\
        p_source_id:\
          request.sourceId ?? null,\
\
        p_entries:\
          entries\
      }\
    );\
\
    if (error) {\
      throw error;\
    }\
\
    return {\
      journalId: data\
    };\
  }\
}\
```\
\
---\
\
# 21.11 — Important security rule for `LedgerService`\
\
Only trusted financial workflows should call this service.\
\
Do **not** expose an API such as:\
\
```text\
POST /api/ledger/post\
```\
\
where a browser can submit arbitrary:\
\
```json\
{\
  \"debitAccount\": \"...\",\
  \"creditAccount\": \"...\",\
  \"amount\": \"1000000\"\
}\
```\
\
Instead:\
\
```text\
Transfer Service\
     ↓\
Ledger Service\
```\
\
```text\
Payment Service\
     ↓\
Ledger Service\
```\
\
```text\
Loan Service\
     ↓\
Ledger Service\
```\
\
```text\
FX Service\
     ↓\
Ledger Service\
```\
\
The ledger is an internal financial primitive.\
\
---\
\
# 21.12 — Balance projection\
\
The ledger is authoritative, but customers need fast balances.\
\
Therefore we maintain a **balance projection**.\
\
Create:\
\
```text\
supabase/migrations/\
019_account_balance_projection.sql\
```\
\
```sql\
create table if not exists public.account_balances (\
    bank_account_id uuid primary key\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    ledger_balance numeric(24,8)\
        not null default 0,\
\
    available_balance numeric(24,8)\
        not null default 0,\
\
    pending_balance numeric(24,8)\
        not null default 0,\
\
    held_balance numeric(24,8)\
        not null default 0,\
\
    version bigint\
        not null default 0,\
\
    updated_at timestamptz\
        not null default now()\
);\
\
create index if not exists\
account_balances_updated_idx\
on public.account_balances(updated_at);\
```\
\
The relationship becomes:\
\
```text\
Ledger\
  │\
  │ authoritative financial history\
  ▼\
Account Balance Projection\
  │\
  ├── ledger_balance\
  ├── available_balance\
  ├── pending_balance\
  └── held_balance\
```\
\
---\
\
# 21.13 — Why projection exists\
\
Suppose an account has:\
\
```text\
100,000 transactions\
```\
\
We don't want every dashboard request to calculate:\
\
```text\
SUM(all historical ledger entries)\
```\
\
Instead:\
\
```text\
ledger entries\
       ↓\
balance projection\
       ↓\
dashboard\
```\
\
But if the projection is ever corrupted:\
\
```text\
ledger\
   ↓\
rebuild projection\
```\
\
This gives us a powerful integrity mechanism.\
\
---\
\
# 21.14 — Rebuild balance function\
\
Create:\
\
```text\
supabase/migrations/\
020_rebuild_account_balance.sql\
```\
\
```sql\
create or replace function public.rebuild_account_balance(\
    p_account_id uuid\
)\
returns void\
language plpgsql\
security definer\
set search_path = public\
as $$\
declare\
    v_ledger_account_id uuid;\
    v_currency char(3);\
    v_balance numeric;\
begin\
\
    select\
        alm.ledger_account_id,\
        ba.currency\
    into\
        v_ledger_account_id,\
        v_currency\
\
    from public.account_ledger_mappings alm\
\
    join public.bank_accounts ba\
        on ba.id =\
           alm.bank_account_id\
\
    where alm.bank_account_id =\
        p_account_id;\
\
    if v_ledger_account_id is null then\
\
        raise exception\
            using\
            message =\
                'Ledger mapping not found';\
\
    end if;\
\
    /*\
     * Customer deposit accounts are liability accounts.\
     *\
     * Credits increase the customer's balance.\
     * Debits decrease it.\
     */\
    select\
        coalesce(\
            sum(\
                case\
                    when entry_type = 'CREDIT'\
                    then amount\
\
                    when entry_type = 'DEBIT'\
                    then -amount\
\
                    else 0\
                end\
            ),\
            0\
        )\
    into v_balance\
    from public.ledger_entries\
    where ledger_account_id =\
        v_ledger_account_id;\
\
    insert into public.account_balances (\
        bank_account_id,\
        ledger_balance,\
        available_balance,\
        pending_balance,\
        held_balance,\
        version,\
        updated_at\
    )\
    values (\
        p_account_id,\
        v_balance,\
        v_balance,\
        0,\
        0,\
        1,\
        now()\
    )\
\
    on conflict (\
        bank_account_id\
    )\
\
    do update\
    set\
        ledger_balance =\
            excluded.ledger_balance,\
\
        available_balance =\
            excluded.available_balance,\
\
        updated_at =\
            now(),\
\
        version =\
            public.account_balances.version + 1;\
\
end;\
$$;\
```\
\
This will become part of the reconciliation/integrity tooling.\
\
---\
\
# 21.15 — Holds\
\
A withdrawal or card authorization should not simply subtract money immediately.\
\
We need:\
\
```text\
ledger balance\
available balance\
held balance\
```\
\
Example:\
\
```text\
Ledger balance:    ₦100,000\
Available:         ₦100,000\
Held:              ₦0\
```\
\
Card authorization:\
\
```text\
₦30,000\
```\
\
After authorization:\
\
```text\
Ledger balance:    ₦100,000\
Available:         ₦70,000\
Held:              ₦30,000\
```\
\
If captured:\
\
```text\
Ledger balance:    ₦70,000\
Available:         ₦70,000\
Held:              ₦0\
```\
\
If released:\
\
```text\
Ledger balance:    ₦100,000\
Available:         ₦100,000\
Held:              ₦0\
```\
\
---\
\
# 21.16 — Account holds table\
\
Create:\
\
```text\
supabase/migrations/\
021_account_holds.sql\
```\
\
```sql\
create type public.account_hold_status as enum (\
    'ACTIVE',\
    'RELEASED',\
    'CAPTURED',\
    'EXPIRED',\
    'CANCELLED'\
);\
\
create type public.account_hold_type as enum (\
    'CARD_AUTHORIZATION',\
    'WITHDRAWAL',\
    'TRANSFER',\
    'COMPLIANCE',\
    'MANUAL',\
    'OTHER'\
);\
\
create table if not exists public.account_holds (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    account_id uuid not null\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    amount numeric(24,8) not null,\
\
    currency char(3) not null,\
\
    hold_type public.account_hold_type\
        not null,\
\
    status public.account_hold_status\
        not null default 'ACTIVE',\
\
    reference text not null,\
\
    expires_at timestamptz,\
\
    created_at timestamptz\
        not null default now(),\
\
    released_at timestamptz,\
\
    captured_at timestamptz,\
\
    metadata jsonb,\
\
    constraint account_hold_amount_positive\
        check (amount \u003e 0)\
);\
\
create index if not exists\
account_holds_account_idx\
on public.account_holds(account_id);\
\
create index if not exists\
account_holds_status_idx\
on public.account_holds(status);\
\
create unique index if not exists\
account_holds_reference_idx\
on public.account_holds(reference);\
```\
\
---\
\
# 21.17 — Hold service\
\
Create:\
\
```text\
src/services/accounts/hold-service.ts\
```\
\
```ts\
import \"server-only\";\
\
import { createAdminSupabaseClient } from \"@/lib/supabase/admin\";\
\
export interface CreateHoldInput {\
  accountId: string;\
  amount: string;\
  currency: string;\
  type:\
    | \"CARD_AUTHORIZATION\"\
    | \"WITHDRAWAL\"\
    | \"TRANSFER\"\
    | \"COMPLIANCE\"\
    | \"MANUAL\"\
    | \"OTHER\";\
  reference: string;\
  expiresAt?: string;\
}\
\
export class HoldService {\
  async create(\
    input: CreateHoldInput\
  ) {\
    const supabase =\
      createAdminSupabaseClient();\
\
    /*\
     * Actual implementation will use a PostgreSQL\
     * transaction with SELECT FOR UPDATE.\
     *\
     * We intentionally do not perform:\
     *\
     * read balance\
     * then update balance\
     *\
     * as separate application operations.\
     */\
\
    const {\
      data,\
      error\
    } = await supabase\
      .from(\"account_holds\")\
      .insert({\
        account_id:\
          input.accountId,\
\
        amount:\
          input.amount,\
\
        currency:\
          input.currency,\
\
        hold_type:\
          input.type,\
\
        reference:\
          input.reference,\
\
        expires_at:\
          input.expiresAt ?? null\
      })\
      .select()\
      .single();\
\
    if (error) {\
      throw error;\
    }\
\
    return data;\
  }\
}\
```\
\
This is intentionally only the repository portion. The production hold operation will be moved into a transaction-safe PostgreSQL workflow before card/withdrawal functionality is enabled.\
\
---\
\
# 21.18 — Transaction lifecycle\
\
Create:\
\
```text\
src/domain/transactions/status.ts\
```\
\
```ts\
export const TRANSACTION_STATUSES = [\
  \"PENDING\",\
  \"PROCESSING\",\
  \"COMPLETED\",\
  \"FAILED\",\
  \"CANCELLED\",\
  \"REVERSED\"\
] as const;\
\
export type TransactionStatus =\
  typeof TRANSACTION_STATUSES[number];\
```\
\
Now define legal transitions:\
\
```text\
src/domain/transactions/transitions.ts\
```\
\
```ts\
import type {\
  TransactionStatus\
} from \"./status\";\
\
const transitions:\
  Record\u003c\
    TransactionStatus,\
    TransactionStatus[]\
  \u003e = {\
    PENDING: [\
      \"PROCESSING\",\
      \"CANCELLED\",\
      \"FAILED\"\
    ],\
\
    PROCESSING: [\
      \"COMPLETED\",\
      \"FAILED\",\
      \"CANCELLED\"\
    ],\
\
    COMPLETED: [\
      \"REVERSED\"\
    ],\
\
    FAILED: [],\
\
    CANCELLED: [],\
\
    REVERSED: []\
  };\
\
export function canTransition(\
  from: TransactionStatus,\
  to: TransactionStatus\
): boolean {\
  return transitions[\
    from\
  ].includes(to);\
}\
\
export function assertTransition(\
  from: TransactionStatus,\
  to: TransactionStatus\
): void {\
  if (\
    !canTransition(\
      from,\
      to\
    )\
  ) {\
    throw new Error(\
      `Invalid transaction transition: ${from} -\u003e ${to}`\
    );\
  }\
}\
```\
\
This prevents arbitrary status manipulation.\
\
---\
\
# 21.19 — Reversals\
\
A completed transaction is never “edited.”\
\
Suppose:\
\
```text\
Original:\
\
Debit Customer A    ₦50,000\
Credit Customer B   ₦50,000\
```\
\
A reversal creates:\
\
```text\
Debit Customer B    ₦50,000\
Credit Customer A   ₦50,000\
```\
\
Create:\
\
```text\
src/domain/transactions/reversal.ts\
```\
\
```ts\
export interface ReversalRequest {\
  originalTransactionId: string;\
  reason: string;\
  requestedBy: string;\
}\
```\
\
The actual reversal service will:\
\
```text\
validate original\
       ↓\
ensure COMPLETED\
       ↓\
ensure not already reversed\
       ↓\
lock original\
       ↓\
create reversal transaction\
       ↓\
create reverse journal\
       ↓\
create audit event\
       ↓\
create outbox event\
       ↓\
commit\
```\
\
---\
\
# 21.20 — Fee posting\
\
Fees must also go through the ledger.\
\
Example:\
\
```text\
Customer transfer fee = ₦500\
```\
\
Accounting:\
\
```text\
Debit:\
Customer Deposit       ₦500\
\
Credit:\
Transfer Fee Revenue   ₦500\
```\
\
Not:\
\
```text\
UPDATE account\
SET balance = balance - 500\
```\
\
by itself.\
\
Create:\
\
```text\
src/domain/fees/fee.ts\
```\
\
```ts\
import { Money } from \"@/domain/money/money\";\
\
export interface Fee {\
  code: string;\
\
  description: string;\
\
  amount: Money;\
\
  taxable: boolean;\
}\
```\
\
---\
\
# 21.21 — Tax posting\
\
If a fee is taxable:\
\
```text\
Customer pays:\
\
Base fee     ₦500\
Tax          ₦75\
Total        ₦575\
```\
\
Ledger:\
\
```text\
Debit Customer Deposit       ₦575\
\
Credit Fee Revenue           ₦500\
Credit Tax Payable           ₦75\
```\
\
Again:\
\
```text\
₦575 = ₦500 + ₦75\
```\
\
---\
\
# 21.22 — Financial event structure\
\
Create:\
\
```text\
src/types/financial-event.ts\
```\
\
```ts\
export interface FinancialEvent {\
  id: string;\
\
  type: string;\
\
  aggregateType: string;\
\
  aggregateId: string;\
\
  reference: string;\
\
  occurredAt: string;\
\
  actorUserId?: string;\
\
  customerId?: string;\
\
  metadata?: Record\u003c\
    string,\
    unknown\
  \u003e;\
}\
```\
\
Examples:\
\
```text\
transaction.created\
transaction.completed\
transaction.failed\
transaction.reversed\
\
transfer.created\
transfer.processing\
transfer.completed\
transfer.failed\
transfer.reversed\
\
payment.authorized\
payment.captured\
payment.refunded\
\
account.hold.created\
account.hold.released\
\
ledger.journal.posted\
ledger.journal.reversed\
```\
\
---\
\
# 21.23 — Outbox worker\
\
Create:\
\
```text\
src/server/workers/outbox-worker.ts\
```\
\
```ts\
import \"server-only\";\
\
import {\
  createAdminSupabaseClient\
} from \"@/lib/supabase/admin\";\
\
export async function processOutboxBatch(\
  batchSize = 50\
) {\
  const supabase =\
    createAdminSupabaseClient();\
\
  const {\
    data: events,\
    error\
  } = await supabase\
    .from(\"outbox_events\")\
    .select(\"*\")\
    .eq(\
      \"status\",\
      \"PENDING\"\
    )\
    .lte(\
      \"available_at\",\
      new Date().toISOString()\
    )\
    .order(\
      \"created_at\",\
      {\
        ascending: true\
      }\
    )\
    .limit(batchSize);\
\
  if (error) {\
    throw error;\
  }\
\
  for (const event of events ?? []) {\
    try {\
      await processEvent(\
        event\
      );\
\
      await supabase\
        .from(\"outbox_events\")\
        .update({\
          status: \"PROCESSED\",\
          processed_at:\
            new Date().toISOString()\
        })\
        .eq(\
          \"id\",\
          event.id\
        );\
\
    } catch (error) {\
      await supabase\
        .from(\"outbox_events\")\
        .update({\
          status: \"FAILED\",\
          attempts:\
            event.attempts + 1,\
          last_error:\
            error instanceof Error\
              ? error.message\
              : \"Unknown error\"\
        })\
        .eq(\
          \"id\",\
          event.id\
        );\
    }\
  }\
\
  return {\
    processed:\
      events?.length ?? 0\
  };\
}\
\
async function processEvent(\
  event: {\
    event_type: string;\
    payload: Record\u003c\
      string,\
      unknown\
    \u003e;\
  }\
) {\
  switch (\
    event.event_type\
  ) {\
    case \"transfer.completed\":\
      /*\
       * Notification/provider/reconciliation\
       * handlers will be connected here.\
       */\
      return;\
\
    default:\
      return;\
  }\
}\
```\
\
For production, workers should claim rows atomically rather than allowing multiple worker instances to process the same event. That comes with `FOR UPDATE SKIP LOCKED` and job leasing in the reliability phase.\
\
---\
\
# 21.24 — Financial integrity checker\
\
Create:\
\
```text\
src/services/financial-integrity/ledger-integrity-service.ts\
```\
\
```ts\
import \"server-only\";\
\
import {\
  createAdminSupabaseClient\
} from \"@/lib/supabase/admin\";\
\
export class LedgerIntegrityService {\
  async verifyJournal(\
    journalId: string\
  ) {\
    const supabase =\
      createAdminSupabaseClient();\
\
    const {\
      data,\
      error\
    } = await supabase.rpc(\
      \"validate_journal_balance\",\
      {\
        p_journal_id:\
          journalId\
      }\
    );\
\
    if (error) {\
      throw error;\
    }\
\
    if (!data) {\
      throw new Error(\
        `Ledger integrity failure: ${journalId}`\
      );\
    }\
\
    return true;\
  }\
}\
```\
\
---\
\
# 21.25 — Reconciliation concept\
\
The first reconciliation engine compares:\
\
```text\
Ledger\
   │\
   ├── Expected customer balance\
   │\
   ▼\
Balance projection\
```\
\
If:\
\
```text\
Ledger = ₦500,000\
Projection = ₦500,000\
```\
\
then:\
\
```text\
MATCH\
```\
\
If:\
\
```text\
Ledger = ₦500,000\
Projection = ₦480,000\
```\
\
then:\
\
```text\
MISMATCH\
```\
\
The system must **not silently correct it**.\
\
Instead:\
\
```text\
Mismatch\
   ↓\
Reconciliation exception\
   ↓\
Operations queue\
   ↓\
Investigation\
   ↓\
Approved correction\
   ↓\
Adjustment/rebuild\
   ↓\
Audit\
```\
\
---\
\
# 21.26 — Reconciliation tables\
\
Create:\
\
```text\
supabase/migrations/\
022_reconciliation.sql\
```\
\
```sql\
create type public.reconciliation_status as enum (\
    'OPEN',\
    'INVESTIGATING',\
    'MATCHED',\
    'ADJUSTMENT_REQUIRED',\
    'RESOLVED',\
    'CLOSED'\
);\
\
create table if not exists public.reconciliation_items (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    account_id uuid\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    ledger_balance numeric(24,8)\
        not null,\
\
    projected_balance numeric(24,8)\
        not null,\
\
    difference numeric(24,8)\
        not null,\
\
    status public.reconciliation_status\
        not null default 'OPEN',\
\
    detected_at timestamptz\
        not null default now(),\
\
    resolved_at timestamptz,\
\
    metadata jsonb\
);\
\
create index if not exists\
reconciliation_items_status_idx\
on public.reconciliation_items(status);\
\
create index if not exists\
reconciliation_items_account_idx\
on public.reconciliation_items(account_id);\
```\
\
---\
\
# 21.27 — Financial integrity command\
\
Create:\
\
```text\
scripts/run-integrity-check.ts\
```\
\
```ts\
import {\
  createClient\
} from \"@supabase/supabase-js\";\
\
const url =\
  process.env\
    .NEXT_PUBLIC_SUPABASE_URL;\
\
const key =\
  process.env\
    .SUPABASE_SERVICE_ROLE_KEY;\
\
if (!url || !key) {\
  throw new Error(\
    \"Missing Supabase configuration\"\
  );\
}\
\
const supabase =\
  createClient(\
    url,\
    key,\
    {\
      auth: {\
        autoRefreshToken:\
          false,\
        persistSession:\
          false\
      }\
    }\
  );\
\
const {\
  data,\
  error\
} = await supabase\
  .from(\"journals\")\
  .select(\"id\")\
  .limit(1000);\
\
if (error) {\
  throw error;\
}\
\
let failures = 0;\
\
for (const journal of data ?? []) {\
  const result =\
    await supabase.rpc(\
      \"validate_journal_balance\",\
      {\
        p_journal_id:\
          journal.id\
      }\
    );\
\
  if (\
    result.error ||\
    !result.data\
  ) {\
    failures++;\
    console.error(\
      \"Ledger integrity failure:\",\
      journal.id\
    );\
  }\
}\
\
if (failures \u003e 0) {\
  process.exit(1);\
}\
\
console.log(\
  \"Ledger integrity check passed.\"\
);\
```\
\
---\
\
# 21.28 — The critical banking invariant\
\
At this stage, the most important invariant is:\
\
```text\
FOR EVERY POSTED JOURNAL:\
\
SUM(DEBITS)\
=\
SUM(CREDITS)\
```\
\
And:\
\
```text\
FOR EVERY FINANCIAL ACCOUNT:\
\
PROJECTED BALANCE\
=\
LEDGER-DERIVED BALANCE\
±\
VALID PENDING/HOLD STATE\
```\
\
And:\
\
```text\
FOR EVERY COMPLETED TRANSACTION:\
\
THERE EXISTS\
A CORRESPONDING JOURNAL\
```\
\
And:\
\
```text\
FOR EVERY REVERSAL:\
\
THERE EXISTS\
A BALANCING REVERSAL JOURNAL\
```\
\
---\
\
# 21.29 — Updated transfer architecture\
\
The preliminary transfer implementation now evolves toward:\
\
```text\
POST /transfer\
      │\
      ▼\
Authentication\
      │\
      ▼\
Customer resolution\
      │\
      ▼\
Schema validation\
      │\
      ▼\
Idempotency\
      │\
      ▼\
Source account ownership\
      │\
      ▼\
Destination validation\
      │\
      ▼\
Currency validation\
      │\
      ▼\
Limit validation\
      │\
      ▼\
Risk engine\
      │\
      ▼\
BEGIN DATABASE TRANSACTION\
      │\
      ├── Lock accounts\
      │\
      ├── Check available funds\
      │\
      ├── Create transfer\
      │\
      ├── Create transaction\
      │\
      ├── Resolve ledger accounts\
      │\
      ├── Create journal\
      │\
      ├── Debit source\
      │\
      ├── Credit destination\
      │\
      ├── Update balance projection\
      │\
      ├── Audit\
      │\
      └── Outbox\
      │\
      ▼\
COMMIT\
      │\
      ▼\
Return transfer ID\
```\
\
---\
\
# 21.30 — What the ledger now supports\
\
The same engine can eventually represent:\
\
### Customer deposit\
\
```text\
DR Cash\
CR Customer Deposit\
```\
\
### Customer-to-customer transfer\
\
```text\
DR Customer A Deposit\
CR Customer B Deposit\
```\
\
### Withdrawal\
\
```text\
DR Customer Deposit\
CR Cash / Settlement Account\
```\
\
### Bank fee\
\
```text\
DR Customer Deposit\
CR Fee Revenue\
```\
\
### Provider fee\
\
```text\
DR Provider Expense\
CR Cash / Provider Payable\
```\
\
### Loan disbursement\
\
```text\
DR Loan Receivable\
CR Customer Deposit\
```\
\
### Loan repayment\
\
```text\
DR Customer Deposit\
CR Loan Receivable\
CR Interest Revenue\
```\
\
### Refund\
\
```text\
DR Merchant/Provider Receivable\
CR Customer Deposit\
```\
\
### FX\
\
Potentially:\
\
```text\
DR Source Currency Liability\
CR Destination Currency Liability\
```\
\
with separate treatment for:\
\
```text\
FX spread\
fees\
provider settlement\
rounding\
```\
\
---\
\
# 21.31 — Never mix currencies inside a journal\
\
A simple NGN transfer:\
\
```text\
Debit  NGN 100,000\
Credit NGN 100,000\
```\
\
is straightforward.\
\
FX is different:\
\
```text\
Customer gives:\
NGN 1,500,000\
\
Customer receives:\
USD 1,000\
```\
\
Those cannot simply be placed into one ordinary same-currency journal.\
\
FX requires:\
\
```text\
FX transaction\
      │\
      ├── NGN leg\
      ├── USD leg\
      ├── executed rate\
      ├── spread\
      ├── fees\
      └── settlement\
```\
\
That will be handled in the multi-currency phase.\
\
---\
\
# 21.32 — Updated repository structure\
\
Our financial core now looks like:\
\
```text\
src/\
├── domain/\
│   ├── money/\
│   │   └── money.ts\
│   │\
│   ├── ledger/\
│   │   ├── ledger-entry.ts\
│   │   ├── journal.ts\
│   │   ├── posting.ts\
│   │   └── validate-posting.ts\
│   │\
│   ├── transactions/\
│   │   ├── status.ts\
│   │   ├── transitions.ts\
│   │   └── reversal.ts\
│   │\
│   └── fees/\
│       └── fee.ts\
│\
├── application/\
│   └── transfers/\
│       └── create-transfer.ts\
│\
├── services/\
│   ├── ledger/\
│   │   └── ledger-service.ts\
│   │\
│   ├── customers/\
│   │   ├── customer-service.ts\
│   │   └── customer-query-service.ts\
│   │\
│   ├── accounts/\
│   │   └── hold-service.ts\
│   │\
│   └── financial-integrity/\
│       └── ledger-integrity-service.ts\
│\
├── repositories/\
│   └── accounts/\
│       └── account-repository.ts\
│\
├── schemas/\
│   └── transfers/\
│       └── create-transfer.schema.ts\
│\
├── security/\
│   ├── authentication/\
│   │   └── session.ts\
│   └── authorization/\
│       ├── permissions.ts\
│       └── authorize.ts\
│\
└── server/\
    └── workers/\
        └── outbox-worker.ts\
```\
\
And database:\
\
```text\
supabase/migrations/\
├── 001_identity.sql\
├── 002_auth_profile_trigger.sql\
├── 003_customers.sql\
├── 004_roles.sql\
├── 005_permission_function.sql\
├── 006_accounts.sql\
├── 007_ledger.sql\
├── 008_transactions.sql\
├── 009_idempotency.sql\
├── 010_audit.sql\
├── 011_outbox.sql\
├── 012_rls.sql\
├── 013_transfers.sql\
├── 014_transfer_function.sql\
├── 015_account_ledger_mapping.sql\
├── 016_system_ledger_accounts.sql\
├── 017_ledger_balance_validation.sql\
├── 018_post_ledger_journal.sql\
├── 019_account_balance_projection.sql\
├── 020_rebuild_account_balance.sql\
├── 021_account_holds.sql\
└── 022_reconciliation.sql\
```\
\
---\
\
# 21.33 — One major architectural change before continuing\
\
The preliminary `create_internal_transfer()` function from 
