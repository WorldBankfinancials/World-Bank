# Phase 42:

Phase 42:\
\
```text id=\"4h9b8w\"\
466_insurance_profiles.sql\
467_insurance_products.sql\
468_insurance_product_versions.sql\
469_insurance_risk_questions.sql\
470_insurance_quotes.sql\
471_insurance_applications.sql\
472_insurance_underwriting.sql\
473_insurance_underwriting_decisions.sql\
474_insurance_offers.sql\
475_insurance_policies.sql\
476_insurance_policy_versions.sql\
477_insurance_coverages.sql\
478_insurance_exclusions.sql\
479_insurance_beneficiaries.sql\
480_insurance_premium_schedules.sql\
481_insurance_premium_transactions.sql\
482_insurance_billing.sql\
483_insurance_payments.sql\
484_insurance_endorsements.sql\
485_insurance_renewals.sql\
486_insurance_cancellations.sql\
487_insurance_reinstatements.sql\
488_insurance_claims.sql\
489_insurance_claim_events.sql\
490_insurance_claim_documents.sql\
491_insurance_claim_assessments.sql\
492_insurance_claim_reserves.sql\
493_insurance_claim_payments.sql\
494_insurance_claim_recoveries.sql\
495_insurance_subrogation.sql\
496_insurance_reinsurance.sql\
497_insurance_reinsurance_claims.sql\
498_insurance_commissions.sql\
499_insurance_settlements.sql\
500_insurance_reconciliation.sql\
501_insurance_exceptions.sql\
502_insurance_rls.sql\
503_insurance_indexes.sql\
504_insurance_functions.sql\
505_insurance_jobs.sql\
```\
\
---\
\
# 43.4 — INSURANCE PROFILE\
\
A customer may have a banking relationship without having an insurance profile.\
\
```sql id=\"2i1y8b\"\
create table public.insurance_profiles (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid not null unique,\
\
  risk_profile text,\
\
  occupation_category text,\
\
  preferred_contact_channel text,\
\
  communication_language text,\
\
  status text not null\
    check (status in (\
      'NOT_STARTED',\
      'ACTIVE',\
      'RESTRICTED',\
      'SUSPENDED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now()\
);\
```\
\
Insurance-specific risk information should not overwrite the customer's banking KYC/risk records.\
\
---\
\
# 43.5 — INSURANCE PRODUCT\
\
Products should be versioned.\
\
Examples:\
\
```text id=\"txw1x1\"\
LIFE\
HEALTH\
AUTO\
HOME\
TRAVEL\
PERSONAL_ACCIDENT\
DEVICE\
PROPERTY\
BUSINESS\
CREDIT_LIFE\
LOAN_PROTECTION\
```\
\
The architecture should support additional categories.\
\
---\
\
# 43.6 — PRODUCT VERSIONING\
\
```text id=\"8p0wkv\"\
Product\
   ↓\
Version 1\
Version 2\
Version 3\
```\
\
A policy keeps the exact product version under which it was issued.\
\
```sql id=\"86r0p4\"\
create table public.insurance_product_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  product_id uuid not null,\
\
  version integer not null,\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  status text not null\
    check (status in (\
      'DRAFT',\
      'PENDING_APPROVAL',\
      'ACTIVE',\
      'RETIRED'\
    )),\
\
  configuration jsonb not null,\
\
  approved_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(product_id, version)\
);\
```\
\
---\
\
# 43.7 — PRODUCT CONFIGURATION\
\
A product version can define:\
\
```text id=\"x2vvjh\"\
Coverage limits\
Premium calculation\
Deductibles\
Waiting periods\
Eligibility\
Exclusions\
Riders\
Payment frequency\
Grace period\
Renewal rules\
Cancellation rules\
Claim requirements\
Commission rules\
Tax treatment\
```\
\
These are configuration artifacts, not values that should be silently changed after policies are issued.\
\
---\
\
# 43.8 — INSURANCE QUOTE\
\
Quote lifecycle:\
\
```text id=\"8m1n6a\"\
REQUESTED\
   ↓\
CALCULATING\
   ↓\
GENERATED\
   ↓\
PRESENTED\
   ↓\
ACCEPTED\
```\
\
Alternative:\
\
```text id=\"f7m0aj\"\
EXPIRED\
DECLINED\
CANCELLED\
```\
\
A quote must have an expiration time.\
\
---\
\
# 43.9 — QUOTE DATA\
\
Store:\
\
```text id=\"g5q0tz\"\
Product version\
Customer\
Coverage\
Term\
Premium\
Taxes\
Fees\
Deductible\
Risk factors\
Calculation version\
Validity period\
```\
\
The quote should be reproducible.\
\
---\
\
# 43.10 — PREMIUM CALCULATION\
\
Conceptually:\
\
```text id=\"qk7qsi\"\
Base Premium\
+\
Riders\
+\
Fees\
+\
Applicable Taxes\
-\
Discounts\
=\
Total Premium\
```\
\
Store every component separately.\
\
Do not only persist the final total.\
\
---\
\
# 43.11 — APPLICATION\
\
```text id=\"qv4x6g\"\
DRAFT\
 ↓\
SUBMITTED\
 ↓\
VALIDATING\
 ↓\
UNDERWRITING\
 ↓\
APPROVED\
 ↓\
OFFERED\
 ↓\
ACCEPTED\
 ↓\
READY_FOR_ISSUANCE\
 ↓\
ISSUED\
```\
\
Alternative:\
\
```text id=\"8h6q8m\"\
DECLINED\
WITHDRAWN\
EXPIRED\
```\
\
---\
\
# 43.12 — UNDERWRITING\
\
Insurance underwriting is distinct from banking credit underwriting.\
\
```text id=\"ux5yio\"\
Application\
 ↓\
Risk Questions\
 ↓\
Supporting Documents\
 ↓\
External Data\
 ↓\
Underwriting Rules\
 ↓\
Risk Assessment\
 ↓\
Decision\
```\
\
Potential outcomes:\
\
```text id=\"0l4a0m\"\
ACCEPT\
ACCEPT_WITH_LOADING\
ACCEPT_WITH_EXCLUSION\
REFER\
DECLINE\
```\
\
---\
\
# 43.13 — UNDERWRITING DECISION\
\
Store:\
\
```text id=\"rvhl98\"\
Decision\
Risk classification\
Reason codes\
Methodology version\
Ruleset version\
Manual override\
Override reason\
Underwriter\
Timestamp\
```\
\
An underwriting override must never silently replace the original automated result.\
\
---\
\
# 43.14 — INSURANCE OFFER\
\
Offer contains:\
\
```text id=\"gj2w8s\"\
Policy term\
Coverage\
Premium\
Deductible\
Exclusions\
Riders\
Conditions\
Effective date\
Expiry date\
Product version\
```\
\
The customer must accept the exact offer version.\
\
---\
\
# 43.15 — POLICY\
\
```sql id=\"ohq5jl\"\
create table public.insurance_policies (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid not null,\
\
  policy_reference text not null unique,\
\
  product_version_id uuid not null,\
\
  policy_number text not null unique,\
\
  currency text not null,\
\
  start_date date not null,\
\
  end_date date not null,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'ACTIVE',\
      'LAPSED',\
      'SUSPENDED',\
      'CANCELLED',\
      'EXPIRED',\
      'CLAIMED',\
      'CLOSED'\
    )),\
\
  premium_frequency text not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 43.16 — POLICY VERSION\
\
Policy changes must not overwrite history.\
\
```text id=\"6ih9b5\"\
Policy\
 ↓\
Version 1\
 ↓\
Endorsement\
 ↓\
Version 2\
 ↓\
Endorsement\
 ↓\
Version 3\
```\
\
This preserves the exact coverage that existed when a claim occurred.\
\
---\
\
# 43.17 — COVERAGES\
\
One policy can contain multiple coverages.\
\
```text id=\"4kyb8s\"\
Policy\
 ├── Base Coverage\
 ├── Rider A\
 ├── Rider B\
 └── Optional Coverage\
```\
\
Coverage fields:\
\
```text id=\"7u2k1y\"\
Coverage type\
Limit\
Deductible\
Premium allocation\
Effective date\
Expiry date\
Status\
```\
\
---\
\
# 43.18 — EXCLUSIONS\
\
Exclusions are explicit.\
\
```text id=\"c5fr3n\"\
Policy\
   ↓\
Exclusions\
   ├── Exclusion A\
   ├── Exclusion B\
   └── Exclusion C\
```\
\
Claims processing must reference the policy version and applicable exclusions at the date of loss.\
\
---\
\
# 43.19 — BENEFICIARIES\
\
For products that support beneficiaries:\
\
```text id=\"c3c9ne\"\
Policy\
 ↓\
Beneficiaries\
 ├── Beneficiary A — 60%\
 └── Beneficiary B — 40%\
```\
\
Enforce:\
\
```text id=\"i2sgjb\"\
Sum allocation = 100%\
```\
\
where percentage-based allocation is used.\
\
Beneficiary changes should have appropriate authentication and audit controls.\
\
---\
\
# 43.20 — PREMIUM SCHEDULE\
\
Premiums can be:\
\
```text id=\"h1v7k0\"\
MONTHLY\
QUARTERLY\
SEMI_ANNUAL\
ANNUAL\
SINGLE_PREMIUM\
```\
\
Schedule:\
\
```text id=\"9gup14\"\
Premium 1\
Due\
Paid\
\
Premium 2\
Due\
Paid\
\
Premium 3\
Due\
Outstanding\
```\
\
---\
\
# 43.21 — PREMIUM BILLING\
\
Separate:\
\
```text id=\"a4g3l0\"\
Premium Assessment\
≠\
Invoice\
≠\
Payment\
≠\
Settlement\
```\
\
Billing record:\
\
```text id=\"0o6t4n\"\
Amount due\
Due date\
Tax\
Fees\
Status\
Payment reference\
```\
\
---\
\
# 43.22 — PREMIUM PAYMENT\
\
Flow:\
\
```text id=\"1w0uvx\"\
Premium Due\
   ↓\
Payment Request\
   ↓\
Bank Account / Card / Wallet\
   ↓\
Payment\
   ↓\
Insurance Billing\
   ↓\
Policy Coverage\
   ↓\
Ledger\
```\
\
A successful payment should not be considered coverage-active until the policy rules permit it.\
\
---\
\
# 43.23 — GRACE PERIOD\
\
Policies can have a configured grace period.\
\
```text id=\"8zckqv\"\
Premium due\
 ↓\
Grace period\
 ↓\
Payment\
 ├── Paid → Continue\
 └── Unpaid → Lapse/Suspend according to policy\
```\
\
Do not hard-code one universal grace period.\
\
---\
\
# 43.24 — POLICY LAPSE\
\
```text id=\"f0g7cl\"\
ACTIVE\
  ↓\
Premium overdue\
  ↓\
Grace period\
  ↓\
Unpaid\
  ↓\
LAPSED\
```\
\
A lapse should produce:\
\
```text id=\"m6j1x4\"\
Policy event\
Audit event\
Notification\
Billing update\
Coverage status update\
```\
\
---\
\
# 43.25 — REINSTATEMENT\
\
Some policies may support reinstatement.\
\
```text id=\"y2d9gk\"\
LAPSED\
   ↓\
Reinstatement Request\
   ↓\
Eligibility\
   ↓\
Outstanding Premium\
   ↓\
Underwriting if required\
   ↓\
Approval\
   ↓\
Payment\
   ↓\
ACTIVE\
```\
\
Reinstatement must not erase the lapse history.\
\
---\
\
# 43.26 — POLICY ENDORSEMENTS\
\
An endorsement changes an existing policy.\
\
Examples:\
\
```text id=\"0y4p8f\"\
Address change\
Coverage increase\
Coverage decrease\
Beneficiary change\
Vehicle change\
Rider added\
Rider removed\
```\
\
Flow:\
\
```text id=\"l9xg5w\"\
REQUEST\
 ↓\
UNDERWRITING\
 ↓\
PRICING\
 ↓\
APPROVAL\
 ↓\
ENDORSEMENT\
 ↓\
POLICY VERSION\
```\
\
---\
\
# 43.27 — POLICY CANCELLATION\
\
```text id=\"n5f7g0\"\
Cancellation Request\
      ↓\
Eligibility\
      ↓\
Effective Date\
      ↓\
Unpaid/Paid Premium\
      ↓\
Refund Calculation\
      ↓\
Approval\
      ↓\
Cancellation\
```\
\
Do not simply set:\
\
```text status = CANCELLED\
```\
\
without calculating the associated financial consequences.\
\
---\
\
# 43.28 — REFUND\
\
Potential calculation:\
\
```text id=\"xg3gti\"\
Premium Paid\
-\
Earned Premium\
-\
Applicable Fees\
=\
Refund\
```\
\
The actual method is product/policy dependent.\
\
The refund becomes a separate financial transaction.\
\
---\
\
# 43.29 — CLAIM\
\
Claim lifecycle:\
\
```text id=\"e9f8z4\"\
INCIDENT\
   ↓\
CLAIM_NOTICE\
   ↓\
SUBMITTED\
   ↓\
VALIDATING\
   ↓\
ASSESSING\
   ↓\
PENDING_INFORMATION\
   ↓\
APPROVED\
   ↓\
PAYMENT_PENDING\
   ↓\
PAID\
```\
\
Alternative:\
\
```text id=\"n7p4qj\"\
REJECTED\
WITHDRAWN\
CLOSED\
```\
\
---\
\
# 43.30 — CLAIM TABLE\
\
```sql id=\"7j0mby\"\
create table public.insurance_claims (\
  id uuid primary key default gen_random_uuid(),\
\
  policy_id uuid not null,\
\
  claim_reference text not null unique,\
\
  incident_date date not null,\
\
  reported_date date not null,\
\
  claim_type text not null,\
\
  claimed_amount numeric(38,18),\
\
  approved_amount numeric(38,18),\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'NOTICE',\
      'SUBMITTED',\
      'VALIDATING',\
      'ASSESSING',\
      'PENDING_INFORMATION',\
      'APPROVED',\
      'REJECTED',\
      'PAYMENT_PENDING',\
      'PAID',\
      'WITHDRAWN',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 43.31 — CLAIM VALIDATION\
\
Before assessment:\
\
```text id=\"t5p1z8\"\
Claim\
 ↓\
Policy exists?\
 ↓\
Policy active at incident?\
 ↓\
Coverage exists?\
 ↓\
Incident within coverage?\
 ↓\
Exclusions?\
 ↓\
Duplicate claim?\
 ↓\
Fraud indicators?\
 ↓\
Required documents?\
```\
\
Only then proceed to substantive assessment.\
\
---\
\
# 43.32 — CLAIM DOCUMENTS\
\
Possible evidence:\
\
```text id=\"s7cz2n\"\
Identity\
Incident report\
Receipts\
Medical documents where applicable\
Photos\
Invoices\
Ownership documents\
Police report where applicable\
Repair estimate\
Other supporting evidence\
```\
\
Sensitive documents use the 
