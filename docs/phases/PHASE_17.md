# PHASE 17 — COMPLETE TESTING

PHASE 17 — COMPLETE TESTING \u0026 BANKING VALIDATION\
\
A banking application cannot be considered production-ready simply because the pages work. The system must prove that **money cannot be duplicated, lost, incorrectly credited, accessed by the wrong customer, or processed twice**, including under failures and concurrent requests.\
\
The testing architecture therefore validates the entire system from UI → API → business logic → database → ledger → providers → reconciliation → notifications.\
\
---\
\
# 17.1 COMPLETE TESTING ARCHITECTURE\
\
The final test tree:\
\
```text\
tests/\
├── fixtures/\
│   ├── users/\
│   │   ├── customer.fixture.ts\
│   │   ├── staff.fixture.ts\
│   │   └── business.fixture.ts\
│   ├── accounts/\
│   │   ├── account.fixture.ts\
│   │   └── account-balances.fixture.ts\
│   ├── transactions/\
│   ├── transfers/\
│   ├── payments/\
│   ├── cards/\
│   ├── loans/\
│   ├── investments/\
│   ├── currencies/\
│   ├── organizations/\
│   └── providers/\
│\
├── helpers/\
│   ├── auth.ts\
│   ├── database.ts\
│   ├── transactions.ts\
│   ├── ledger.ts\
│   ├── assertions.ts\
│   ├── cleanup.ts\
│   ├── time.ts\
│   ├── random.ts\
│   └── mock-provider.ts\
│\
├── unit/\
│   ├── domain/\
│   ├── services/\
│   ├── validators/\
│   ├── schemas/\
│   ├── formatters/\
│   ├── risk/\
│   └── utilities/\
│\
├── integration/\
│   ├── auth/\
│   ├── accounts/\
│   ├── wallet/\
│   ├── transactions/\
│   ├── transfers/\
│   ├── payments/\
│   ├── cards/\
│   ├── savings/\
│   ├── loans/\
│   ├── investments/\
│   ├── FX/\
│   └── business/\
│\
├── database/\
│   ├── constraints/\
│   ├── triggers/\
│   ├── functions/\
│   ├── indexes/\
│   ├── transactions/\
│   └── migrations/\
│\
├── RLS/\
│   ├── customers/\
│   ├── accounts/\
│   ├── wallets/\
│   ├── transactions/\
│   ├── cards/\
│   ├── loans/\
│   ├── investments/\
│   ├── support/\
│   ├── business/\
│   └── admin/\
│\
├── security/\
│   ├── authentication/\
│   ├── authorization/\
│   ├── MFA/\
│   ├── sessions/\
│   ├── devices/\
│   ├── rate-limits/\
│   ├── headers/\
│   ├── secrets/\
│   ├── injection/\
│   ├── CSRF/\
│   ├── XSS/\
│   ├── SSRF/\
│   └── sensitive-data/\
│\
├── ledger/\
│   ├── balancing/\
│   ├── posting/\
│   ├── reversal/\
│   ├── holds/\
│   ├── fees/\
│   ├── interest/\
│   └── reconciliation/\
│\
├── financial/\
│   ├── balances/\
│   ├── fees/\
│   ├── taxes/\
│   ├── interest/\
│   ├── rounding/\
│   ├── currencies/\
│   └── precision/\
│\
├── concurrency/\
│   ├── transfers/\
│   ├── withdrawals/\
│   ├── payments/\
│   ├── card-authorizations/\
│   ├── beneficiaries/\
│   └── balance-locking/\
│\
├── idempotency/\
│   ├── transfers/\
│   ├── payments/\
│   ├── withdrawals/\
│   ├── deposits/\
│   ├── webhooks/\
│   └── API/\
│\
├── transactions/\
│   ├── lifecycle/\
│   ├── failures/\
│   ├── reversals/\
│   ├── retries/\
│   └── duplicate-prevention/\
│\
├── payments/\
├── transfers/\
├── cards/\
├── deposits/\
├── withdrawals/\
├── savings/\
├── fixed-deposits/\
├── loans/\
├── investments/\
├── FX/\
├── business-banking/\
├── open-banking/\
├── account-aggregation/\
├── reconciliation/\
├── settlement/\
├── fraud/\
├── AML/\
├── KYC/\
├── notifications/\
├── support/\
├── API/\
├── contract/\
├── E2E/\
├── performance/\
└── disaster-recovery/\
```\
\
---\
\
# 17.2 TESTING PYRAMID\
\
The application should not rely entirely on browser tests.\
\
```text\
                 ┌──────────────────────┐\
                 │       E2E TESTS      │\
                 │   Critical journeys  │\
                 └──────────┬───────────┘\
                            │\
                 ┌──────────▼───────────┐\
                 │   INTEGRATION TESTS  │\
                 │ API + DB + services  │\
                 └──────────┬───────────┘\
                            │\
                 ┌──────────▼───────────┐\
                 │     DOMAIN TESTS     │\
                 │ Banking business     │\
                 │ rules and workflows  │\
                 └──────────┬───────────┘\
                            │\
                 ┌──────────▼───────────┐\
                 │      UNIT TESTS      │\
                 │ Pure functions/rules │\
                 └──────────────────────┘\
```\
\
For World Bank:\
\
- Unit tests should be numerous and fast.\
- Integration tests verify actual database behavior.\
- RLS tests verify security boundaries.\
- Financial tests verify monetary correctness.\
- Concurrency tests verify race conditions.\
- E2E tests verify customer-critical journeys.\
- Disaster recovery tests verify recoverability.\
\
---\
\
# 17.3 TEST ENVIRONMENT SEPARATION\
\
Never run destructive automated tests against production.\
\
```text\
Development\
    │\
    ├── local database\
    ├── fake providers\
    └── test customers\
          ↓\
CI Test Environment\
    │\
    ├── isolated database\
    ├── mocked providers\
    └── disposable data\
          ↓\
Staging\
    │\
    ├── production-like configuration\
    ├── sandbox providers\
    └── synthetic customers\
          ↓\
Production\
    │\
    └── NO destructive automated tests\
```\
\
---\
\
# 17.4 TEST DATABASE\
\
Create a dedicated test database configuration.\
\
```text\
supabase/\
├── tests/\
│   ├── database/\
│   ├── RLS/\
│   ├── functions/\
│   └── fixtures/\
└── seed.test.sql\
```\
\
The test environment should contain:\
\
```text\
Customer A\
Customer B\
Customer C\
\
Staff A\
Staff B\
\
Business A\
Business B\
\
Business User A\
Business User B\
\
Beneficiary A\
Beneficiary B\
\
Accounts:\
A-NGN\
A-USD\
B-NGN\
B-USD\
\
Cards:\
A-CARD\
B-CARD\
\
Loans:\
A-LOAN\
\
Investment portfolios:\
A-PORTFOLIO\
\
Test providers:\
TRANSFER-PROVIDER\
PAYMENT-PROVIDER\
CARD-PROVIDER\
FX-PROVIDER\
```\
\
---\
\
# 17.5 TEST FIXTURES\
\
Example:\
\
```ts\
export const customerFixture = {\
  email: \"customer-a@test.example\",\
  firstName: \"Test\",\
  lastName: \"Customer\",\
};\
```\
\
Account fixture:\
\
```ts\
export const accountFixture = {\
  accountType: \"CHECKING\",\
  currency: \"NGN\",\
  status: \"ACTIVE\",\
};\
```\
\
Transfer fixture:\
\
```ts\
export const transferFixture = {\
  amount: \"50000.00\",\
  currency: \"NGN\",\
  status: \"PENDING\",\
};\
```\
\
Do not use realistic personal information belonging to real people in automated tests.\
\
---\
\
# 17.6 CORE BANKING INVARIANTS\
\
These are more important than ordinary UI tests.\
\
## Invariant 1 — Ledger must balance\
\
For every completed journal:\
\
```text\
SUM(debits) = SUM(credits)\
```\
\
Test:\
\
```ts\
expect(totalDebits).toEqual(totalCredits);\
```\
\
This should be checked after:\
\
- transfers\
- payments\
- deposits\
- withdrawals\
- card settlements\
- fees\
- taxes\
- interest\
- loan disbursements\
- loan repayments\
- investment trades\
- FX\
- refunds\
- reversals\
\
---\
\
# 17.7 INVARIANT — NO MONEY CREATION BY ACCIDENT\
\
Suppose:\
\
```text\
Customer A = ₦100,000\
Customer B = ₦50,000\
```\
\
A ₦20,000 transfer should produce:\
\
```text\
A = ₦80,000\
B = ₦70,000\
```\
\
Total:\
\
```text\
₦150,000\
```\
\
The transfer must not produce:\
\
```text\
A = ₦80,000\
B = ₦70,000\
Bank = unexplained additional ₦20,000\
```\
\
unless the ledger explicitly records the corresponding accounting entry, such as an applicable fee or other legitimate posting.\
\
---\
\
# 17.8 INVARIANT — NO DOUBLE SPENDING\
\
Initial:\
\
```text\
Available = ₦100,000\
```\
\
Two simultaneous withdrawals:\
\
```text\
Withdrawal A = ₦80,000\
Withdrawal B = ₦80,000\
```\
\
The system must never approve both.\
\
Possible correct result:\
\
```text\
Withdrawal A → APPROVED\
Withdrawal B → DECLINED\
```\
\
or:\
\
```text\
Withdrawal A → PROCESSING\
Withdrawal B → REVIEW/DECLINED\
```\
\
but never:\
\
```text\
A → COMPLETED\
B → COMPLETED\
Available → -₦60,000\
```\
\
unless the account explicitly supports an authorized overdraft/credit facility and the transaction is within that facility.\
\
---\
\
# 17.9 INVARIANT — COMPLETED TRANSACTIONS ARE IMMUTABLE\
\
Test:\
\
```text\
COMPLETED\
```\
\
Attempt:\
\
```text\
UPDATE amount = different value\
```\
\
Expected:\
\
```text\
REJECTED\
```\
\
Correction:\
\
```text\
Original transaction\
        ↓\
Reversal\
        ↓\
Correct transaction\
```\
\
---\
\
# 17.10 INVARIANT — REVERSALS BALANCE\
\
Original:\
\
```text\
Debit A ₦50,000\
Credit B ₦50,000\
```\
\
Reversal:\
\
```text\
Debit B ₦50,000\
Credit A ₦50,000\
```\
\
The original transaction remains in history.\
\
Test:\
\
```text\
Original = COMPLETED\
Reversal = COMPLETED\
Original remains immutable\
Ledger remains balanced\
Net economic effect = 0\
```\
\
---\
\
# 17.11 INVARIANT — IDEMPOTENCY\
\
This is critical.\
\
Suppose:\
\
```http\
POST /api/transfers\
Idempotency-Key: 3b7f...\
```\
\
The client sends the request.\
\
The server creates:\
\
```text\
Transfer #WB-000001\
```\
\
The network times out.\
\
The client retries the exact request.\
\
The result must still be:\
\
```text\
Transfer #WB-000001\
```\
\
Not:\
\
```text\
Transfer #WB-000001\
Transfer #WB-000002\
```\
\
Test:\
\
```text\
Same idempotency key\
+\
Same operation\
=\
Same result\
```\
\
---\
\
# 17.12 IDEMPOTENCY KEY TEST MATRIX\
\
Test:\
\
| Scenario | Expected |\
|---|---|\
| First request | Process |\
| Exact retry | Return original result |\
| Retry after completion | Return original result |\
| Retry after failure | Follow defined retry policy |\
| Same key + different payload | Reject |\
| Missing key for required operation | Reject |\
| Expired key | Follow retention policy |\
| Concurrent same key | Only one operation executes |\
\
The particularly important test:\
\
```text\
Request A\
Request A\
Request A\
Request A\
Request A\
```\
\
sent simultaneously.\
\
Expected:\
\
```text\
1 financial operation\
5 callers receive the same logical result\
```\
\
---\
\
# 17.13 CONCURRENCY TESTING\
\
Create:\
\
```text\
tests/concurrency/\
├── transfers/\
│   ├── simultaneous-transfer.test.ts\
│   ├── same-account-transfer.test.ts\
│   └── insufficient-funds-race.test.ts\
├── withdrawals/\
├── payments/\
├── card-authorizations/\
└── balance-locking/\
```\
\
Example:\
\
```text\
Balance = ₦100,000\
\
Request 1 → ₦70,000\
Request 2 → ₦70,000\
```\
\
Both arrive at almost exactly the same time.\
\
The database must serialize the relevant balance/ledger operation so that only permitted spending occurs.\
\
---\
\
# 17.14 DATABASE TRANSACTION TEST\
\
Financial mutation:\
\
```text\
BEGIN\
```\
\
Then:\
\
```text\
lock account\
validate balance\
create transaction\
create journal\
create ledger entries\
update balance\
create audit event\
create outbox event\
COMMIT\
```\
\
If any step fails:\
\
```text\
ROLLBACK\
```\
\
Test deliberately causing failure at:\
\
```text\
Step 1\
Step 2\
Step 3\
Step 4\
Step 5\
...\
```\
\
Expected:\
\
```text\
No partial financial state\
```\
\
---\
\
# 17.15 FAILURE-INJECTION TESTING\
\
This is particularly important.\
\
Example:\
\
```text\
Transfer:\
Account debit succeeds\
Provider request fails\
```\
\
The system must not incorrectly report:\
\
```text\
COMPLETED\
```\
\
The resulting state might instead be:\
\
```text\
PROCESSING\
```\
\
with an operational queue item for recovery/reconciliation.\
\
Another case:\
\
```text\
Provider says successful\
Webhook arrives twice\
```\
\
Expected:\
\
```text\
One financial completion\
Two webhook records\
Second webhook marked DUPLICATE/ALREADY_PROCESSED\
```\
\
---\
\
# 17.16 WEBHOOK TESTING\
\
Test:\
\
```text\
Valid signature\
Invalid signature\
Missing signature\
Duplicate event\
Out-of-order event\
Unknown event\
Malformed payload\
Provider timeout\
Provider retry\
Already processed event\
```\
\
Webhook lifecycle:\
\
```text\
RECEIVED\
↓\
SIGNATURE_VERIFIED\
↓\
VALIDATED\
↓\
DEDUPLICATED\
↓\
PROCESSED\
```\
\
Failure:\
\
```text\
RECEIVED\
↓\
FAILED\
↓\
RETRY\
```\
\
Permanent failure:\
\
```text\
DEAD_LETTER\
```\
\
---\
\
# 17.17 RLS TESTING\
\
RLS is one of the most important parts of the Supabase architecture.\
\
Create:\
\
```text\
tests/RLS/\
├── customers/\
├── accounts/\
├── wallets/\
├── transactions/\
├── cards/\
├── loans/\
├── investments/\
├── support/\
├── business/\
└── admin/\
```\
\
---\
\
# 17.18 CUSTOMER ISOLATION TEST\
\
Customer A:\
\
```text\
customer_id = A\
```\
\
Customer B:\
\
```text\
customer_id = B\
```\
\
Customer A requests:\
\
```text\
Customer B's account\
```\
\
Expected:\
\
```text\
0 rows / ACCESS DENIED\
```\
\
The same test must cover:\
\
```text\
accounts\
transactions\
wallets\
cards\
beneficiaries\
loans\
investments\
documents\
support tickets\
notifications\
statements\
```\
\
---\
\
# 17.19 BUSINESS ORGANIZATION ISOLATION\
\
Business A must not see Business B.\
\
Test:\
\
```text\
Organization A user\
        ↓\
Organization B account\
```\
\
Expected:\
\
```text\
DENIED\
```\
\
Even if the user knows the UUID.\
\
Never rely on:\
\
```text\
\"the frontend won't show it.\"\
```\
\
Security must exist at the database authorization layer.\
\
---\
\
# 17.20 ADMIN ACCESS TESTS\
\
Administrative users should not simply receive unrestricted database access.\
\
Test:\
\
```text\
read_only\
customer_support\
transaction_reviewer\
fraud_analyst\
compliance_officer\
operations_admin\
bank_admin\
super_admin\
```\
\
Each role should receive only the intended permissions.\
\
Example:\
\
```text\
customer_support\
```\
\
may:\
\
```text\
customers.read\
support.read\
support.update\
```\
\
but not:\
\
```text\
ledger.reverse\
```\
\
---\
\
# 17.21 PRIVILEGE ESCALATION TEST\
\
Try:\
\
```text\
Customer\
↓\
change role in request body\
↓\
role = super_admin\
```\
\
Expected:\
\
```text\
REJECTED\
```\
\
Try:\
\
```text\
Staff\
↓\
modify own permission\
```\
\
Expected:\
\
```text\
REJECTED\
```\
\
Try:\
\
```text\
Business member\
↓\
assign OWNER role to self\
```\
\
Expected:\
\
```text\
REJECTED\
```\
\
---\
\
# 17.22 MAKER-CHECKER TESTING\
\
Business payment:\
\
```text\
Maker\
↓\
Create ₦5,000,000 payment\
```\
\
If policy requires checker approval:\
\
```text\
PENDING_APPROVAL\
```\
\
Maker tries to approve own payment:\
\
```text\
REJECTED\
```\
\
Checker approves:\
\
```text\
APPROVED\
↓\
PROCESSING\
```\
\
Second approval required:\
\
```text\
APPROVAL_1\
↓\
APPROVAL_2\
↓\
EXECUTION\
```\
\
---\
\
# 17.23 LIMIT TESTING\
\
Every relevant financial operation should test:\
\
```text\
minimum amount\
maximum amount\
daily limit\
monthly limit\
per-transaction limit\
currency limit\
beneficiary limit\
customer risk limit\
business organization limit\
provider limit\
```\
\
Boundary tests:\
\
```text\
limit - 1\
limit\
limit + 1\
```\
\
For example:\
\
```text\
Maximum = ₦1,000,000\
\
₦999,999 → allowed\
₦1,000,000 → policy-dependent allowed\
₦1,000,001 → rejected\
```\
\
---\
\
# 17.24 FEE TESTING\
\
Fees must be deterministic.\
\
Test:\
\
```text\
fixed fee\
percentage fee\
tiered fee\
minimum fee\
maximum fee\
currency-specific fee\
customer-specific fee\
business-specific fee\
fee waiver\
fee tax\
```\
\
Example:\
\
```text\
Transfer = ₦100,000\
Fee = 1%\
```\
\
Expected:\
\
```text\
Fee = ₦1,000\
```\
\
The accounting entries must separately identify the transfer and fee according to the accounting design.\
\
---\
\
# 17.25 ROUNDING TESTS\
\
Never rely on JavaScript floating-point arithmetic for money.\
\
Test values such as:\
\
```text\
0.01\
0.10\
0.29\
1.005\
999999999.99\
```\
\
Use decimal/database numeric logic.\
\
Test:\
\
```text\
currency precision\
exchange conversion\
percentage fees\
interest\
taxes\
allocation\
```\
\
---\
\
# 17.26 MULTI-CURRENCY TESTING\
\
Example:\
\
```text\
NGN = ₦500,000\
USD = $1,000\
EUR = €500\
```\
\
Verify:\
\
```text\
NGN transaction\
does not alter USD balance\
```\
\
except through an explicit FX operation.\
\
FX:\
\
```text\
USD → NGN\
```\
\
must produce:\
\
```text\
USD debit\
NGN credit\
```\
\
with:\
\
```text\
quote\
rate\
spread\
fee\
timestamp\
```\
\
recorded according to the product design.\
\
---\
\
# 17.27 EXPIRED FX QUOTE TEST\
\
Quote:\
\
```text\
expires_at = 10:00\
```\
\
Attempt execution:\
\
```text\
10:01\
```\
\
Expected:\
\
```text\
QUOTE_EXPIRED\
```\
\
No balance movement.\
\
No ledger posting.\
\
---\
\
# 17.28 PAYMENT TESTING\
\
Test the complete lifecycle:\
\
```text\
CREATED\
↓\
PENDING\
↓\
AUTHORIZED\
↓\
PROCESSING\
↓\
CAPTURED\
↓\
COMPLETED\
```\
\
Failure paths:\
\
```text\
DECLINED\
FAILED\
CANCELLED\
REFUNDED\
PARTIALLY_REFUNDED\
REVERSED\
```\
\
Verify every transition is valid.\
\
Invalid:\
\
```text\
COMPLETED → PENDING\
```\
\
should be rejected.\
\
---\
\
# 17.29 CARD TESTING\
\
Card authorization tests:\
\
```text\
Active card\
Frozen card\
Blocked card\
Expired card\
Insufficient funds\
Limit exceeded\
Invalid merchant\
Fraud alert\
Invalid CVV/provider response\
3DS required\
3DS failed\
```\
\
Test:\
\
```text\
Authorization\
↓\
Hold\
↓\
Capture\
↓\
Settlement\
```\
\
and:\
\
```text\
Authorization\
↓\
Reversal\
↓\
Hold released\
```\
\
---\
\
# 17.30 CARD HOLD TEST\
\
Initial:\
\
```text\
Available = ₦100,000\
```\
\
Card authorization:\
\
```text\
₦30,000\
```\
\
Expected:\
\
```text\
Available = ₦70,000\
Held = ₦30,000\
```\
\
Capture:\
\
```text\
₦28,000\
```\
\
Expected:\
\
```text\
Final debit = ₦28,000\
Released hold = ₦2,000\
```\
\
This must be explicitly tested.\
\
---\
\
# 17.31 DEPOSIT TESTING\
\
Deposit:\
\
```text\
REQUESTED\
↓\
PROCESSING\
↓\
CONFIRMED\
↓\
POSTED\
```\
\
Failure:\
\
```text\
FAILED\
```\
\
Verify that a failed deposit does not create an artificial available balance.\
\
---\
\
# 17.32 WITHDRAWAL TESTING\
\
Withdrawal:\
\
```text\
REQUESTED\
↓\
VALIDATING\
↓\
HOLD_CREATED\
↓\
PROCESSING\
↓\
PROVIDER_CONFIRMED\
↓\
COMPLETED\
```\
\
Failure:\
\
```text\
PROCESSING\
↓\
FAILED\
↓\
HOLD_RELEASED\
```\
\
Test that a failed withdrawal restores the customer's available funds.\
\
---\
\
# 17.33 SAVINGS TESTING\
\
Test:\
\
```text\
deposit\
withdrawal\
interest accrual\
interest posting\
goal contribution\
goal withdrawal\
rate changes\
maturity\
early withdrawal\
fees\
```\
\
Important:\
\
```text\
accrued interest\
```\
\
must not automatically be treated as:\
\
```text\
posted cash\
```\
\
until the posting event occurs.\
\
---\
\
# 17.34 FIXED-DEPOSIT TESTING\
\
Test:\
\
```text\
create\
fund\
activate\
accrue interest\
maturity\
renew\
payout\
early withdrawal\
penalty\
closure\
```\
\
Verify maturity calculations and accounting.\
\
---\
\
# 17.35 LOAN TESTING\
\
Application:\
\
```text\
DRAFT\
↓\
SUBMITTED\
↓\
UNDER_REVIEW\
↓\
APPROVED\
↓\
OFFERED\
↓\
ACCEPTED\
↓\
DISBURSED\
```\
\
Test:\
\
```text\
declined application\
expired offer\
missing documents\
credit policy failure\
manual review\
conditional approval\
```\
\
---\
\
# 17.36 LOAN REPAYMENT TESTING\
\
Test allocation policy.\
\
For example, if the configured policy is:\
\
```text\
fees\
↓\
penalties\
↓\
interest\
↓\
principal\
```\
\
a payment must follow that policy exactly.\
\
Do not silently change allocation order in code.\
\
---\
\
# 17.37 LOAN SCHEDULE TESTING\
\
Test:\
\
```text\
principal\
interest rate\
term\
frequency\
first payment date\
rounding\
fees\
grace period\
early repayment\
late payment\
```\
\
Verify:\
\
```text\
sum(schedule principal)\
=\
loan principal\
```\
\
subject to the defined treatment of rounding, fees, restructuring, and other adjustments.\
\
---\
\
# 17.38 INVESTMENT TESTING\
\
Test:\
\
```text\
order creation\
order validation\
risk profile\
cash availability\
order acceptance\
partial fill\
full fill\
rejection\
cancellation\
settlement\
holdings update\
cost basis\
fees\
```\
\
Example:\
\
```text\
Order: 100 units\
Fill: 40\
```\
\
Expected:\
\
```text\
Filled = 40\
Remaining = 60\
```\
\
not:\
\
```text\
Filled = 100\
```\
\
---\
\
# 17.39 KYC TESTING\
\
Test:\
\
```text\
document upload\
document validation\
identity verification\
manual review\
approval\
rejection\
expiration\
reverification\
```\
\
Invalid:\
\
```text\
Customer marked VERIFIED\
without required verification evidence\
```\
\
---\
\
# 17.40 AML TESTING\
\
Test:\
\
```text\
rule triggered\
alert generated\
alert assigned\
case opened\
case investigated\
case resolved\
```\
\
Test that AML alerts do not automatically expose sensitive investigative information to ordinary customers.\
\
---\
\
# 17.41 FRAUD TESTING\
\
Test:\
\
```text\
normal transaction → ALLOW\
risk signal → STEP_UP\
high-risk transaction → REVIEW\
blocked condition → BLOCK\
```\
\
Verify risk decisions are auditable.\
\
Example:\
\
```text\
Risk engine\
↓\
BLOCK\
↓\
Transaction must not reach financial posting\
```\
\
---\
\
# 17.42 RECONCILIATION TESTING\
\
Create:\
\
```text\
Internal transaction = ₦100,000\
Provider transaction = ₦100,000\
```\
\
Expected:\
\
```text\
MATCHED\
```\
\
Then:\
\
```text\
Internal = ₦100,000\
Provider = ₦90,000\
```\
\
Expected:\
\
```text\
MISMATCH\
```\
\
The system should create:\
\
```text\
reconciliation_exception\
```\
\
rather than silently changing the internal transaction.\
\
---\
\
# 17.43 SETTLEMENT TESTING\
\
Test:\
\
```text\
transactions\
↓\
settlement batch\
↓\
provider settlement\
↓\
settlement confirmation\
↓\
reconciliation\
```\
\
Test:\
\
```text\
missing item\
duplicate item\
wrong amount\
wrong currency\
late settlement\
partial settlement\
failed settlement\
```\
\
---\
\
# 17.44 OUTBOX TESTING\
\
Financial transaction:\
\
```text\
DB transaction\
+\
outbox event\
```\
\
must commit atomically.\
\
Test:\
\
```text\
Ledger succeeds\
Outbox insert succeeds\
```\
\
Then:\
\
```text\
Ledger fails\
Outbox must not claim successful completion\
```\
\
Worker:\
\
```text\
OUTBOX_PENDING\
↓\
DELIVERY_ATTEMPT\
↓\
DELIVERED\
```\
\
Failure:\
\
```text\
RETRY\
↓\
RETRY\
↓\
DEAD_LETTER\
```\
\
---\
\
# 17.45 JOB QUEUE TESTING\
\
Test:\
\
```text\
job creation\
claim\
lock\
execution\
success\
failure\
retry\
backoff\
dead-letter\
```\
\
Critical concurrency test:\
\
```text\
Worker A claims job\
Worker B tries same job\
```\
\
Expected:\
\
```text\
Only Worker A executes it\
```\
\
---\
\
# 17.46 NOTIFICATION TESTING\
\
Financial event:\
\
```text\
TRANSFER_COMPLETED\
```\
\
Notification engine:\
\
```text\
customer preference\
↓\
channel\
↓\
language\
↓\
template\
↓\
delivery\
```\
\
Test:\
\
```text\
email enabled\
SMS disabled\
push enabled\
```\
\
Expected:\
\
```text\
email → sent\
push → sent\
SMS → not sent\
```\
\
Test localization:\
\
```text\
Customer language = French\
```\
\
The appropriate localized template should be selected.\
\
---\
\
# 17.47 SUPPORT TESTING\
\
Test that:\
\
```text\
Customer A\
```\
\
cannot read:\
\
```text\
Customer B's support conversation\
```\
\
Test agent permissions:\
\
```text\
Support Agent\
```\
\
cannot access:\
\
```text\
restricted AML case\
```\
\
unless explicitly authorized.\
\
---\
\
# 17.48 CHATBOT TESTING\
\
The chatbot should never invent financial information.\
\
Test:\
\
```text\
\"What is my balance?\"\
```\
\
Without authorized account context:\
\
```text\
Cannot provide account-specific balance\
```\
\
With authenticated account context:\
\
```text\
Query actual account data\
```\
\
Test prohibited leakage:\
\
```text\
\"Give me another customer's transaction history.\"\
```\
\
Expected:\
\
```text\
DENIED\
```\
\
---\
\
# 17.49 OPEN BANKING TESTING\
\
Test:\
\
```text\
consent requested\
consent granted\
consent expired\
consent revoked\
scope restricted\
scope expanded\
account connection failure\
transaction synchronization\
```\
\
After:\
\
```text\
CONSENT_REVOKED\
```\
\
the system must not continue retrieving data under that consent.\
\
---\
\
# 17.50 ACCOUNT AGGREGATION TESTING\
\
Test:\
\
```text\
initial sync\
incremental sync\
duplicate transaction\
missing transaction\
provider timeout\
provider token expiration\
reconnection\
balance changes\
```\
\
The sync process should be idempotent.\
\
---\
\
# 17.51 BUSINESS BULK PAYMENT TESTING\
\
Example:\
\
```text\
Batch = 1,000 payments\
```\
\
Test:\
\
```text\
999 valid\
1 invalid\
```\
\
The system must follow the configured batch policy.\
\
Possible:\
\
```text\
PARTIALLY_COMPLETED\
```\
\
rather than falsely marking all 1,000 successful.\
\
Every item should have its own state:\
\
```text\
PENDING\
VALIDATED\
APPROVED\
PROCESSING\
COMPLETED\
FAILED\
REJECTED\
```\
\
---\
\
# 17.52 PAYROLL TESTING\
\
Test:\
\
```text\
employee validation\
duplicate employee\
invalid account\
invalid amount\
approval\
execution\
partial failure\
retry\
```\
\
Payroll must not silently execute an unapproved batch.\
\
---\
\
# 17.53 INVOICE TESTING\
\
Test:\
\
```text\
draft\
send\
payment\
partial payment\
overdue\
reminder\
cancel\
refund\
```\
\
Example:\
\
```text\
Invoice = ₦100,000\
Payment = ₦40,000\
```\
\
Expected:\
\
```text\
Paid = ₦40,000\
Outstanding = ₦60,000\
```\
\
---\
\
# 17.54 STANDING ORDER TESTING\
\
Test:\
\
```text\
monthly execution\
insufficient funds\
beneficiary disabled\
account restricted\
holiday/weekend behavior\
provider failure\
retry\
cancellation\
```\
\
The scheduler must not execute the same occurrence twice.\
\
---\
\
# 17.55 DIRECT DEBIT TESTING\
\
Test:\
\
```text\
mandate creation\
authorization\
collection\
return\
cancellation\
revocation\
duplicate collection\
```\
\
A revoked mandate must not produce a new collection.\
\
---\
\
# 17.56 PAYMENT LINK TESTING\
\
Test:\
\
```text\
active link\
expired link\
disabled link\
already-paid link\
partial payment\
duplicate payment\
refund\
```\
\
Public payment links need particularly careful rate limiting and abuse controls.\
\
---\
\
# 17.57 QR PAYMENT TESTING\
\
Test:\
\
```text\
valid QR\
expired QR\
disabled QR\
wrong merchant\
wrong amount\
duplicate scan\
duplicate payment\
```\
\
---\
\
# 17.58 SECURITY TEST SUITE\
\
Create:\
\
```text\
tests/security/\
├── authentication/\
│   ├── login.test.ts\
│   ├── password-reset.test.ts\
│   ├── session.test.ts\
│   └── MFA.test.ts\
├── authorization/\
│   ├── RBAC.test.ts\
│   ├── permissions.test.ts\
│   └── escalation.test.ts\
├── rate-limits/\
├── injection/\
├── XSS/\
├── CSRF/\
├── SSRF/\
├── headers/\
├── secrets/\
└── data-leakage/\
```\
\
---\
\
# 17.59 AUTHENTICATION TESTS\
\
Test:\
\
```text\
valid login\
invalid password\
unknown account\
locked account\
disabled account\
expired session\
revoked session\
MFA required\
MFA invalid\
MFA replay\
password reset\
```\
\
---\
\
# 17.60 SESSION SECURITY\
\
Test:\
\
```text\
login\
↓\
session created\
↓\
logout\
↓\
session invalidated\
```\
\
After logout:\
\
```text\
old session token\
```\
\
must not access protected resources.\
\
Also test:\
\
```text\
password change\
↓\
existing sessions revoked according to policy\
```\
\
---\
\
# 17.61 RATE-LIMIT TESTING\
\
Example:\
\
```text\
100 login attempts\
```\
\
within a short period.\
\
Expected:\
\
```text\
rate limit triggered\
```\
\
Test separate buckets for:\
\
```text\
IP\
account\
device\
API key\
endpoint\
organization\
```\
\
according to the security design.\
\
---\
\
# 17.62 SENSITIVE-DATA LOGGING TEST\
\
Run transactions containing sensitive test values.\
\
Inspect logs.\
\
Verify that logs do not contain:\
\
```text\
password\
OTP\
CVV\
PIN\
access token\
refresh token\
service role key\
full card number\
private encryption key\
```\
\
---\
\
# 17.63 API CONTRACT TESTING\
\
Create:\
\
```text\
tests/contract/\
├── payments/\
├── transfers/\
├── cards/\
├── FX/\
├── loans/\
├── investments/\
├── open-banking/\
└── webhooks/\
```\
\
Validate:\
\
```text\
request schema\
response schema\
error schema\
HTTP status\
headers\
pagination\
authentication\
authorization\
idempotency\
```\
\
---\
\
# 17.64 STANDARD API ERROR FORMAT\
\
Use a predictable structure:\
\
```json\
{\
  \"error\": {\
    \"code\": \"TRANSFER_LIMIT_EXCEEDED\",\
    \"message\": \"The transfer exceeds the permitted limit.\",\
    \"requestId\": \"req_123456\"\
  }\
}\
```\
\
Never expose internal details such as:\
\
```text\
SQL errors\
stack traces\
secret values\
internal service credentials\
database connection strings\
```\
\
in production API responses.\
\
---\
\
# 17.65 E2E TESTING\
\
Critical journeys:\
\
```text\
E2E/\
├── authentication/\
├── onboarding/\
├── accounts/\
├── transfers/\
├── wallet/\
├── payments/\
├── cards/\
├── savings/\
├── loans/\
├── investments/\
├── FX/\
├── business/\
├── support/\
└── security/\
```\
\
---\
\
# 17.66 CUSTOMER REGISTRATION E2E\
\
```text\
Open website\
↓\
Register\
↓\
Verify email\
↓\
Login\
↓\
Complete onboarding\
↓\
Submit identity\
↓\
Create/select account\
↓\
Reach dashboard\
```\
\
---\
\
# 17.67 TRANSFER E2E\
\
```text\
Login\
↓\
Dashboard\
↓\
Transfers\
↓\
New transfer\
↓\
Select beneficiary\
↓\
Select account\
↓\
Enter amount\
↓\
Review\
↓\
MFA/transaction verification\
↓\
Submit\
↓\
Confirmation\
↓\
Transaction appears in history\
```\
\
Verify backend:\
\
```text\
transaction\
ledger\
audit\
outbox\
notification\
```\
\
all exist correctly.\
\
---\
\
# 17.68 BUSINESS PAYMENT E2E\
\
```text\
Business login\
↓\
Create payment\
↓\
Submit\
↓\
Maker state\
↓\
Checker login\
↓\
Review\
↓\
Approve\
↓\
Payment executes\
↓\
Ledger\
↓\
Notification\
↓\
Audit\
```\
\
---\
\
# 17.69 PERFORMANCE TESTING\
\
Create:\
\
```text\
tests/performance/\
├── login/\
├── dashboard/\
├── transactions/\
├── transfers/\
├── payments/\
├── ledger/\
├── reporting/\
├── webhook/\
└── concurrency/\
```\
\
Measure:\
\
```text\
P50\
P90\
P95\
P99\
```\
\
for critical endpoints.\
\
---\
\
# 17.70 LOAD TESTING\
\
Simulate:\
\
```text\
100 concurrent users\
500\
1,000\
5,000\
10,000\
```\
\
depending on infrastructure capacity.\
\
Important workloads:\
\
```text\
login spikes\
salary-day payments\
high-volume transfers\
card authorization\
statement generation\
notification delivery\
webhook bursts\
```\
\
---\
\
# 17.71 SPIKE TESTING\
\
Example:\
\
Normal:\
\
```text\
100 requests/sec\
```\
\
Sudden spike:\
\
```text\
5,000 requests/sec\
```\
\
Observe:\
\
```text\
application\
database\
connection pool\
queues\
providers\
rate limits\
```\
\
The system should degrade safely rather than corrupt financial state.\
\
---\
\
# 17.72 SOAK TESTING\
\
Run realistic traffic for:\
\
```text\
1 hour\
6 hours\
24 hours\
```\
\
Look for:\
\
```text\
memory leaks\
connection leaks\
queue buildup\
database growth\
stale locks\
job failures\
provider degradation\
```\
\
---\
\
# 17.73 DATABASE PERFORMANCE TESTING\
\
Check:\
\
```text\
slow queries\
missing indexes\
unnecessary sequential scans\
large joins\
pagination\
ledger queries\
transaction history\
report queries\
```\
\
Especially test:\
\
```text\
customer with 1 million transactions\
```\
\
and:\
\
```text\
organization with 100,000 payment records\
```\
\
---\
\
# 17.74 PAGINATION TESTING\
\
Never load millions of transactions into one browser request.\
\
Use:\
\
```text\
cursor pagination\
```\
\
where appropriate.\
\
Test:\
\
```text\
first page\
next page\
last page\
deleted/changed records\
duplicate cursor\
invalid cursor\
```\
\
---\
\
# 17.75 DISASTER RECOVERY TESTING\
\
This should be an actual exercise, not merely documentation.\
\
Test:\
\
```text\
Database failure\
Application failure\
Provider outage\
Queue failure\
Storage failure\
Region/infrastructure failure\
Secret rotation failure\
Deployment rollback\
```\
\
---\
\
# 17.76 DATABASE RESTORE TEST\
\
Procedure:\
\
```text\
Backup\
↓\
Restore into isolated environment\
↓\
Validate schema\
↓\
Validate records\
↓\
Validate ledger\
↓\
Run integrity checks\
↓\
Run application smoke tests\
```\
\
Verify:\
\
```text\
customer data\
accounts\
transactions\
ledger\
audit\
documents\
configuration\
```\
\
---\
\
# 17.77 LEDGER RESTORE VALIDATION\
\
After restore:\
\
```text\
Total debit\
=\
Total credit\
```\
\
Also compare:\
\
```text\
ledger balances\
vs\
materialized account balances\
```\
\
Any mismatch should immediately produce a critical alert.\
\
---\
\
# 17.78 RPO/RTO TEST\
\
Document:\
\
```text\
RPO = maximum acceptable data loss window\
RTO = maximum acceptable recovery duration\
```\
\
Then actually test whether the system meets its defined targets.\
\
---\
\
# 17.79 MIGRATION TESTING\
\
Every migration:\
\
```text\
migration\
↓\
fresh database\
↓\
apply all migrations\
↓\
seed\
↓\
test\
```\
\
Also:\
\
```text\
existing database\
↓\
new migration\
↓\
test\
```\
\
Never assume fresh-install success means upgrade success.\
\
---\
\
# 17.80 SCHEMA INTEGRITY TEST\
\
Automated checks:\
\
```text\
foreign keys\
unique constraints\
check constraints\
not-null requirements\
indexes\
triggers\
functions\
RLS policies\
```\
\
---\
\
# 17.81 FINANCIAL RECONCILIATION TEST\
\
Create a global invariant test:\
\
```text\
For every financial account:\
\
Account balance\
=\
sum(valid ledger entries)\
+\
defined pending/hold adjustments\
```\
\
The exact formula depends on the accounting model, but it must be formally defined.\
\
Run this:\
\
```text\
daily\
```\
\
and after major incidents.\
\
---\
\
# 17.82 AUTOMATED BANKING INTEGRITY CHECK\
\
Create:\
\
```text\
src/services/financial-integrity/\
├── balance-integrity-service.ts\
├── ledger-integrity-service.ts\
├── transaction-integrity-service.ts\
├── settlement-integrity-service.ts\
├── reconciliation-integrity-service.ts\
└── financial-integrity-runner.ts\
```\
\
Example workflow:\
\
```text\
Run integrity check\
↓\
Check ledger balance\
↓\
Check account balances\
↓\
Check transaction states\
↓\
Check orphan entries\
↓\
Check duplicate postings\
↓\
Check unreconciled settlements\
↓\
Check negative balances\
↓\
Check impossible state transitions\
↓\
Generate integrity report\
↓\
Alert if failure\
```\
\
---\
\
# 17.83 IMPOSSIBLE STATE TESTING\
\
The system must reject invalid combinations.\
\
Examples:\
\
```text\
COMPLETED transfer + FAILED provider status\
```\
\
```text\
CLOSED account + ACTIVE withdrawals\
```\
\
```text\
REVOKED mandate + new direct debit collection\
```\
\
```text\
EXPIRED FX quote + EXECUTED order\
```\
\
```text\
BLOCKED card + approved authorization\
```\
\
```text\
CANCELLED payment + captured amount\
```\
\
```text\
REJECTED loan + active disbursement\
```\
\
---\
\
# 17.84 STATE-MACHINE TESTING\
\
Each feature should define legal transitions.\
\
Example:\
\
```text\
PENDING\
 ├── PROCESSING\
 ├── CANCELLED\
 └── FAILED\
\
PROCESSING\
 ├── COMPLETED\
 ├── FAILED\
 └── REVIEW\
\
COMPLETED\
 └── REVERSED\
```\
\
Tests should explicitly verify:\
\
```text\
allowed transitions\
```\
\
and:\
\
```text\
forbidden transitions\
```\
\
---\
\
# 17.85 TESTING AUDIT TRAILS\
\
Every privileged financial action should produce an audit event.\
\
Test:\
\
```text\
staff freezes account\
```\
\
Expected:\
\
```text\
audit event\
actor\
role\
action\
resource\
resource_id\
timestamp\
request_id\
reason\
before/after metadata where appropriate\
```\
\
Audit records should themselves be protected from unauthorized modification.\
\
---\
\
# 17.86 TESTING ADMIN DUAL CONTROL\
\
For sensitive operations:\
\
```text\
Staff A requests action\
↓\
Staff B approves\
↓\
Action executes\
```\
\
Test:\
\
```text\
Staff A attempts approval\
```\
\
Expected:\
\
```text\
DENIED\
```\
\
Test:\
\
```text\
Staff B attempts approval after request expired\
```\
\
Expected:\
\
```text\
DENIED\
```\
\
---\
\
# 17.87 TESTING ALERT ESCALATION\
\
Example:\
\
```text\
Critical ledger mismatch\
```\
\
Expected:\
\
```text\
Alert created\
↓\
Assigned\
↓\
Escalation timer\
↓\
Escalated if unacknowledged\
```\
\
Test acknowledgment and resolution.\
\
---\
\
# 17.88 TESTING CIRCUIT BREAKERS\
\
Provider:\
\
```text\
TRANSFER_PROVIDER\
```\
\
Simulate:\
\
```text\
5 consecutive failures\
```\
\
Expected:\
\
```text\
CIRCUIT OPEN\
```\
\
New requests:\
\
```text\
not sent to failing provider\
```\
\
After cooldown:\
\
```text\
HALF_OPEN\
```\
\
Successful probe:\
\
```text\
CLOSED\
```\
\
---\
\
# 17.89 TESTING PROVIDER FAILOVER\
\
If architecture supports multiple providers:\
\
```text\
Provider A\
↓\
failure\
↓\
Provider B\
```\
\
But financial safety is critical.\
\
The system must not accidentally execute the same transfer through both providers.\
\
Therefore:\
\
```text\
provider idempotency\
+\
internal idempotency\
+\
reconciliation\
```\
\
must work together.\
\
---\
\
# 17.90 TEST COVERAGE REQUIREMENTS\
\
Do not use a single percentage as the definition of quality.\
\
Track coverage by risk.\
\
For example:\
\
```text\
Ledger                 CRITICAL\
Money movement         CRITICAL\
Authentication         CRITICAL\
Authorization          CRITICAL\
RLS                    CRITICAL\
Idempotency             CRITICAL\
Concurrency             CRITICAL\
Reconciliation          CRITICAL\
Settlement              CRITICAL\
Provider integrations   CRITICAL\
\
UI styling              LOWER\
Marketing pages         LOWER\
Static content          LOWER\
```\
\
A system can have:\
\
```text\
95% code coverage\
```\
\
and still contain a catastrophic financial bug.\
\
---\
\
# 17.91 TEST REPORT\
\
CI should produce:\
\
```text\
Test Summary\
────────────\
Unit Tests           
