# Phase 35:

Phase 35:\
\
```text id=\"p7q8r9\"\
224_pricing_products.sql\
225_pricing_versions.sql\
226_interest_products.sql\
227_interest_rates.sql\
228_interest_rate_tiers.sql\
229_interest_rate_overrides.sql\
230_interest_calculation_periods.sql\
231_interest_accruals.sql\
232_interest_accrual_entries.sql\
233_interest_postings.sql\
234_interest_adjustments.sql\
235_interest_reversals.sql\
236_fee_definitions.sql\
237_fee_versions.sql\
238_fee_rules.sql\
239_fee_calculations.sql\
240_fee_waivers.sql\
241_fee_reversals.sql\
242_tax_profiles.sql\
243_tax_rules.sql\
244_tax_calculations.sql\
245_tax_withholding.sql\
246_tax_postings.sql\
247_accrual_runs.sql\
248_accrual_run_items.sql\
249_pricing_rls.sql\
250_interest_rls.sql\
251_fee_rls.sql\
252_tax_rls.sql\
253_pricing_indexes.sql\
254_interest_indexes.sql\
255_fee_indexes.sql\
256_tax_indexes.sql\
257_interest_functions.sql\
258_fee_functions.sql\
259_tax_functions.sql\
260_accrual_functions.sql\
```\
\
---\
\
# 36.4 — PRODUCT PRICING\
\
Pricing must be versioned.\
\
Never do this:\
\
```text\
product.interest_rate = 5%\
```\
\
and then overwrite it tomorrow with:\
\
```text\
product.interest_rate = 6%\
```\
\
because historical calculations can become impossible to reproduce.\
\
Instead:\
\
```text id=\"s1t2u3\"\
Product\
  ↓\
Pricing Version 1\
  ├── Effective From\
  ├── Effective To\
  └── Rules\
\
Pricing Version 2\
  ├── Effective From\
  ├── Effective To\
  └── Rules\
```\
\
---\
\
# 36.5 — PRICING PRODUCTS\
\
```sql id=\"v4w5x6\"\
create table public.pricing_products (\
  id uuid primary key default gen_random_uuid(),\
\
  product_id uuid not null,\
\
  pricing_type text not null\
    check (pricing_type in (\
      'INTEREST',\
      'FEE',\
      'TAX',\
      'FX',\
      'PENALTY',\
      'DISCOUNT'\
    )),\
\
  pricing_key text not null,\
\
  currency text,\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'DRAFT',\
      'ACTIVE',\
      'SUSPENDED',\
      'RETIRED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.6 — PRICING VERSIONS\
\
```sql id=\"y7z8a9\"\
create table public.pricing_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  pricing_product_id uuid not null,\
\
  version integer not null,\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  configuration jsonb not null default '{}'::jsonb,\
\
  status text not null\
    check (status in (\
      'DRAFT',\
      'PENDING_APPROVAL',\
      'ACTIVE',\
      'EXPIRED',\
      'CANCELLED'\
    )),\
\
  created_by uuid,\
\
  approved_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(pricing_product_id, version)\
);\
```\
\
---\
\
# 36.7 — INTEREST PRODUCTS\
\
```sql id=\"b1c2d3\"\
create table public.interest_products (\
  id uuid primary key default gen_random_uuid(),\
\
  product_id uuid not null,\
\
  interest_type text not null\
    check (interest_type in (\
      'SIMPLE',\
      'COMPOUND',\
      'TIERED',\
      'FLAT',\
      'REFERENCE_PLUS_SPREAD',\
      'REFERENCE_MINUS_SPREAD'\
    )),\
\
  calculation_basis text not null\
    check (calculation_basis in (\
      'ACTUAL_365',\
      'ACTUAL_360',\
      'ACTUAL_ACTUAL',\
      'THIRTY_360',\
      'CUSTOM'\
    )),\
\
  accrual_frequency text not null\
    check (accrual_frequency in (\
      'DAILY',\
      'MONTHLY',\
      'QUARTERLY',\
      'ANNUALLY',\
      'MATURITY'\
    )),\
\
  payment_frequency text not null\
    check (payment_frequency in (\
      'DAILY',\
      'MONTHLY',\
      'QUARTERLY',\
      'ANNUALLY',\
      'MATURITY'\
    )),\
\
  compounding_frequency text,\
\
  status text not null default 'ACTIVE',\
\
  created_at timestamptz not null default now()\
);\
```\
\
The available conventions must be configurable because actual banking/accounting products differ by jurisdiction and contract.\
\
---\
\
# 36.8 — INTEREST RATES\
\
```sql id=\"e4f5g6\"\
create table public.interest_rates (\
  id uuid primary key default gen_random_uuid(),\
\
  interest_product_id uuid not null,\
\
  rate_type text not null\
    check (rate_type in (\
      'FIXED',\
      'VARIABLE',\
      'REFERENCE_PLUS_SPREAD',\
      'REFERENCE_MINUS_SPREAD'\
    )),\
\
  annual_rate numeric(18,10),\
\
  reference_rate_key text,\
\
  spread numeric(18,10),\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  status text not null default 'ACTIVE',\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.9 — TIERED RATES\
\
For example:\
\
```text id=\"h7i8j9\"\
0 – 100,000        → 2.00%\
100,001 – 500,000  → 3.00%\
500,001+           → 4.00%\
```\
\
But there are two fundamentally different interpretations:\
\
```text\
Tiered marginal\
```\
\
versus:\
\
```text\
Single applicable tier\
```\
\
The pricing configuration must explicitly specify which method applies.\
\
---\
\
# 36.10 — INTEREST RATE TIERS\
\
```sql id=\"k1l2m3\"\
create table public.interest_rate_tiers (\
  id uuid primary key default gen_random_uuid(),\
\
  interest_rate_id uuid not null,\
\
  lower_bound numeric(38,18) not null,\
\
  upper_bound numeric(38,18),\
\
  annual_rate numeric(18,10) not null,\
\
  tier_method text not null\
    check (tier_method in (\
      'MARGINAL',\
      'APPLICABLE_TIER'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.11 — RATE OVERRIDES\
\
Some customers/products may have approved contractual pricing.\
\
```sql id=\"n4o5p6\"\
create table public.interest_rate_overrides (\
  id uuid primary key default gen_random_uuid(),\
\
  account_id uuid,\
\
  customer_id uuid,\
\
  interest_product_id uuid not null,\
\
  annual_rate numeric(18,10) not null,\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  reason text not null,\
\
  approved_by uuid,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'APPROVED',\
      'ACTIVE',\
      'EXPIRED',\
      'CANCELLED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
