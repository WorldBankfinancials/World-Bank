# PHASE 3

PHASE 3\
# Financial Ledger \u0026 Double-Entry Accounting\
\
This is one of the most important parts of the entire system.\
\
The key principle is:\
\
\u003e **The customer-facing account balance is not the ultimate financial source of truth. The ledger is.**\
\
A transfer should therefore not simply do:\
\
```text\
account.balance -= 100\
account.balance += 100\
```\
\
Instead, the system creates an auditable accounting event:\
\
```text\
Transaction\
     ↓\
Journal\
     ↓\
Debit entry\
     ↓\
Credit entry\
     ↓\
Ledger posting\
     ↓\
Balances derived/updated\
     ↓\
Audit event\
```\
\
---\
\
# 1. Ledger architecture\
\
Add this structure:\
\
```text\
src/\
├── domain/\
│   └── ledger/\
│       ├── entities/\
│       │   ├── ledger-account.ts\
│       │   ├── journal.ts\
│       │   ├── journal-entry.ts\
│       │   └── ledger-posting.ts\
│       │\
│       ├── value-objects/\
│       │   ├── money.ts\
│       │   ├── currency.ts\
│       │   └── accounting-direction.ts\
│       │\
│       ├── rules/\
│       │   ├── balance-rule.ts\
│       │   ├── posting-rule.ts\
│       │   └── reversal-rule.ts\
│       │\
│       └── index.ts\
│\
├── application/\
│   └── ledger/\
│       ├── create-journal.ts\
│       ├── post-journal.ts\
│       ├── reverse-journal.ts\
│       ├── get-ledger-account.ts\
│       ├── get-ledger-balance.ts\
│       └── get-account-history.ts\
│\
├── services/\
│   └── ledger/\
│       ├── ledger-service.ts\
│       ├── posting-service.ts\
│       ├── balance-service.ts\
│       └── reversal-service.ts\
│\
└── repositories/\
    └── ledger/\
        ├── ledger-account-repository.ts\
        ├── journal-repository.ts\
        ├── ledger-entry-repository.ts\
        └── posting-repository.ts\
```\
\
Database:\
\
```text\
supabase/schemas/\
├── 40_ledger.sql\
├── 41_ledger_accounts.sql\
├── 42_journals.sql\
├── 43_ledger_entries.sql\
└── 44_accounting_periods.sql\
```\
\
---\
\
# 2. Money must be a first-class concept\
\
Do not scatter calculations such as:\
\
```ts\
balance + amount\
```\
\
throughout the application.\
\
Create:\
\
```ts\
// src/domain/ledger/value-objects/money.ts\
\
export type Money = {\
  amount: string;\
  currency: string;\
};\
```\
\
For financial calculations, avoid JavaScript floating-point arithmetic for actual monetary posting.\
\
For example, don't build the core ledger around:\
\
```ts\
0.1 + 0.2\
```\
\
and assume the result is an exact financial amount.\
\
The database should use an appropriate fixed-precision numeric representation, while the application should have controlled money operations.\
\
---\
\
# 3. Currency\
\
```ts\
// src/domain/ledger/value-objects/currency.ts\
\
export type CurrencyCode =\
  | \"NGN\"\
  | \"USD\"\
  | \"EUR\"\
  | \"GBP\";\
\
export function assertCurrency(\
  currency: string\
): asserts currency is CurrencyCode {\
  if (![\"NGN\", \"USD\", \"EUR\", \"GBP\"].includes(currency)) {\
    throw new Error(`Unsupported currency: ${currency}`);\
  }\
}\
```\
\
The actual supported currencies should ultimately come from the bank's configuration rather than being permanently hardcoded.\
\
---\
\
# 4. Ledger account types\
\
We need accounting classifications.\
\
```text\
ASSET\
LIABILITY\
EQUITY\
INCOME\
EXPENSE\
```\
\
Create:\
\
```sql\
create table public.ledger_account_types (\
    id uuid primary key default gen_random_uuid(),\
\
    code text not null unique,\
\
    name text not null,\
\
    normal_balance text not null,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Example:\
\
```text\
ASSET       → debit\
LIABILITY   → credit\
EQUITY      → credit\
INCOME      → credit\
EXPENSE     → debit\
```\
\
This classification helps determine the accounting behavior of accounts.\
\
---\
\
# 5. Ledger accounts\
\
Now:\
\
```sql\
create table public.ledger_accounts (\
    id uuid primary key default gen_random_uuid(),\
\
    account_code text not null unique,\
\
    account_name text not null,\
\
    account_type_id uuid not null\
        references public.ledger_account_types(id),\
\
    currency_code text not null,\
\
    status text not null default 'active',\
\
    parent_account_id uuid\
        references public.ledger_accounts(id),\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now()\
);\
```\
\
This gives us a chart of accounts.\
\
For example:\
\
```text\
1000 Assets\
│\
├── 1100 Cash\
├── 1200 Bank Settlement Assets\
└── 1300 Customer Receivables\
\
2000 Liabilities\
│\
├── 2100 Customer Deposits\
├── 2200 Customer Wallet Liabilities\
└── 2300 Card Settlement Payables\
\
3000 Equity\
\
4000 Income\
│\
├── 4100 Transfer Fees\
├── 4200 Account Fees\
└── 4300 Interest Income\
\
5000 Expenses\
│\
├── 5100 Interest Expense\
└── 5200 Operating Expenses\
```\
\
The exact chart would depend on the institution's accounting model.\
\
---\
\
# 6. Why customer balances can be liabilities\
\
This is an important banking concept.\
\
Suppose a customer deposits:\
\
```text\
₦100,000\
```\
\
From the customer's perspective:\
\
```text\
\"My account has ₦100,000.\"\
```\
\
But from the bank's accounting perspective, the amount owed to the customer is generally a liability.\
\
Conceptually:\
\
```text\
Bank receives asset\
        +\
Bank owes customer\
        =\
asset + liability\
```\
\
So a deposit might create:\
\
```text\
DEBIT   Cash/Settlement Asset       ₦100,000\
CREDIT  Customer Deposit Liability  ₦100,000\
```\
\
This is why the ledger must be designed independently of the UI balance.\
\
---\
\
# 7. Journals\
\
Create the journal header:\
\
```sql\
create table public.journals (\
    id uuid primary key default gen_random_uuid(),\
\
    journal_number text not null unique,\
\
    journal_type text not null,\
\
    reference_type text,\
\
    reference_id uuid,\
\
    description text,\
\
    currency_code text not null,\
\
    status text not null default 'draft',\
\
    posted_at timestamptz,\
\
    created_by uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Examples of journal types:\
\
```text\
ACCOUNT_OPENING\
DEPOSIT\
WITHDRAWAL\
TRANSFER\
PAYMENT\
CARD_AUTHORIZATION\
CARD_CAPTURE\
CARD_REFUND\
FEE\
INTEREST\
LOAN_DISBURSEMENT\
LOAN_REPAYMENT\
REVERSAL\
ADJUSTMENT\
FX\
```\
\
---\
\
# 8. Journal entries\
\
```sql\
create table public.journal_entries (\
    id uuid primary key default gen_random_uuid(),\
\
    journal_id uuid not null\
        references public.journals(id)\
        on delete restrict,\
\
    ledger_account_id uuid not null\
        references public.ledger_accounts(id),\
\
    entry_number integer not null,\
\
    direction text not null,\
\
    amount numeric(20, 4) not null,\
\
    currency_code text not null,\
\
    description text,\
\
    created_at timestamptz not null default now(),\
\
    unique(journal_id, entry_number)\
);\
```\
\
The direction can be:\
\
```text\
debit\
credit\
```\
\
---\
\
# 9. Double-entry invariant\
\
Every posted journal must balance.\
\
For a single currency:\
\
```text\
TOTAL DEBITS = TOTAL CREDITS\
```\
\
For example:\
\
```text\
Journal #10001\
\
Debit:\
Cash                         ₦100,000\
\
Credit:\
Customer Deposit Liability  ₦100,000\
```\
\
Therefore:\
\
```text\
Debit  = ₦100,000\
Credit = ₦100,000\
```\
\
Balanced.\
\
---\
\
# 10. Never allow an unbalanced journal\
\
The application layer should validate:\
\
```ts\
export function assertBalanced(\
  debits: string,\
  credits: string\
) {\
  if (debits !== credits) {\
    throw new Error(\
      \"Ledger journal is not balanced\"\
    );\
  }\
}\
```\
\
But we should go further.\
\
The **database transaction itself** should prevent a financial operation from partially posting.\
\
The goal is:\
\
```text\
BEGIN\
   ↓\
create transaction\
   ↓\
create journal\
   ↓\
create entries\
   ↓\
validate balance\
   ↓\
post\
   ↓\
update required balances\
   ↓\
audit\
   ↓\
outbox\
COMMIT\
```\
\
If something fails:\
\
```text\
ROLLBACK\
```\
\
---\
\
# 11. Ledger postings\
\
We can separate journal entries from finalized postings.\
\
```sql\
create table public.ledger_postings (\
    id uuid primary key default gen_random_uuid(),\
\
    journal_entry_id uuid not null\
        references public.journal_entries(id),\
\
    ledger_account_id uuid not null\
        references public.ledger_accounts(id),\
\
    amount numeric(20, 4) not null,\
\
    direction text not null,\
\
    posted_at timestamptz not null default now(),\
\
    posting_status text not null default 'posted'\
);\
```\
\
This gives us a clear lifecycle:\
\
```text\
Journal\
   ↓\
Journal Entries\
   ↓\
Validated\
   ↓\
Posted\
```\
\
---\
\
# 12. Accounting periods\
\
We also need accounting periods.\
\
```sql\
create table public.accounting_periods (\
    id uuid primary key default gen_random_uuid(),\
\
    period_name text not null,\
\
    starts_at timestamptz not null,\
\
    ends_at timestamptz not null,\
\
    status text not null default 'open',\
\
    closed_at timestamptz,\
\
    closed_by uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Statuses:\
\
```text\
open\
closing\
closed\
locked\
```\
\
Once a period is closed, historical entries should not simply be edited.\
\
---\
\
# 13. Reversal architecture\
\
This is critical.\
\
Suppose:\
\
```text\
Transfer:\
₦50,000\
```\
\
was posted incorrectly.\
\
We do **not** simply change the old journal.\
\
Instead:\
\
```text\
Original Journal\
       ↓\
J1001\
\
Debit  A   ₦50,000\
Credit B   ₦50,000\
\
       ↓\
\
Reversal Journal\
       ↓\
J1002\
\
Debit  B   ₦50,000\
Credit A   ₦50,000\
```\
\
Then, if appropriate, a corrected transaction can be created.\
\
This preserves history:\
\
```text\
Original\
   ↓\
Reversal\
   ↓\
Correction\
```\
\
rather than:\
\
```text\
Original\
   ↓\
EDIT\
   ↓\
Nobody knows what happened\
```\
\
---\
\
# 14. Ledger reversals\
\
Create:\
\
```sql\
create table public.ledger_reversals (\
    id uuid primary key default gen_random_uuid(),\
\
    original_journal_id uuid not null\
        references public.journals(id),\
\
    reversal_journal_id uuid not null\
        references public.journals(id),\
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
For sensitive operations, approval can be required.\
\
---\
\
# 15. Dual control\
\
For example, an administrator attempting a large manual adjustment could produce:\
\
```text\
Admin A\
   ↓\
creates adjustment request\
   ↓\
status = pending approval\
   ↓\
Admin B\
   ↓\
reviews\
   ↓\
approves\
   ↓\
ledger posting\
```\
\
Never:\
\
```text\
Admin A\
   ↓\
changes balance\
```\
\
---\
\
# 16. Transaction domain\
\
Now connect the ledger to the transaction system.\
\
Create:\
\
```text\
src/features/transactions/\
├── components/\
│   ├── transaction-table.tsx\
│   ├── transaction-status.tsx\
│   ├── transaction-details.tsx\
│   └── transaction-filters.tsx\
│\
├── actions/\
│   ├── create-transaction.ts\
│   ├── cancel-transaction.ts\
│   └── reverse-transaction.ts\
│\
├── queries/\
│   ├── get-transaction.ts\
│   ├── list-transactions.ts\
│   └── get-transaction-history.ts\
│\
├── schemas/\
│   ├── create-transaction.schema.ts\
│   └── reverse-transaction.schema.ts\
│\
└── types/\
    └── transaction.ts\
```\
\
Application:\
\
```text\
src/application/transactions/\
├── create-transaction/\
│   ├── command.ts\
│   ├── handler.ts\
│   └── result.ts\
│\
├── cancel-transaction/\
├── reverse-transaction/\
├── approve-transaction/\
└── get-transaction-history/\
```\
\
---\
\
# 17. Transaction table\
\
```sql\
create table public.transactions (\
    id uuid primary key default gen_random_uuid(),\
\
    transaction_number text not null unique,\
\
    transaction_type text not null,\
\
    status text not null default 'pending',\
\
    source_account_id uuid\
        references public.bank_accounts(id),\
\
    destination_account_id uuid\
        references public.bank_accounts(id),\
\
    amount numeric(20, 4) not null,\
\
    currency_code text not null,\
\
    fee_amount numeric(20, 4) not null default 0,\
\
    total_amount numeric(20, 4) not null,\
\
    description text,\
\
    reference text,\
\
    idempotency_key text,\
\
    journal_id uuid\
        references public.journals(id),\
\
    created_by uuid,\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz\
);\
```\
\
---\
\
# 18. Transaction status history\
\
Never overwrite status without keeping the history.\
\
```sql\
create table public.transaction_status_history (\
    id uuid primary key default gen_random_uuid(),\
\
    transaction_id uuid not null\
        references public.transactions(id)\
        on delete cascade,\
\
    previous_status text,\
\
    new_status text not null,\
\
    reason text,\
\
    changed_by uuid,\
\
    created_at timestamptz not null default now()\
);\
```\
\
So an operation might show:\
\
```text\
PENDING\
   ↓\
PROCESSING\
   ↓\
COMPLETED\
```\
\
or:\
\
```text\
PENDING\
   ↓\
PROCESSING\
   ↓\
FAILED\
```\
\
or:\
\
```text\
COMPLETED\
   ↓\
REVERSED\
```\
\
---\
\
# 19. Transaction reversals\
\
```sql\
create table public.transaction_reversals (\
    id uuid primary key default gen_random_uuid(),\
\
    transaction_id uuid not null\
        references public.transactions(id),\
\
    reversal_transaction_id uuid\
        references public.transactions(id),\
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
Again:\
\
```text\
Original transaction\
        ↓\
