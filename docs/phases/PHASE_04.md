# PHASE 4

PHASE 4\
# Wallet, Deposits, Withdrawals \u0026 Money Movement\
\
Now we build the next major financial subsystem.\
\
The important design decision is that **Wallet is a first-class banking domain, but it still posts through the central ledger**.\
\
```text\
                    WORLD BANK\
                        │\
                  ┌─────┴─────┐\
                  │   Ledger  │\
                  └─────┬─────┘\
                        │\
          ┌─────────────┼──────────────┐\
          │             │              │\
       Accounts       Wallets        Cards\
          │             │              │\
          └─────────────┼──────────────┘\
                        │\
                 Money Movement\
                        │\
          ┌─────────────┼─────────────┐\
          ↓             ↓             ↓\
       Deposits     Transfers     Withdrawals\
```\
\
---\
\
# 1. Wallet application structure\
\
Add the complete wallet vertical slice:\
\
```text\
src/features/wallet/\
│\
├── components/\
│   ├── wallet-overview.tsx\
│   ├── wallet-balance.tsx\
│   ├── wallet-card.tsx\
│   ├── wallet-activity.tsx\
│   ├── wallet-limits.tsx\
│   ├── wallet-currency-list.tsx\
│   ├── wallet-address.tsx\
│   ├── topup-form.tsx\
│   ├── withdrawal-form.tsx\
│   ├── wallet-transfer-form.tsx\
│   └── wallet-transaction-details.tsx\
│\
├── actions/\
│   ├── create-wallet.ts\
│   ├── top-up-wallet.ts\
│   ├── withdraw-from-wallet.ts\
│   ├── send-wallet-transfer.ts\
│   ├── create-wallet-address.ts\
│   └── exchange-wallet-currency.ts\
│\
├── queries/\
│   ├── get-wallet.ts\
│   ├── get-wallet-balances.ts\
│   ├── get-wallet-activity.ts\
│   ├── get-wallet-limits.ts\
│   └── get-wallet-currencies.ts\
│\
├── services/\
│   ├── wallet-service.ts\
│   ├── wallet-balance-service.ts\
│   ├── wallet-topup-service.ts\
│   ├── wallet-withdrawal-service.ts\
│   └── wallet-transfer-service.ts\
│\
├── repositories/\
│   ├── wallet-repository.ts\
│   ├── wallet-balance-repository.ts\
│   ├── wallet-transaction-repository.ts\
│   └── wallet-address-repository.ts\
│\
├── schemas/\
│   ├── topup.schema.ts\
│   ├── withdrawal.schema.ts\
│   ├── wallet-transfer.schema.ts\
│   └── currency-exchange.schema.ts\
│\
├── types/\
│   ├── wallet.ts\
│   ├── wallet-transaction.ts\
│   └── wallet-balance.ts\
│\
└── index.ts\
```\
\
And the application layer:\
\
```text\
src/application/wallet/\
├── create-wallet/\
├── get-wallet/\
├── topup-wallet/\
├── withdraw-wallet/\
├── send-wallet-transfer/\
├── receive-wallet-transfer/\
├── create-wallet-address/\
├── freeze-wallet/\
├── unfreeze-wallet/\
└── exchange-currency/\
```\
\
---\
\
# 2. Wallet database\
\
We already planned:\
\
```text\
wallets\
wallet_accounts\
wallet_balances\
wallet_currencies\
wallet_limits\
wallet_holds\
wallet_transactions\
wallet_transaction_entries\
wallet_topups\
wallet_topup_attempts\
wallet_withdrawals\
wallet_withdrawal_attempts\
wallet_transfers\
wallet_transfer_recipients\
wallet_addresses\
wallet_activity\
```\
\
Now we make those relationships explicit.\
\
---\
\
# 3. Wallet\
\
```sql\
create table public.wallets (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    wallet_number text not null unique,\
\
    status text not null default 'active',\
\
    default_currency text not null,\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now(),\
\
    closed_at timestamptz\
);\
```\
\
Wallet status:\
\
```text\
active\
restricted\
frozen\
suspended\
closed\
```\
\
---\
\
# 4. Wallet accounts\
\
A wallet can contain multiple currency accounts.\
\
For example:\
\
```text\
Wallet\
│\
├── NGN\
├── USD\
├── EUR\
└── GBP\
```\
\
Database:\
\
```sql\
create table public.wallet_accounts (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_id uuid not null\
        references public.wallets(id)\
        on delete cascade,\
\
    currency_code text not null,\
\
    status text not null default 'active',\
\
    ledger_account_id uuid\
        references public.ledger_accounts(id),\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now(),\
\
    unique(wallet_id, currency_code)\
);\
```\
\
This is important:\
\
```text\
wallet_accounts\
        ↓\
ledger_accounts\
```\
\
The wallet isn't maintaining an accounting system separate from the bank.\
\
---\
\
# 5. Wallet balances\
\
```sql\
create table public.wallet_balances (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id)\
        on delete cascade,\
\
    available_balance numeric(20,4) not null default 0,\
\
    ledger_balance numeric(20,4) not null default 0,\
\
    pending_balance numeric(20,4) not null default 0,\
\
    held_balance numeric(20,4) not null default 0,\
\
    updated_at timestamptz not null default now(),\
\
    unique(wallet_account_id)\
);\
```\
\
The distinction is useful:\
\
```text\
ledger balance\
    = posted financial position\
\
pending balance\
    = pending activity\
\
held balance\
    = funds reserved/restricted\
\
available balance\
    = amount currently available under the bank's rules\
