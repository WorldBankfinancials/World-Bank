# Phase 34.

Phase 34.\
\
Treasury is the layer that answers a different question from accounting:\
\
\u003e **“Does World Bank have the right amount of cash and liquidity, in the right currency, account, location, and time, to meet its obligations?”**\
\
Accounting tells us what the institution owns, owes, earns, and spends.\
\
Treasury manages **where money is, when it will be needed, and whether available liquidity is sufficient**.\
\
---\
\
# 35.1 — TREASURY ARCHITECTURE\
\
```text\
                    WORLD BANK\
                       │\
        ┌──────────────┼──────────────┐\
        ▼              ▼              ▼\
   Customer Cash   Settlement      Treasury\
   \u0026 Deposits      Accounts        Accounts\
        │              │              │\
        └──────────────┼──────────────┘\
                       ▼\
                CASH POSITION\
                       │\
        ┌──────────────┼───────────────┐\
        ▼              ▼               ▼\
   Available Cash   Expected Inflows   Expected Outflows\
        │              │               │\
        └──────────────┼───────────────┘\
                       ▼\
                LIQUIDITY POSITION\
                       │\
          ┌────────────┼─────────────┐\
          ▼            ▼             ▼\
       Buffers       Funding       Stress Tests\
          │            │             │\
          └────────────┼─────────────┘\
                       ▼\
                 TREASURY DECISION\
                       │\
             ┌─────────┼─────────┐\
             ▼         ▼         ▼\
          Transfer   Funding   Escalation\
```\
\
---\
\
# 35.2 — TREASURY FEATURE STRUCTURE\
\
Add:\
\
```text\
src/features/treasury/\
├── components/\
│   ├── treasury-dashboard.tsx\
│   ├── cash-position.tsx\
│   ├── liquidity-position.tsx\
│   ├── funding-position.tsx\
│   ├── currency-position.tsx\
│   ├── maturity-ladder.tsx\
│   ├── liquidity-buffer.tsx\
│   ├── stress-test.tsx\
│   └── treasury-alert.tsx\
│\
├── actions/\
│   ├── create-treasury-transfer.ts\
│   ├── approve-treasury-transfer.ts\
│   ├── create-funding-request.ts\
│   ├── approve-funding-request.ts\
│   └── run-stress-test.ts\
│\
├── queries/\
│   ├── get-cash-position.ts\
│   ├── get-liquidity-position.ts\
│   ├── get-currency-position.ts\
│   ├── get-maturity-ladder.ts\
│   └── get-treasury-alerts.ts\
│\
├── services/\
│   ├── treasury-service.ts\
│   ├── cash-position-service.ts\
│   ├── liquidity-service.ts\
│   ├── funding-service.ts\
│   ├── currency-position-service.ts\
│   ├── maturity-service.ts\
│   └── stress-testing-service.ts\
│\
├── workflows/\
│   ├── daily-treasury-workflow.ts\
│   ├── intraday-liquidity-workflow.ts\
│   ├── funding-workflow.ts\
│   └── liquidity-stress-workflow.ts\
│\
├── schemas/\
├── types/\
└── index.ts\
```\
\
---\
\
# 35.3 — DATABASE MIGRATIONS\
\
Continue the migration sequence:\
\
```text\
205_treasury_accounts.sql\
206_treasury_positions.sql\
207_cash_positions.sql\
208_liquidity_positions.sql\
209_liquidity_forecasts.sql\
210_cash_flows.sql\
211_funding_sources.sql\
212_funding_transactions.sql\
213_treasury_transfers.sql\
214_currency_positions.sql\
215_maturity_ladders.sql\
216_liquidity_buffers.sql\
217_stress_scenarios.sql\
218_stress_test_runs.sql\
219_treasury_limits.sql\
220_treasury_alerts.sql\
221_treasury_rls.sql\
222_treasury_indexes.sql\
223_treasury_functions.sql\
```\
\
---\
\
# 35.4 — TREASURY ACCOUNTS\
\
Not every bank account used by the institution is a customer account.\
\
Treasury needs its own representation.\
\
```sql\
create table public.treasury_accounts (\
  id uuid primary key default gen_random_uuid(),\
\
  account_name text not null,\
\
  account_type text not null\
    check (account_type in (\
      'OPERATING',\
      'SETTLEMENT',\
      'NOSTRO',\
      'VOSTRO',\
      'RESERVE',\
      'CASH_VAULT',\
      'BRANCH_CASH',\
      'ATM_CASH',\
      'PROVIDER',\
      'INVESTMENT'\
    )),\
\
  institution_name text,\
\
  external_account_reference text,\
\
  currency text not null,\
\
  ledger_account_id uuid,\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'ACTIVE',\
      'RESTRICTED',\
      'FROZEN',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
This creates:\
\
```text\
Treasury account\
       ↓\