Reversal transaction\
```\
\
rather than deleting the original.\
\
---\
\
# 20. Transfer architecture\
\
Now the actual customer action:\
\
```text\
/dashboard/transfers/new\
```\
\
flows through:\
\
```text\
Customer UI\
      ↓\
Transfer form\
      ↓\
Zod validation\
      ↓\
Authenticated session\
      ↓\
Authorization\
      ↓\
Idempotency\
      ↓\
Beneficiary validation\
      ↓\
Account validation\
      ↓\
Balance/limit check\
      ↓\
Fraud/risk check\
      ↓\
Create transaction\
      ↓\
Create journal\
      ↓\
Debit source\
      ↓\
Credit destination\
      ↓\
Audit\
      ↓\
Outbox\
      ↓\
Notification\
```\
\
---\
\
# 21. Internal transfer example\
\
Suppose customer A sends:\
\
```text\
₦20,000\
```\
\
to customer B within World Bank.\
\
Accounting conceptually becomes:\
\
```text\
Customer A Deposit Liability\
        DEBIT ₦20,000\
\
Customer B Deposit Liability\
        CREDIT ₦20,000\
```\
\
The bank's total customer-deposit liability remains unchanged; ownership of the liability changes between customers.\
\
The exact accounting treatment can vary based on the institution's ledger model, but the system should encode the approved accounting rules rather than inventing them at the UI layer.\
\
---\
\
# 22. Transfer use case\
\
Create:\
\
```ts\
// src/application/transfers/send-transfer.ts\
\
export interface SendTransferCommand {\
  customerId: string;\
\
  sourceAccountId: string;\
\
  destinationAccountId: string;\
\
  amount: string;\
\
  currency: string;\
\
  idempotencyKey: string;\
\
  description?: string;\
}\
```\
\
Then:\
\
```ts\
export async function sendTransfer(\
  command: SendTransferCommand\
) {\
  // 1. Authenticate\
  // 2. Authorize\
  // 3. Validate idempotency\
  // 4. Load source account\
  // 5. Load destination\
  // 6. Validate ownership/access\
  // 7. Validate currency\
  // 8. Validate limits\
  // 9. Validate available funds\
  // 10. Run risk checks\
  // 11. Create transaction\
  // 12. Create balanced journal\
  // 13. Post ledger\
  // 14. Write audit event\
  // 15. Write outbox event\
  // 16. Return transaction result\
}\
```\
\
This becomes the central business operation.\
\
---\
\
# 23. Wallet connects to the same ledger\
\
The wallet should **not** become a second independent financial universe.\
\
Architecture:\
\
```text\
                 ┌──────────────┐\
                 │    Ledger    │\
                 └──────┬───────┘\
                        │\
          ┌─────────────┼──────────────┐\
          ↓             ↓              ↓\
      Accounts       Wallets        Cards\
          │             │              │\
          ↓             ↓              ↓\
      Transfers      Top-ups       Transactions\
      Deposits       Withdrawals   Authorizations\
      Payments       Wallet Send   Refunds\