A pricing override should never silently bypass normal authorization.\
\
---\
\
# 36.12 — INTEREST CALCULATION PERIODS\
\
Interest calculation requires an explicit period.\
\
```sql id=\"q7r8s9\"\
create table public.interest_calculation_periods (\
  id uuid primary key default gen_random_uuid(),\
\
  account_id uuid not null,\
\
  currency text not null,\
\
  period_start timestamptz not null,\
\
  period_end timestamptz not null,\
\
  opening_balance numeric(38,18) not null,\
\
  closing_balance numeric(38,18) not null,\
\
  eligible_balance numeric(38,18) not null,\
\
  rate numeric(18,10) not null,\
\
  day_count_fraction numeric(20,12) not null,\
\
  calculated_interest numeric(38,18) not null,\
\
  calculation_version text not null,\
\
  status text not null\
    check (status in (\
      'CALCULATED',\
      'ACCRUED',\
      'POSTED',\
      'ADJUSTED',\
      'REVERSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.13 — WHY CALCULATION VERSION MATTERS\
\
Suppose:\
\
```text\
2026-09-01 → 5%\
2026-09-15 → 6%\
```\
\
The system cannot simply calculate September using today's rate.\
\
Instead:\
\
```text id=\"t1u2v3\"\
Sep 1–14\
    ↓\
Rate version A\
\
Sep 15–30\
    ↓\
Rate version B\
```\
\
The calculation records which versions were used.\
\
---\
\
# 36.14 — INTEREST ACCRUALS\
\
Accrual represents economic recognition before settlement.\
\
```sql id=\"w4x5y6\"\
create table public.interest_accruals (\
  id uuid primary key default gen_random_uuid(),\
\
  account_id uuid not null,\
\
  interest_product_id uuid not null,\
\
  currency text not null,\
\
  accrual_date date not null,\
\
  amount numeric(38,18) not null,\
\
  cumulative_amount numeric(38,18),\
\
  calculation_period_id uuid,\
\
  status text not null\
    check (status in (\
      'CALCULATED',\
      'POSTED',\
      'REVERSED',\
      'ADJUSTED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  unique(\
    account_id,\
    interest_product_id,\
    currency,\
    accrual_date\
  )\
);\
```\
\
---\
\
# 36.15 — ACCRUAL ACCOUNTING\
\
For customer savings interest, conceptually:\
\
```text id=\"z7a8b9\"\
Debit:\
Interest Expense\
\
Credit:\
Interest Payable / Customer Liability\
```\
\
For loan interest earned:\
\
```text id=\"c1d2e3\"\
Debit:\
Interest Receivable\
\
Credit:\
Interest Income\
```\
\
Actual accounting treatment depends on the institution's accounting policy and applicable standards.\
\
---\
\
# 36.16 — ACCRUAL ≠ CASH PAYMENT\
\
Example:\
\
```text id=\"f4g5h6\"\
Interest accrued:\
₦10,000\
\
Ledger accrual:\
₦10,000\
\
Customer receives cash:\
₦0\
```\
\
Later:\
\
```text id=\"i7j8k9\"\
Interest paid:\
₦10,000\
```\
\
The system therefore needs separate concepts for:\
\
```text\
Accrued\
Posted\
Payable\
Paid\
Reversed\
```\
\
---\
\
# 36.17 — INTEREST POSTINGS\
\
```sql id=\"l1m2n3\"\
create table public.interest_postings (\
  id uuid primary key default gen_random_uuid(),\
\
  accrual_id uuid not null,\
\
  journal_id uuid,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  posting_type text not null\
    check (posting_type in (\
      'ACCRUAL',\
      'PAYMENT',\
      'REVERSAL',\
      'ADJUSTMENT'\
    )),\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'POSTED',\
      'REVERSED'\
    )),\
\
  posted_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.18 — INTEREST ADJUSTMENTS\
\
If an error is discovered:\
\
```text id=\"o4p5q6\"\
Original calculation\
       ↓\
Adjustment request\
       ↓\
Review\
       ↓\
Approval\
       ↓\
Adjustment journal\
```\
\
Never edit the original posted calculation as though it never existed.\
\
---\
\
# 36.19 — INTEREST REVERSALS\
\
```text id=\"r7s8t9\"\
Original:\
DR Interest Expense\
CR Interest Payable\
\
Reversal:\
DR Interest Payable\
CR Interest Expense\
```\
\
Then a corrected calculation can be posted.\
\
This preserves auditability.\
\
---\
\
# 36.20 — INTEREST CALCULATOR\
\
Create:\
\
```text id=\"u1v2w3\"\
src/domain/interest/\
├── interest-calculator.ts\
├── day-count.ts\
├── rate-resolver.ts\
├── tier-calculator.ts\
├── compounding.ts\
├── accrual.ts\
└── types.ts\
```\
\
Core interface:\
\
```ts id=\"x4y5z6\"\
export interface InterestCalculator {\
  calculate(\
    request: InterestCalculationRequest\
  ): InterestCalculationResult;\
}\
```\
\
Request:\
\
```ts id=\"a7b8c9\"\
export type InterestCalculationRequest = {\
  principal: Money;\
  annualRate: Decimal;\
  periodStart: Date;\
  periodEnd: Date;\
  basis: DayCountBasis;\
  calculationMethod: InterestMethod;\
};\
```\
\
Result:\
\
```ts id=\"d1e2f3\"\
export type InterestCalculationResult = {\
  principal: Money;\
  rate: Decimal;\
  dayCountFraction: Decimal;\
  accruedInterest: Money;\
  calculationVersion: string;\
};\
```\
\
---\
\
# 36.21 — NEVER USE JAVASCRIPT FLOATING POINT\
\
Do not:\
\
```ts\
const interest = balance * rate * days / 365;\
```\
\
with ordinary JavaScript numbers for financial persistence.\
\
Use:\
\
```text\
Decimal\
numeric(...)\
integer minor units\
```\
\
according to the specific calculation requirements.\
\
---\
\
# 36.22 — FEE ENGINE\
\
Fees are separate from interest.\
\
```text id=\"g4h5i6\"\
Transaction\
   ↓\
Fee Rule\
   ↓\
Eligibility\
   ↓\
Calculation\
   ↓\
Tax\
   ↓\
Customer Charge\
   ↓\
Ledger\
```\
\
---\
\
# 36.23 — FEE DEFINITIONS\
\
```sql id=\"j7k8l9\"\
create table public.fee_definitions (\
  id uuid primary key default gen_random_uuid(),\
\
  fee_key text not null unique,\
\
  name text not null,\
\
  description text,\
\
  fee_type text not null\
    check (fee_type in (\
      'FIXED',\
      'PERCENTAGE',\
      'TIERED',\
      'MINIMUM',\
      'MAXIMUM',\
      'HYBRID'\
    )),\
\
  currency text,\
\
  taxable boolean not null default false,\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'DRAFT',\
      'ACTIVE',\
      'SUSPENDED',\
      'RETIRED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.24 — FEE VERSIONS\
\
```sql id=\"m1n2o3\"\
create table public.fee_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  fee_definition_id uuid not null,\
\
  version integer not null,\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  configuration jsonb not null default '{}'::jsonb,\
\
  status text not null\
    check (status in (\
      'DRAFT',\
      'PENDING_APPROVAL',\
      'ACTIVE',\
      'EXPIRED',\
      'CANCELLED'\
    )),\
\
  created_by uuid,\
\
  approved_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(fee_definition_id, version)\
);\
```\
\
---\
\
# 36.25 — FEE RULES\
\
Rules can depend on:\
\
```text id=\"p4q5r6\"\
Customer segment\
Product\
Account\
Transaction type\
Channel\
Currency\
Amount\
Frequency\
Country\
Risk classification\
Promotion\
Relationship pricing\
Business account status\
```\
\
Example:\
\
```text\
Transfer fee:\
0.5%\
minimum ₦100\
maximum ₦5,000\
```\
\
The rule should be represented as configuration, not hard-coded throughout the application.\
\
---\
\
# 36.26 — FEE CALCULATIONS\
\
```sql id=\"s7t8u9\"\
create table public.fee_calculations (\
  id uuid primary key default gen_random_uuid(),\
\
  fee_definition_id uuid not null,\
\
  fee_version_id uuid not null,\
\
  source_type text not null,\
\
  source_id uuid not null,\
\
  customer_id uuid,\
\
  account_id uuid,\
\
  currency text not null,\
\
  base_amount numeric(38,18) not null,\
\
  calculated_fee numeric(38,18) not null,\
\
  tax_amount numeric(38,18) not null default 0,\
\
  total_charge numeric(38,18) not null,\
\
  status text not null\
    check (status in (\
      'CALCULATED',\
      'AUTHORIZED',\
      'POSTED',\
      'WAIVED',\
      'REVERSED',\
      'CANCELLED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.27 — FEE WAIVERS\
\
A fee waiver should be controlled.\
\
```sql id=\"v1w2x3\"\
create table public.fee_waivers (\
  id uuid primary key default gen_random_uuid(),\
\
  fee_calculation_id uuid not null,\
\
  reason text not null,\
\
  waiver_type text not null\
    check (waiver_type in (\
      'FULL',\
      'PARTIAL'\
    )),\
\
  waived_amount numeric(38,18) not null,\
\
  requested_by uuid,\
\
  approved_by uuid,\
\
  status text not null\
    check (status in (\
      'REQUESTED',\
      'APPROVED',\
      'REJECTED',\
      'APPLIED',\
      'CANCELLED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.28 — FEE REVERSAL\
\
Example:\
\
Original:\
\
```text\
Customer deposit liability   DR ₦500\
Fee revenue                  CR ₦500\
```\
\
Reversal:\
\
```text\
Fee revenue                  DR ₦500\
Customer deposit liability   CR ₦500\
```\
\
Again:\
\
**Do not mutate the original journal.**\
\
---\
\
# 36.29 — TAX ENGINE\
\
Tax must be independent enough to support changing rules.\
\
```text id=\"y4z5a6\"\
Taxable Event\
      ↓\
Tax Rule\
      ↓\
Jurisdiction\
      ↓\
Customer/Product Classification\
      ↓\
Tax Calculation\
      ↓\
Withholding\
      ↓\
Tax Payable\
      ↓\
Reporting\
```\
\
---\
\
# 36.30 — TAX PROFILES\
\
```sql id=\"b7c8d9\"\
create table public.tax_profiles (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  tax_residency_country text,\
\
  tax_identifier text,\
\
  tax_classification text,\
\
  withholding_required boolean not null default false,\
\
  exemption_status text,\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Tax identifiers are highly sensitive and must have appropriate protection, masking, access control, and retention.\
\
---\
\
# 36.31 — TAX RULES\
\
```sql id=\"e1f2g3\"\
create table public.tax_rules (\
  id uuid primary key default gen_random_uuid(),\
\
  tax_key text not null,\
\
  jurisdiction text not null,\
\
  tax_type text not null,\
\
  rate numeric(18,10),\
\
  threshold numeric(38,18),\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  configuration jsonb not null default '{}'::jsonb,\
\
  status text not null default 'ACTIVE'\
);\
```\
\
The actual tax rules must be configured according to the applicable jurisdiction and current law rather than embedded as universal assumptions.\
\
---\
\
# 36.32 — TAX CALCULATIONS\
\
```sql id=\"h4i5j6\"\
create table public.tax_calculations (\
  id uuid primary key default gen_random_uuid(),\
\
  tax_rule_id uuid not null,\
\
  source_type text not null,\
\
  source_id uuid not null,\
\
  customer_id uuid,\
\
  account_id uuid,\
\
  taxable_amount numeric(38,18) not null,\
\
  tax_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'CALCULATED',\
      'POSTED',\
      'REVERSED',\
      'ADJUSTED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.33 — WITHHOLDING\
\
Example:\
\
```text id=\"k7l8m9\"\
Gross interest       ₦100,000\
Tax                  ₦10,000\
Customer receives    ₦90,000\
Tax payable          ₦10,000\
```\
\
Conceptually:\
\
```text\
DR Interest Expense / Payable\
CR Customer Liability       ₦90,000\
CR Tax Payable              ₦10,000\
```\
\
Exact accounting depends on the transaction and applicable tax treatment.\
\
---\
\
# 36.34 — TAX WITHHOLDING TABLE\
\
```sql id=\"n1o2p3\"\
create table public.tax_withholding (\
  id uuid primary key default gen_random_uuid(),\
\
  tax_calculation_id uuid not null,\
\
  customer_id uuid,\
\
  gross_amount numeric(38,18) not null,\
\
  withheld_amount numeric(38,18) not null,\
\
  net_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  certificate_reference text,\
\
  status text not null\
    check (status in (\
      'CALCULATED',\
      'WITHHELD',\
      'REMITTED',\
      'REVERSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.35 — ACCRUAL RUNS\
\
Interest and other periodic calculations need controlled batch execution.\
\
```sql id=\"q4r5s6\"\
create table public.accrual_runs (\
  id uuid primary key default gen_random_uuid(),\
\
  run_type text not null\
    check (run_type in (\
      'INTEREST',\
      'FEE',\
      'TAX',\
      'LOAN_INTEREST',\
      'SAVINGS_INTEREST',\
      'FIXED_DEPOSIT_INTEREST',\
      'OTHER'\
    )),\
\
  business_date date not null,\
\
  status text not null\
    check (status in (\
      'QUEUED',\
      'RUNNING',\
      'COMPLETED',\
      'PARTIAL',\
      'FAILED',\
      'CANCELLED'\
    )),\
\
  total_items integer not null default 0,\
\
  processed_items integer not null default 0,\
\
  failed_items integer not null default 0,\
\
  total_amount numeric(38,18) not null default 0,\
\
  started_at timestamptz,\
\
  completed_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.36 — ACCRUAL RUN ITEMS\
\
```sql id=\"t7u8v9\"\
create table public.accrual_run_items (\
  id uuid primary key default gen_random_uuid(),\
\
  accrual_run_id uuid not null,\
\
  account_id uuid,\
\
  customer_id uuid,\
\
  source_reference text,\
\
  calculated_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'CALCULATED',\
      'POSTED',\
      'FAILED',\
      'SKIPPED'\
    )),\
\
  error_code text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 36.37 — ACCRUAL JOB ARCHITECTURE\
\
```text id=\"w1x2y3\"\
Scheduler\
   ↓\
Create Accrual Run\
   ↓\
Acquire Job Lease\
   ↓\
Load Eligible Accounts\
   ↓\
Resolve Product\
   ↓\
Resolve Pricing Version\
   ↓\
Resolve Rate\
   ↓\
Calculate\
   ↓\
Validate\
   ↓\
Persist Accrual\
   ↓\
Generate Posting Batch\
   ↓\
Post Ledger\
   ↓\
Update Status\
   ↓\
Audit\
   ↓\
Outbox\
```\
\
---\
\
# 36.38 — IDEMPOTENCY\
\
The same accrual must never post twice.\
\
Use a deterministic key such as:\
\
```text id=\"z4a5b6\"\
INTEREST:\
account_id\
+\
product_id\
+\
business_date\
+\
calculation_version\
```\
\
For example:\
\
```text\
INT:account123:2026-09-22:v7\
```\
\
A retry should find the existing calculation rather than create another financial entry.\
\
---\
\
# 36.39 — RATE EFFECTIVE-DATE RESOLUTION\
\
Given:\
\
```text\
Account\
Business date\
Product\
```\
\
the rate resolver should determine:\
\
```text\
Applicable rate\
+\
Pricing version\
+\
Override\
+\
Effective period\
```\
\
Interface:\
\
```ts id=\"c7d8e9\"\
export interface RateResolver {\
  resolve(\
    request: ResolveRateRequest\
  ): Promise\u003cResolvedRate\u003e;\
}\
```\
\
---\
\
# 36.40 — FEE ENGINE INTERFACE\
\
```ts id=\"f1g2h3\"\
export interface FeeEngine {\
  calculate(\
    request: FeeCalculationRequest\
  ): Promise\u003cFeeCalculationResult\u003e;\
\
  authorize(\
    calculationId: string\
  ): Promise\u003cvoid\u003e;\
\
  waive(\
    calculationId: string,\
    request: FeeWaiverRequest\
  ): Promise\u003cvoid\u003e;\
\
  reverse(\
    calculationId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 36.41 — TAX ENGINE INTERFACE\
\
```ts id=\"i4j5k6\"\
export interface TaxEngine {\
  calculate(\
    request: TaxCalculationRequest\
  ): Promise\u003cTaxCalculationResult\u003e;\
\
  withhold(\
    calculationId: string\
  ): Promise\u003cWithholdingResult\u003e;\
\
  reverse(\
    calculationId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 36.42 — COMPLETE CHARGE FLOW\
\
For a taxable customer transaction:\
\
```text id=\"l7m8n9\"\
Transaction\
   ↓\
Eligibility\
   ↓\
Fee Rule\
   ↓\
Fee Calculation\
   ↓\
Tax Rule\
   ↓\
Tax Calculation\
   ↓\
Risk / Limits\
   ↓\
Customer Authorization\
   ↓\
Ledger Posting\
   ↓\
Customer Balance\
   ↓\
Statement\
   ↓\
Audit\
   ↓\
Notification\
```\
\
---\
\
# 36.43 — SAVINGS INTEREST FLOW\
\
```text id=\"o1p2q3\"\
Savings Account\
      ↓\
Daily Eligible Balance\
      ↓\
Applicable Rate\
      ↓\
Day Count\
      ↓\
Daily Interest\
      ↓\
Accrual\
      ↓\
Periodic Posting\
      ↓\
Customer Balance\
      ↓\
Statement\
```\
\
The exact treatment depends on the savings product.\
\
---\
\
# 36.44 — FIXED-DEPOSIT FLOW\
\
```text id=\"r4s5t6\"\
Principal\
   ↓\
Contracted Rate\
   ↓\
Term\
   ↓\
Accrual\
   ↓\
Maturity\
   ↓\
Interest Payable\
   ↓\
Tax Withholding if applicable\
   ↓\
Net Maturity Amount\
   ↓\
Settlement\
```\
\
This connects directly to the 