External account/reference\
       ↓\
Internal ledger account\
```\
\
---\
\
# 35.5 — WHY TREASURY ACCOUNTS ARE DIFFERENT\
\
Example:\
\
```text\
Customer Account\
    ↓\
Customer owns the money economically\
```\
\
while:\
\
```text\
Treasury Settlement Account\
    ↓\
Institution controls the account\
    ↓\
Used to settle obligations\
```\
\
The two must never be confused.\
\
---\
\
# 35.6 — CASH POSITION\
\
The cash-position engine calculates:\
\
```text\
Available cash\
+\
Expected near-term inflows\
-\
Expected near-term outflows\
=\
Projected liquidity\
```\
\
But it must also distinguish:\
\
```text\
restricted cash\
unavailable cash\
held cash\
settlement cash\
operational cash\
reserve cash\
```\
\
---\
\
# 35.7 — CASH POSITION TABLE\
\
```sql\
create table public.cash_positions (\
  id uuid primary key default gen_random_uuid(),\
\
  business_date date not null,\
\
  treasury_account_id uuid not null,\
\
  currency text not null,\
\
  opening_balance numeric(38,18) not null default 0,\
\
  inflows numeric(38,18) not null default 0,\
\
  outflows numeric(38,18) not null default 0,\
\
  closing_balance numeric(38,18) not null default 0,\
\
  available_balance numeric(38,18) not null default 0,\
\
  restricted_balance numeric(38,18) not null default 0,\
\
  created_at timestamptz not null default now(),\
\
  unique(\
    business_date,\
    treasury_account_id,\
    currency\
  )\
);\
```\
\
---\
\
# 35.8 — CASH POSITION FORMULA\
\
```text\
Closing\
=\
Opening\
+\
Inflows\
-\
Outflows\
+\
Approved Adjustments\
```\
\
And:\
\
```text\
Available\
\u003c=\
Closing\
```\
\
because some funds may be restricted.\
\
---\
\
# 35.9 — LIQUIDITY POSITION\
\
Liquidity is broader than cash.\
\
For example:\
\
```text\
Cash\
+\
Highly liquid assets\
+\
Expected settlement receipts\
+\
Expected customer inflows\
-\
Expected obligations\
-\
Expected settlement outflows\
=\
Liquidity position\
```\
\
The institution's actual regulatory liquidity methodology should be implemented separately from this operational model.\
\
---\
\
# 35.10 — LIQUIDITY POSITIONS\
\
```sql\
create table public.liquidity_positions (\
  id uuid primary key default gen_random_uuid(),\
\
  business_date date not null,\
\
  currency text not null,\
\
  liquid_assets numeric(38,18) not null default 0,\
\
  expected_inflows numeric(38,18) not null default 0,\
\
  expected_outflows numeric(38,18) not null default 0,\
\
  restricted_liquidity numeric(38,18) not null default 0,\
\
  available_liquidity numeric(38,18) not null default 0,\
\
  projected_liquidity numeric(38,18) not null default 0,\
\
  created_at timestamptz not null default now(),\
\
  unique(\
    business_date,\
    currency\
  )\
);\
```\
\
---\
\
# 35.11 — CASH FLOWS\
\
Treasury needs future cash flows.\
\
```sql\
create table public.treasury_cash_flows (\
  id uuid primary key default gen_random_uuid(),\
\
  source_type text not null,\
\
  source_id uuid,\
\
  treasury_account_id uuid,\
\
  currency text not null,\
\
  amount numeric(38,18) not null,\
\
  direction text not null\
    check (direction in (\
      'INFLOW',\
      'OUTFLOW'\
    )),\
\
  expected_date timestamptz not null,\
\
  confidence text not null\
    check (confidence in (\
      'CONFIRMED',\
      'HIGH',\
      'MEDIUM',\
      'LOW',\
      'SCENARIO'\
    )),\
\
  status text not null\
    check (status in (\
      'EXPECTED',\
      'CONFIRMED',\
      'SETTLED',\
      'CANCELLED',\
      'EXPIRED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 35.12 — CASH FLOW SOURCES\
\
Possible sources:\
\
```text\
Customer deposits\
Customer withdrawals\
Card settlement\
Transfer settlement\
Loan disbursements\
Loan repayments\
Investment purchases\
Investment sales\
Interest payments\
Fee receipts\
Provider fees\
Taxes\
Payroll\
Operating expenses\
Treasury transfers\
Funding transactions\
```\
\
---\
\
# 35.13 — MATURITY LADDER\
\
Treasury needs to know not only **how much**, but **when**.\
\
Create buckets:\
\
```text\
TODAY\
1–7 DAYS\
8–30 DAYS\
31–90 DAYS\
91–180 DAYS\
181–365 DAYS\
1–2 YEARS\
2+ YEARS\
```\
\
Example:\
\
```text\
Maturity Ladder\
\
Bucket          Inflows       Outflows       Net\
------------------------------------------------\
Today           ₦400M         ₦380M          +₦20M\
1–7 days        ₦700M         ₦820M         -₦120M\
8–30 days       ₦1.2B         ₦900M         +₦300M\
31–90 days      ₦1.8B         ₦1.1B         +₦700M\
```\
\
This is a planning tool; regulatory liquidity calculations may require more specific classifications.\
\
---\
\
# 35.14 — MATURITY LADDER TABLE\
\
```sql\
create table public.treasury_maturity_ladders (\
  id uuid primary key default gen_random_uuid(),\
\
  business_date date not null,\
\
  currency text not null,\
\
  bucket text not null,\
\
  inflows numeric(38,18) not null default 0,\
\
  outflows numeric(38,18) not null default 0,\
\
  net_position numeric(38,18) not null default 0,\
\
  created_at timestamptz not null default now(),\
\
  unique(\
    business_date,\
    currency,\
    bucket\
  )\
);\
```\
\
---\
\
# 35.15 — LIQUIDITY BUFFER\
\
The bank can define an internal minimum liquidity buffer.\
\
```sql\
create table public.liquidity_buffers (\
  id uuid primary key default gen_random_uuid(),\
\
  currency text not null,\
\
  minimum_amount numeric(38,18) not null,\
\
  target_amount numeric(38,18) not null,\
\
  warning_threshold numeric(38,18) not null,\
\
  critical_threshold numeric(38,18) not null,\
\
  status text not null\
    check (status in (\
      'NORMAL',\
      'WARNING',\
      'CRITICAL'\
    )),\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz\
);\
```\
\
Example:\
\
```text\
Available liquidity\
        ↓\
Target\
        ↓\
Warning\
        ↓\
Critical\
```\
\
---\
\
# 35.16 — TREASURY ALERT\
\
If:\
\
```text\
Available liquidity \u003c warning threshold\
```\
\
create:\
\
```text\
TREASURY_LIQUIDITY_WARNING\
```\
\
If:\
\
```text\
Available liquidity \u003c critical threshold\
```\
\
create:\
\
```text\
TREASURY_LIQUIDITY_CRITICAL\
```\
\
These alerts should flow into the existing 