```\
\
This is why the ledger was built before the wallet.\
\
---\
\
# 24. Wallet ledger relationship\
\
For example:\
\
```text\
Wallet Liability\
      ↓\
wallet ledger account\
```\
\
and:\
\
```text\
Wallet\
  ↓\
wallet_account\
  ↓\
ledger_account\
```\
\
We can add:\
\
```sql\
alter table public.wallet_accounts\
add column ledger_account_id uuid\
references public.ledger_accounts(id);\
```\
\
Similarly, bank accounts can eventually map to their ledger accounts:\
\
```sql\
alter table public.bank_accounts\
add column ledger_account_id uuid\
references public.ledger_accounts(id);\
```\
\
This gives us:\
\
```text\
Bank Account\
     │\
     └── Ledger Account\
\
Wallet Account\
     │\
     └── Ledger Account\
```\
\
---\
\
# 25. Fees\
\
Fees must also go through the ledger.\
\
Example:\
\
```text\
Transfer amount = ₦20,000\
Fee             = ₦100\
```\
\
The transaction should explicitly represent:\
\
```text\
Principal\
Fee\
Tax, if applicable\
Total\
```\
\
Possible accounting:\
\
```text\
Debit  Customer Deposit Liability     ₦20,100\
Credit Destination Deposit Liability  ₦20,000\
Credit Transfer Fee Income            ₦100\
```\
\
Again, the exact accounting mapping should be configurable according to the institution's approved accounting policy.\
\
---\
\
# 26. Audit connection\
\
A completed transfer therefore produces more than a transaction row.\
\
Conceptually:\
\
```text\
transactions\
      │\
      ├── transaction_status_history\
      │\
      ├── journal\
      │     └── journal_entries\
      │\
      ├── audit_event\
      │     └── audit_event_changes\
      │\
      └── outbox_event\
              │\
              ├── notification\
              ├── fraud processing\
              └── downstream integration\