```\
\
The exact calculation should live in the wallet/accounting domain rather than being manually calculated in React.\
\
---\
\
# 6. Wallet limits\
\
```sql\
create table public.wallet_limits (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_id uuid not null\
        references public.wallets(id)\
        on delete cascade,\
\
    transaction_type text not null,\
\
    daily_limit numeric(20,4),\
\
    per_transaction_limit numeric(20,4),\
\
    monthly_limit numeric(20,4),\
\
    currency_code text not null,\
\
    created_at timestamptz not null default now(),\
\
    updated_at timestamptz not null default now()\
);\
```\
\
Examples:\
\
```text\
wallet_topup\
wallet_withdrawal\
wallet_transfer\
international_transfer\
```\
\
---\
\
# 7. Wallet holds\
\
```sql\
create table public.wallet_holds (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    reason text not null,\
\
    reference_type text,\
\
    reference_id uuid,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now(),\
\
    released_at timestamptz\
);\
```\
\
A hold could result from:\
\
```text\
pending transfer\
fraud investigation\
cash withdrawal\
payment authorization\
compliance restriction\
```\
\
---\
\
# 8. Wallet transactions\
\
```sql\
create table public.wallet_transactions (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    transaction_number text not null unique,\
\
    transaction_type text not null,\
\
    status text not null default 'pending',\
\
    amount numeric(20,4) not null,\
\
    fee_amount numeric(20,4) not null default 0,\
\
    total_amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    reference text,\
\
    description text,\
\
    ledger_journal_id uuid\
        references public.journals(id),\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz\
);\
```\
\
Possible types:\
\
```text\
topup\
withdrawal\
wallet_transfer\
bank_transfer\
refund\
fee\
exchange\
adjustment\
```\
\
---\
\
# 9. Wallet transaction entries\
\
```sql\
create table public.wallet_transaction_entries (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_transaction_id uuid not null\
        references public.wallet_transactions(id)\
        on delete cascade,\
\
    entry_type text not null,\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This provides a wallet-specific operational history while the ledger remains the accounting source.\
\
---\
\
# 10. Top-up architecture\
\
Top-up is money entering the wallet.\
\
Possible sources:\
\
```text\
Bank account\
Card\
External payment provider\
Cash deposit\
Another wallet\
```\
\
Create:\
\
```sql\
create table public.wallet_topups (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    source_type text not null,\
\
    source_reference text,\
\
    status text not null default 'pending',\
\
    provider text,\
\
    provider_reference text,\
\
    wallet_transaction_id uuid\
        references public.wallet_transactions(id),\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz,\
\
    failed_at timestamptz\
);\
```\
\
---\
\
# 11. Top-up attempts\
\
External providers can fail.\
\
Therefore:\
\
```sql\
create table public.wallet_topup_attempts (\
    id uuid primary key default gen_random_uuid(),\
\
    topup_id uuid not null\
        references public.wallet_topups(id)\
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
    created_at timestamptz not null default now()\
);\
```\
\
This gives operations staff an actual history:\
\
```text\
Attempt 1 → timeout\
Attempt 2 → provider declined\
Attempt 3 → successful\
```\
\
rather than simply:\
\
```text\
status = failed\
```\
\
---\
\
# 12. Top-up workflow\
\
The complete flow:\
\
```text\
Customer\
   ↓\
Wallet\
   ↓\
Top Up\
   ↓\
Choose source\
   ↓\
Enter amount\
   ↓\
Validation\
   ↓\
Authentication\
   ↓\
Limit check\
   ↓\
Risk check\
   ↓\
Create topup\
   ↓\
Provider/payment processing\
   ↓\
Provider result\
   ↓\
Wallet transaction\
   ↓\
Ledger journal\
   ↓\
Balance update\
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
# 13. Top-up failure\
\
If provider processing fails:\
\
```text\
Topup\
  ↓\
processing\
  ↓\
provider failure\
  ↓\
failed\
```\
\
No balance should be credited simply because the customer clicked the button.\
\
The system must distinguish:\
\
```text\
requested\
processing\
successful\
failed\
cancelled\
reversed\
```\
\
---\
\
# 14. Withdrawal architecture\
\
Withdrawals are the reverse direction.\
\
```sql\
create table public.wallet_withdrawals (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    destination_type text not null,\
\
    destination_reference text,\
\
    status text not null default 'pending',\
\
    fee_amount numeric(20,4) not null default 0,\
\
    total_amount numeric(20,4) not null,\
\
    wallet_transaction_id uuid\
        references public.wallet_transactions(id),\
\
    provider text,\
\
    provider_reference text,\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz,\
\
    failed_at timestamptz\
);\
```\
\
---\
\
# 15. Withdrawal attempts\
\
```sql\
create table public.wallet_withdrawal_attempts (\
    id uuid primary key default gen_random_uuid(),\
\
    withdrawal_id uuid not null\
        references public.wallet_withdrawals(id)\
        on delete cascade,\
\
    attempt_number integer not null,\
\
    status text not null,\
\
    provider text,\
\
    provider_reference text,\
\
    error_code text,\
\
    error_message text,\
\
    created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 16. Withdrawal workflow\
\
```text\
Customer\
   ↓\
Withdraw\
   ↓\
Choose destination\
   ↓\
Amount\
   ↓\
Validation\
   ↓\
Available balance\
   ↓\
Limits\
   ↓\
Beneficiary validation\
   ↓\
Fraud/risk\
   ↓\
Transaction verification\
   ↓\
Create withdrawal\
   ↓\
Place hold / reserve funds\
   ↓\
Provider\
   ↓\
Success?\
 ┌─┴──────┐\
YES       NO\
 │         │\
settle    release hold\
 │         │\
ledger    failure\
 │\
audit\
 │\
notification\
```\
\
---\
\
# 17. Why a hold matters\
\
Suppose the wallet has:\
\
```text\
Available: ₦100,000\
```\
\
Customer requests:\
\
```text\
Withdrawal: ₦80,000\
```\
\
The system shouldn't allow another simultaneous operation to spend the same ₦80,000.\
\
So:\
\
```text\
Available\
₦100,000\
    ↓\
Hold ₦80,000\
    ↓\
Available becomes ₦20,000\
```\
\
Then:\
\
### Successful withdrawal\
\
```text\
Hold\
 ↓\
Settlement\
 ↓\
Ledger posting\
 ↓\
Hold released\
```\
\
### Failed withdrawal\
\
```text\
Hold\
 ↓\
Provider failure\
 ↓\
Hold released\
 ↓\
Funds available again\
```\
\
---\
\
# 18. Wallet-to-wallet transfers\
\
Now create:\
\
```sql\
create table public.wallet_transfers (\
    id uuid primary key default gen_random_uuid(),\
\
    source_wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    destination_wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    fee_amount numeric(20,4) not null default 0,\
\
    status text not null default 'pending',\
\
    wallet_transaction_id uuid\
        references public.wallet_transactions(id),\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz\
);\
```\
\
---\
\
# 19. Wallet recipients\
\
```sql\
create table public.wallet_transfer_recipients (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_id uuid not null\
        references public.wallets(id),\
\
    recipient_customer_id uuid\
        references public.customers(id),\
\
    recipient_wallet_id uuid\
        references public.wallets(id),\
\
    nickname text,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 20. Wallet addresses\
\
If the application supports address-based receiving:\
\
```sql\
create table public.wallet_addresses (\
    id uuid primary key default gen_random_uuid(),\
\
    wallet_account_id uuid not null\
        references public.wallet_accounts(id),\
\
    address text not null unique,\
\
    address_type text not null,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now(),\
\
    expires_at timestamptz\
);\
```\
\
For ordinary bank wallets, the address could be an internal receiving identifier rather than a cryptocurrency address. The terminology should reflect the actual product.\
\
---\
\
# 21. Wallet transfer workflow\
\
```text\
/dashboard/wallet/send\
        ↓\
Recipient\
        ↓\
Amount\
        ↓\
Currency\
        ↓\
Review\
        ↓\
Authentication / MFA\
        ↓\
Idempotency\
        ↓\
Balance\
        ↓\
Limit\
        ↓\
Fraud/risk\
        ↓\
Create wallet transaction\
        ↓\
Create ledger journal\
        ↓\
Debit source\
        ↓\
Credit destination\
        ↓\
Commit\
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
# 22. Wallet transaction statuses\
\
Use a controlled state machine.\
\
```text\
pending\
   ↓\
processing\
   ↓\
completed\
```\
\
Failure:\
\
```text\
pending\
   ↓\
processing\
   ↓\
failed\
```\
\
Cancellation:\
\
```text\
pending\
   ↓\
cancelled\
```\
\
Reversal:\
\
```text\
completed\
   ↓\
reversal_requested\
   ↓\
reversed\
```\
\
Don't allow arbitrary transitions such as:\
\
```text\
failed → completed\
```\
\
unless a specific business operation supports it.\
\
---\
\
# 23. Deposit domain\
\
Wallet deposits and ordinary bank-account deposits should share the money-movement architecture but remain separate domains.\
\
```text\
src/features/deposits/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
Database:\
\
```text\
deposits\
deposit_attempts\
deposit_events\
deposit_methods\
deposit_providers\
deposit_reversals\
```\
\
---\
\
# 24. Deposits\
\
```sql\
create table public.deposits (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id),\
\
    account_id uuid\
        references public.bank_accounts(id),\
\
    wallet_account_id uuid\
        references public.wallet_accounts(id),\
\
    deposit_type text not null,\
\
    amount numeric(20,4) not null,\
\
    currency_code text not null,\
\
    status text not null default 'pending',\
\
    reference text,\
\
    provider text,\
\
    provider_reference text,\
\
    transaction_id uuid\
        references public.transactions(id),\
\
    journal_id uuid\
        references public.journals(id),\
\
    created_at timestamptz not null default now(),\
\
    completed_at timestamptz,\
\
    failed_at timestamptz\
);\
```\
\
---\
\
# 25. Deposit methods\
\
```text\
bank_transfer\
cash\
card\
mobile_payment\
external_provider\
internal_transfer\
```\
\
The actual available methods can be controlled by configuration.\
\
---\
\
# 26. Withdrawals domain\
\
Separate from wallet withdrawals:\
\
```text\
src/features/withdrawals/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
Database:\
\
```text\
withdrawals\
withdrawal_attempts\
withdrawal_events\
withdrawal_methods\
withdrawal_reversals\
```\
\
---\
\
# 27. Bank-account withdrawal\
\
A customer could do:\
\
```text\
Bank Account\
     ↓\
Withdrawal\
     ↓\
Destination\
     ↓\
Amount\
     ↓\
Verification\
     ↓\
Risk\
     ↓\
Hold\
     ↓\
Processing\
     ↓\
Settlement\
```\
\
And again:\
\
```text\
Ledger\
Audit\
Outbox\
Notification\
Reconciliation\
```\
\
are all part of the same operation.\
\
---\
\
# 28. Admin wallet operations\
\
The customer sees:\
\
```text\
/dashboard/wallet\
```\
\
Operations staff see:\
\
```text\
/admin/wallets\
```\
\
with:\
\
```text\
/admin/wallets/\
├── page.tsx\
├── [walletId]/\
│   ├── page.tsx\
│   ├── balances/\
│   ├── transactions/\
│   ├── topups/\
│   ├── withdrawals/\
│   ├── transfers/\
│   ├── holds/\
│   ├── limits/\
│   ├── activity/\
│   ├── risk/\
│   └── audit/\
├── pending/\
├── restricted/\
├── frozen/\
├── topups/\
├── withdrawals/\
├── transfers/\
├── exceptions/\
└── reconciliation/\
```\
\
---\
\
# 29. Admin wallet actions\
\
Staff may have controlled operations such as:\
\
```text\
View wallet\
View balances\
View activity\
View transactions\
Place hold\
Release hold\
Freeze wallet\
Unfreeze wallet\
Restrict wallet\
Review top-up\
Review withdrawal\
Review transfer\
Investigate exception\
Request adjustment\
Approve adjustment\
```\
\
But sensitive actions should never mean:\
\
```text\
UPDATE wallet_balances\
SET available_balance = ...\
```\
\
from an admin screen.\
\
Instead:\
\
```text\
Admin action\
     ↓\
permission\
     ↓\
business reason\
     ↓\
approval policy\
     ↓\
financial operation\
     ↓\
ledger\
     ↓\
audit\
```\
\
---\
\
# 30. Wallet audit\
\
Every sensitive wallet operation should generate an audit event.\
\
Example:\
\
```json\
{\
  \"event_type\": \"wallet.freeze\",\
  \"action\": \"freeze\",\
  \"resource_type\": \"wallet\",\
  \"resource_id\": \"wallet-id\",\
  \"result\": \"success\",\
  \"reason\": \"fraud investigation\",\
  \"request_id\": \"request-id\"\
}\
```\
\
For a balance adjustment:\
\
```text\
actor\
reason\
wallet\
amount\
currency\
old state\
new state\
approval\
journal\
transaction\
timestamp\
```\
\
must all be traceable.\
\
---\
\
# 31. Wallet reconciliation\
\
Add:\
\
```text\
/admin/reconciliation/wallets\
```\
\
The reconciliation engine can compare:\
\
```text\
Wallet operational balance\
        vs\
Ledger balance\
        vs\
Provider balance\
        vs\
Settlement balance\
```\
\
A mismatch:\
\
```text\
₦500,000 operational\
₦499,500 ledger\
```\
\
must become an exception:\
\
```text\
reconciliation_mismatches\
        ↓\
reconciliation_exceptions\
        ↓\
investigation\
        ↓\
approved correction\
        ↓\
new ledger posting\
        ↓\
audit\
```\
\
Never simply change ₦499,500 to ₦500,000 to make the screen match.\
\
---\
\
# 32. Notification events\
\
When a wallet operation completes:\
\
```text\
wallet.topup.completed\
wallet.withdrawal.completed\
wallet.transfer.completed\
wallet.transfer.failed\
wallet.frozen\
wallet.restricted\
```\
\
go into the outbox.\
\
Then notification workers can produce:\
\
```text\
in-app notification\
email\
SMS\
push notification\
```\
\
according to the customer's notification preferences.\
\
---\
\
# 33. Full wallet architecture\
\
At this point:\
\
```text\
                    WALLET\
                       │\
             ┌─────────┴─────────┐\
             │                   │\
       Wallet Account       Wallet Address\
             │\
       ┌─────┴─────┐\
       │           │\
    Balance      Limits\
       │\
     Holds\
       │\
 Transactions\
       │\
 ┌─────┼───────────────┐\
 │     │               │\
Top-up Transfer     Withdrawal\
 │     │               │\
 │     │               │\
Provider │          Provider\
 │       │               │\
 └───────┼───────────────┘\
         │\
      Ledger\
         │\
 ┌───────┼────────┬───────────┐\
Audit  Fraud   Reconciliation Settlement\
         │\
     Notifications\
```\
\
---\
\
# 34. Customer routes now become real workflows\
\
Our earlier routes can now be backed by actual operations:\
\
```text\
/dashboard/wallet\
/dashboard/wallet/balance\
/dashboard/wallet/activity\
/dashboard/wallet/limits\
\
/dashboard/wallet/top-up\
/dashboard/wallet/top-up/bank-transfer\
/dashboard/wallet/top-up/card\
/dashboard/wallet/top-up/confirmation\
\
/dashboard/wallet/withdraw\
/dashboard/wallet/withdraw/bank-account\
/dashboard/wallet/withdraw/confirmation\
\
/dashboard/wallet/send\
/dashboard/wallet/send/recipient\
/dashboard/wallet/send/amount\
/dashboard/wallet/send/review\
/dashboard/wallet/send/verify\
/dashboard/wallet/send/success\
\
/dashboard/wallet/receive\
/dashboard/wallet/wallet-address\
\
/dashboard/wallet/currencies\
/dashboard/wallet/currencies/[currency]\
/dashboard/wallet/currencies/exchange\
```\
\
Each page is now only the presentation layer.\
\
The actual financial operation lives below it.\
\
---\
\
# 35. Critical money-movement rule\
\
For **every** financial mutation, World Bank should follow the same backbone:\
\
```text\
REQUEST\
   ↓\
AUTHENTICATION\
   ↓\
AUTHORIZATION\
   ↓\
VALIDATION\
   ↓\
IDEMPOTENCY\
   ↓\
ACCOUNT / WALLET OWNERSHIP\
   ↓\
LIMITS\
   ↓\
BALANCE / HOLDS\
   ↓\
RISK / FRAUD\
   ↓\
BUSINESS RULES\
   ↓\
DATABASE TRANSACTION\
   ↓\
LEDGER POSTING\
   ↓\
OPERATIONAL STATE\
   ↓\
AUDIT EVENT\
   ↓\
OUTBOX EVENT\
   ↓\
NOTIFICATION\
   ↓\
RECONCILIATION\
```\
\
That pattern should be reused for:\
\
```text\
deposit\
withdrawal\
wallet transfer\
bank transfer\
payment\
card transaction\
loan disbursement\
loan repayment\
investment order\
refund\
fee\
adjustment\
reversal\
```\
\
This is what keeps the different parts of the bank from becoming disconnected systems.\
\
---\
\
# 36. Next major subsystem: Beneficiaries + Transfers\
\
Now that money can exist in accounts and wallets, the next layer is the **transfer engine**.\
\
We'll build:\
\
```text\
BENEFICIARIES\
├── bank beneficiaries\
├── wallet recipients\
├── international beneficiaries\
├── beneficiary verification\
├── trusted beneficiaries\
├── blocked beneficiaries\
├── beneficiary limits\
└── beneficiary audit\
\
TRANSFERS\
├── internal transfers\
├── bank transfers\
├── scheduled transfers\
├── recurring transfers\
├── international transfers\
├── transfer fees\
├── transfer limits\
├── transfer approvals\
├── transfer status\
├── transfer failures\
├── transfer reversals\
├── transfer disputes\
└── transfer reconciliation\
```\
\
And importantly, we'll connect the transfer engine to the **ledger + fraud/risk + beneficiary security + idempotency + audit + approvals + settlement**, rather than creating a simple “send money” page.",{},{"_428":17124,"_435":17287,"_54":17288,"_56":17288,"_439":17289,"_441":442,"_444":445,"_446":17290,"_448":449},"028fa621-7153-4b90-befe-efbdb93a8b17",[17114],{"_923":937,"_446":17293},1790037962.576833,{"_918":919,"_920":17292},{"_933":34,"_477":17291,"_461":109,"_467":17137,"_469":470,"_471":17138,"_473":17138,"_474":109,"_66":67,"_476":17285,"_479":10,"_475":14},"2bbbdf34-e329-42e0-8c32-3de6c7caefb2",[936],{},{"_428":17285,"_435":17297,"_54":17298,"_56":17299,"_439":17300,"_441":442,"_444":445,"_446":17301,"_448":449},"8593cacb-85be-4204-bec2-8848ac748c31",[17124],{"_923":952,"_446":17303},1790041589.127558,1790037996.656008,{"_918":919,"_920":17302},{"_948":14,"_947":14,"_467":17137,"_949":-5,"_471":17138,"_473":17138,"_477":17291,"_479":10,"_475":14},[951],{},{"_428":17295,"_435":17307,"_54":17308,"_56":17309,"_439":17310,"_441":442,"_443":34,"_444":445,"_446":17311,"_448":449,"_450":451},"505c581d-499c-4c46-a844-85ea11c85476",[17285],{"_923":924,"_446":17463},1790037219.026072,1790037255.444362,{"_918":919,"_920":17461},{"_452":17312,"_454":34,"_455":17313,"_457":17314,"_459":17315,"_461":109,"_462":17316,"_464":17317,"_466":34,"_467":17318,"_469":470,"_471":17319,"_473":17319,"_474":109,"_66":67,"_475":34,"_476":17305,"_477":17320,"_479":10},{"_50":914,"_915":17460},[],[17455],[],{"_480":17321,"_482":17322,"_484":17323,"_486":17324,"_488":17325,"_490":17326,"_492":17327,"_494":17328,"_496":17329,"_498":17330,"_500":17331,"_502":17332,"_504":17333,"_506":17334,"_508":17335,"_510":17336,"_512":17337,"_514":17338,"_516":17339,"_518":17340,"_520":17341,"_522":17342,"_524":17343,"_526":17344,"_528":17345,"_530":17346,"_532":17347,"_534":17348,"_536":17349,"_538":17350,"_540":17351,"_542":17352,"_544":17353,"_546":17354,"_548":17355,"_550":17356,"_552":17357,"_554":17358,"_556":17359,"_558":17360,"_560":17361,"_562":17362,"_564":17363,"_566":17364,"_568":17365,"_570":17366,"_572":17367,"_574":17368,"_576":17369,"_578":17370,"_580":17371,"_582":17372,"_584":17373,"_586":17374,"_588":17375,"_590":17376,"_592":17377,"_594":17378,"_596":17379,"_598":17380,"_600":17381,"_602":17382,"_604":17383,"_606":17384,"_608":17385,"_610":17386,"_612":17387},[],"dfea2b47-98be-4988-98c0-962497057cbb","77b3ce8f-7ee4-4211-ad86-325d66cd1c40","d720b256-895e-48b3-a4d5-fbfa1cc8e339",{"_428":17454,"_745":14,"_746":14,"_747":-5},{"_428":17453,"_745":14,"_746":14,"_747":-5},{"_428":17452,"_745":14,"_746":14,"_747":-5},{"_428":17451,"_745":14,"_746":14,"_747":-5},{"_428":17450,"_745":14,"_746":14,"_747":-5},{"_428":17449,"_745":14,"_746":14,"_747":-5},{"_428":17448,"_745":14,"_746":14,"_747":-5},{"_428":17447,"_745":14,"_746":14,"_747":-5},{"_428":17446,"_745":14,"_746":14,"_747":-5},{"_428":17445,"_745":14,"_746":14,"_747":-5},{"_428":17444,"_745":14,"_746":14,"_747":-5},{"_428":17443,"_745":14,"_746":14,"_747":-5},{"_428":17442,"_745":14,"_746":14,"_747":-5},{"_428":17441,"_745":14,"_746":14,"_747":-5},{"_428":17440,"_745":14,"_746":14,"_747":-5},{"_428":17439,"_745":14,"_746":14,"_747":-5},{"_428":17438,"_745":14,"_746":14,"_747":-5},{"_428":17437,"_745":14,"_746":14,"_747":-5},{"_428":17436,"_745":14,"_746":14,"_747":-5},{"_428":17435,"_745":14,"_746":14,"_747":-5},{"_428":17434,"_745":14,"_746":14,"_747":-5},{"_428":17433,"_745":14,"_746":14,"_747":-5},{"_428":17432,"_745":14,"_746":14,"_747":-5},{"_428":17431,"_745":14,"_746":14,"_747":-5},{"_428":17430,"_745":14,"_746":14,"_747":-5},{"_428":17429,"_745":14,"_746":14,"_747":-5},{"_428":17428,"_745":14,"_746":14,"_747":-5},{"_428":17427,"_745":14,"_746":14,"_747":-5},{"_428":17426,"_745":14,"_746":14,"_747":-5},{"_428":17425,"_745":14,"_746":14,"_747":-5},{"_428":17424,"_745":14,"_746":14,"_747":-5},{"_428":17423,"_745":14,"_746":14,"_747":-5},{"_428":17422,"_745":14,"_746":14,"_747":-5},{"_428":17421,"_745":14,"_746":14,"_747":-5},{"_428":17420,"_745":14,"_746":14,"_747":-5},{"_428":17419,"_745":14,"_746":14,"_747":-5},{"_428":17418,"_745":14,"_746":14,"_747":-5},{"_428":17417,"_745":14,"_746":14,"_747":-5},{"_428":17416,"_745":14,"_746":14,"_747":-5},{"_428":17415,"_745":14,"_746":14,"_747":-5},{"_428":17414,"_745":14,"_746":14,"_747":-5},{"_428":17413,"_745":14,"_746":14,"_747":-5},{"_428":17412,"_745":14,"_746":14,"_747":-5},{"_428":17411,"_745":14,"_746":14,"_747":-5},{"_428":17410,"_745":14,"_746":14,"_747":-5},{"_428":17409,"_745":14,"_746":14,"_747":-5},{"_428":17408,"_745":14,"_746":14,"_747":-5},{"_428":17407,"_745":14,"_746":14,"_747":-5},{"_428":17406,"_745":14,"_746":14,"_747":-5},{"_428":17405,"_745":14,"_746":14,"_747":-5},{"_428":17404,"_745":14,"_746":14,"_747":-5},{"_428":17403,"_745":14,"_746":14,"_747":-5},{"_428":17402,"_745":14,"_746":14,"_747":-5},{"_428":17401,"_745":14,"_746":14,"_747":-5},{"_428":17400,"_745":14,"_746":14,"_747":-5},{"_428":17399,"_745":14,"_746":14,"_747":-5},{"_428":17398,"_745":14,"_746":14,"_747":-5},{"_428":17397,"_745":14,"_746":14,"_747":-5},{"_428":17396,"_745":14,"_746":14,"_747":-5},{"_428":17395,"_745":14,"_746":14,"_747":-5},{"_428":17394,"_745":14,"_746":14,"_747":-5},{"_428":17393,"_745":14,"_746":14,"_747":-5},{"_428":17392,"_745":14,"_746":14,"_747":-5},{"_428":17391,"_745":14,"_746":14,"_747":-5},{"_428":17390,"_745":14,"_746":14,"_747":-5},{"_428":17389,"_745":14,"_746":14,"_747":-5},{"_428":17388,"_745":14,"_746":14,"_747":-5},"sbpdvf","qs23o6","3j84x7","gwaha0","h3pzgp","77gqe7","83azws","ib6sui","xj8c1i","tx5sdi","l0jt0i","qdadfs","9pioqg","khfobx","zodn3i","ksbycc","g3wxsw","3q7wt8","cnkhij","d8sh7n","vu5spp","1ip7qe","y0dg1v","adogsw","975jeh","1s9fq5","i9iltm","g3bmn2","wnsh7g","eqll9t","3u6j3r","ng6qyj","jgi8wc","qu3jbl","jmf479","m7jghu","2ey1et","muzpsb","s4kap1","7b6h7p","dfynwj","qhg88y","mydb9o","rgaunt","aphfms","g5xfow","c6spu4","c5xn7m","gc1gat","lqchu3","udyt0z","1bepbg","xkc130","o7ypdb","5629mx","0wy1jp","vdn8ix","51jmr4","okgutw","sfqi9j","zqiqqk","rnljq6","vqgnho","qy6rjy","veu7v5","q8z89r","nnmelz",{"_883":16206,"_16207":-5,"_885":17456,"_887":17457,"_62":17458,"_16211":17459,"_47":-5,"_889":-5,"_50":16213,"_16214":14},20264,20273,[],[],[917],[17462],"Absolutely. We’ll continue with the **ledger**, then connect it to accounts, transactions, wallet, transfers, audit, reconciliation, and reversals.\
\
# WORLD BANK — 