```\
\
This is the integrated architecture we wanted from the beginning.\
\
---\
\
# 27. Reconciliation connection\
\
Eventually:\
\
```text\
Ledger\
   ↓\
Reconciliation\
   ↓\
Compare\
   ├── internal account records\
   ├── external provider\
   ├── settlement account\
   ├── payment provider\
   └── card processor\
```\
\
A mismatch becomes:\
\
```text\
reconciliation_mismatch\
        ↓\
exception\
        ↓\
investigation\
        ↓\
adjustment/repair\
        ↓\
approval\
        ↓\
new ledger entry\
        ↓\
audit\
```\
\
Never silently overwrite the original financial record.\
\
---\
\
# 28. The resulting financial backbone\
\
At this point the architecture looks like:\
\
```text\
                         WORLD BANK\
                            │\
             ┌──────────────┴──────────────┐\
             │                             │\
        Customer UI                    Admin UI\
             │                             │\
             └──────────────┬──────────────┘\
                            │\
                       Application\
                         Use Cases\
                            │\
             ┌──────────────┼──────────────┐\
             │              │              │\
          Accounts       Wallets        Transfers\
             │              │              │\
             └──────────────┼──────────────┘\
                            │\
                       Transactions\
                            │\
                    Risk / Authorization\
                            │\
                         Ledger\
                            │\
                    Double-entry posting\
                            │\
                 ┌──────────┴──────────┐\
                 │                     │\
             Audit                  Outbox\
                 │                     │\
             Compliance          Notifications\
                 │                     │\
          Reconciliation         Integrations\
                 │\
             Settlement\
```\
\
That is the core spine of the World Bank system.\
\
---\
\
# 29. Next: Wallet + Deposits + Withdrawals\
\
The next build should now cover the complete **money-in / money-out layer**:\
\
```text\
WALLET\
├── wallet accounts\
├── wallet balances\
├── currencies\
├── wallet addresses\
├── wallet limits\
├── wallet holds\
├── top-ups\
├── top-up attempts\
├── withdrawals\
├── withdrawal attempts\
├── wallet transfers\
├── recipients\
├── activity\
└── ledger mappings\
\
DEPOSITS\
├── cash deposit\
├── bank transfer deposit\
├── card top-up\
├── pending deposit\
├── deposit verification\
├── deposit settlement\
└── deposit reversal\
\
WITHDRAWALS\
├── bank withdrawal\
├── cash withdrawal\
├── wallet withdrawal\
├── withdrawal limits\
├── withdrawal verification\
├── pending withdrawal\
├── failed withdrawal\
├── withdrawal reversal\
└── settlement\
```\
\
Then we can wire those into the **customer Wallet pages**, **Admin Wallet operations**, **Ledger**, **Audit**, **Fraud**, **Reconciliation**, and **Notifications** so the feature isn't just a collection of screens—it becomes one complete financial workflow. memcite",{},{"_428":17305,"_435":17467,"_54":17468,"_56":17468,"_439":17469,"_441":442,"_444":445,"_446":17470,"_448":449},"9df854a9-cb33-4ed3-9abb-3c192142b926",[17295],{"_923":937,"_446":17473},1790037219.014415,{"_918":919,"_920":17472},{"_933":34,"_477":17471,"_461":109,"_467":17318,"_469":470,"_471":17319,"_473":17319,"_474":109,"_66":67,"_476":17465,"_479":10,"_475":14},"a11b5c9d-6606-436d-965b-86cf9fbe2692",[936],{},{"_428":17465,"_435":17477,"_54":17478,"_56":17478,"_439":17479,"_441":442,"_444":445,"_446":17480,"_448":449},"79429604-2ba6-4749-8c73-4cdb141f5a8c",[17305],{"_923":937,"_446":17482},1790037218.999722,{"_918":919,"_920":17481},{"_933":34,"_477":17471,"_461":109,"_467":17318,"_469":470,"_471":17319,"_473":17319,"_474":109,"_66":67,"_476":17475,"_479":10,"_475":14},[936],{},{"_428":17475,"_435":17486,"_54":17487,"_56":17488,"_439":17489,"_441":442,"_444":445,"_446":17490,"_448":449},"7418a220-bc57-40ec-91c0-b2574647585a",[17465],{"_923":952,"_446":17492},1790040845.3842301,1790037255.795245,{"_918":919,"_920":17491},{"_948":14,"_947":14,"_467":17318,"_949":-5,"_471":17319,"_473":17319,"_477":17471,"_479":10,"_475":14},[951],{},{"_428":17484,"_435":17496,"_54":17497,"_56":17498,"_439":17499,"_441":442,"_443":34,"_444":445,"_446":17500,"_448":449,"_450":451},"1dcb8679-6bac-4c00-8e95-514b3d9a80f8",[17475],{"_923":924,"_446":17633},1790035780.85663,1790035813.252185,{"_918":919,"_920":17631},{"_452":17501,"_454":34,"_455":17502,"_457":17503,"_459":17504,"_461":109,"_462":17505,"_464":17506,"_466":34,"_467":17507,"_469":470,"_471":17508,"_473":17508,"_474":109,"_66":67,"_475":34,"_476":17494,"_477":17509,"_479":10},{"_50":914,"_915":17630},[],[],[],{"_480":17510,"_482":17511,"_484":17512,"_486":17513,"_488":17514,"_490":17515,"_492":17516,"_494":17517,"_496":17518,"_498":17519,"_500":17520,"_502":17521,"_504":17522,"_506":17523,"_508":17524,"_510":17525,"_512":17526,"_514":17527,"_516":17528,"_518":17529,"_520":17530,"_522":17531,"_524":17532,"_526":17533,"_528":17534,"_530":17535,"_532":17536,"_534":17537,"_536":17538,"_538":17539,"_540":17540,"_542":17541,"_544":17542,"_546":17543,"_548":17544,"_550":17545,"_552":17546,"_554":17547,"_556":17548,"_558":17549,"_560":17550,"_562":17551,"_564":17552,"_566":17553,"_568":17554,"_570":17555,"_572":17556,"_574":17557,"_576":17558,"_578":17559,"_580":17560,"_582":17561,"_584":17562,"_586":17563,"_588":17564,"_590":17565,"_592":17566,"_594":17567,"_596":17568,"_598":17569},[],"371b0983-4110-4049-bc2d-34e8f991748e","a75e1fd4-9459-45c7-9aee-6c1c0208c06a","56f55b92-f792-4bfa-96a7-1484b7af38e7",{"_428":17629,"_745":14,"_746":14,"_747":-5},{"_428":17628,"_745":14,"_746":14,"_747":-5},{"_428":17627,"_745":14,"_746":14,"_747":-5},{"_428":17626,"_745":14,"_746":14,"_747":-5},{"_428":17625,"_745":14,"_746":14,"_747":-5},{"_428":17624,"_745":14,"_746":14,"_747":-5},{"_428":17623,"_745":14,"_746":14,"_747":-5},{"_428":17622,"_745":14,"_746":14,"_747":-5},{"_428":17621,"_745":14,"_746":14,"_747":-5},{"_428":17620,"_745":14,"_746":14,"_747":-5},{"_428":17619,"_745":14,"_746":14,"_747":-5},{"_428":17618,"_745":14,"_746":14,"_747":-5},{"_428":17617,"_745":14,"_746":14,"_747":-5},{"_428":17616,"_745":14,"_746":14,"_747":-5},{"_428":17615,"_745":14,"_746":14,"_747":-5},{"_428":17614,"_745":14,"_746":14,"_747":-5},{"_428":17613,"_745":14,"_746":14,"_747":-5},{"_428":17612,"_745":14,"_746":14,"_747":-5},{"_428":17611,"_745":14,"_746":14,"_747":-5},{"_428":17610,"_745":14,"_746":14,"_747":-5},{"_428":17609,"_745":14,"_746":14,"_747":-5},{"_428":17608,"_745":14,"_746":14,"_747":-5},{"_428":17607,"_745":14,"_746":14,"_747":-5},{"_428":17606,"_745":14,"_746":14,"_747":-5},{"_428":17605,"_745":14,"_746":14,"_747":-5},{"_428":17604,"_745":14,"_746":14,"_747":-5},{"_428":17603,"_745":14,"_746":14,"_747":-5},{"_428":17602,"_745":14,"_746":14,"_747":-5},{"_428":17601,"_745":14,"_746":14,"_747":-5},{"_428":17600,"_745":14,"_746":14,"_747":-5},{"_428":17599,"_745":14,"_746":14,"_747":-5},{"_428":17598,"_745":14,"_746":14,"_747":-5},{"_428":17597,"_745":14,"_746":14,"_747":-5},{"_428":17596,"_745":14,"_746":14,"_747":-5},{"_428":17595,"_745":14,"_746":14,"_747":-5},{"_428":17594,"_745":14,"_746":14,"_747":-5},{"_428":17593,"_745":14,"_746":14,"_747":-5},{"_428":17592,"_745":14,"_746":14,"_747":-5},{"_428":17591,"_745":14,"_746":14,"_747":-5},{"_428":17590,"_745":14,"_746":14,"_747":-5},{"_428":17589,"_745":14,"_746":14,"_747":-5},{"_428":17588,"_745":14,"_746":14,"_747":-5},{"_428":17587,"_745":14,"_746":14,"_747":-5},{"_428":17586,"_745":14,"_746":14,"_747":-5},{"_428":17585,"_745":14,"_746":14,"_747":-5},{"_428":17584,"_745":14,"_746":14,"_747":-5},{"_428":17583,"_745":14,"_746":14,"_747":-5},{"_428":17582,"_745":14,"_746":14,"_747":-5},{"_428":17581,"_745":14,"_746":14,"_747":-5},{"_428":17580,"_745":14,"_746":14,"_747":-5},{"_428":17579,"_745":14,"_746":14,"_747":-5},{"_428":17578,"_745":14,"_746":14,"_747":-5},{"_428":17577,"_745":14,"_746":14,"_747":-5},{"_428":17576,"_745":14,"_746":14,"_747":-5},{"_428":17575,"_745":14,"_746":14,"_747":-5},{"_428":17574,"_745":14,"_746":14,"_747":-5},{"_428":17573,"_745":14,"_746":14,"_747":-5},{"_428":17572,"_745":14,"_746":14,"_747":-5},{"_428":17571,"_745":14,"_746":14,"_747":-5},{"_428":17570,"_745":14,"_746":14,"_747":-5},"yzz9qs","yslg2y","ri9l2i","k7yiuc","4u49ud","irsxdg","anm70v","z7s3zn","4ektqg","0pacyw","r1fmnj","125hew","64wqyb","cvl03b","2w51mn","smld90","kwg90q","bmaple","un6eyu","beg4ly","1xb6ip","5axcno","nr3ggd","qorpi5","6kq80d","a257fu","cz4ipr","w1st8b","uoth14","dyp7g4","c7ph6l","qu07ma","c0quo7","239wn1","ko9zf8","znq1cm","iuo528","e4o6t5","wasmc1","1qr6sq","mkwtz9","3fhv3k","x4aqkv","504ahk","zm1110","wkdix4","z7ebf3","nmap2s","37iwa9","lzctn7","7kpbu6","46fs6y","mwxclx","8zl6p0","e9by9v","e51xbw","l0u89y","bdx6q3","z10xyj","2sf4q3",[917],[17632],"Absolutely. We’ll continue from the **master World Bank architecture** and move from the blueprint into the actual implementation.\
\
# WORLD BANK — 
