# Phase 37 secure document architecture.

Phase 37 secure document architecture.\
\
---\
\
# 43.33 — CLAIM ASSESSMENT\
\
Separate:\
\
```text id=\"j3eqyo\"\
Claim submission\
```\
\
from:\
\
```text id=\"x5g8nk\"\
Claim assessment\
```\
\
Assessment can contain:\
\
```text id=\"jv8g3r\"\
Coverage determination\
Eligibility\
Loss assessment\
Deductible\
Exclusions\
Fraud indicators\
Approved amount\
Reason codes\
Assessor\
Methodology\
```\
\
---\
\
# 43.34 — CLAIM RESERVES\
\
Claims may require a reserve before final payment.\
\
```text id=\"x4t8k0\"\
Claim\
 ↓\
Initial Reserve\
 ↓\
Reserve Adjustments\
 ↓\
Approved Claim\
 ↓\
Payment\
 ↓\
Reserve Release\
```\
\
Reserve is not the same as cash payment.\
\
---\
\
# 43.35 — CLAIM RESERVE TABLE\
\
```sql id=\"0xqjgd\"\
create table public.insurance_claim_reserves (\
  id uuid primary key default gen_random_uuid(),\
\
  claim_id uuid not null,\
\
  reserve_type text not null,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'ADJUSTED',\
      'RELEASED',\
      'CLOSED'\
    )),\
\
  effective_at timestamptz not null default now(),\
\
  created_at timestamptz not null default now()\
);\
```\
\
Never mutate historical reserve movements.\
\
---\
\
# 43.36 — CLAIM PAYMENT\
\
Payment flow:\
\
```text id=\"avf6bd\"\
Approved Claim\
      ↓\
Payment Authorization\
      ↓\
Beneficiary Validation\
      ↓\
Fraud / Compliance\
      ↓\
Payment Instruction\
      ↓\
Bank Account / Wallet\
      ↓\
Settlement\
      ↓\
Ledger\
```\
\
The claim becomes `PAID` only when the defined payment-completion condition is satisfied.\
\
---\
\
# 43.37 — CLAIM PAYMENT ACCOUNTING\
\
A simplified conceptual model:\
\
```text id=\"9s8n0d\"\
DR Claims Expense / Claims Payable\
CR Cash / Settlement\
```\
\
The exact accounting depends on the insurance accounting model.\
\
The important architectural separation is:\
\
```text id=\"51ynq8\"\
Claim approval\
≠\
Payment\
≠\
Ledger posting\
```\
\
---\
\
# 43.38 — CLAIM RECOVERY\
\
A claim may generate recovery rights.\
\
```text id=\"u7a7nb\"\
Claim Payment\
      ↓\
Potential Recovery\
      ↓\
Third Party\
      ↓\
Recovery\
      ↓\
Insurance Recovery Account\
```\
\
---\
\
# 43.39 — SUBROGATION\
\
Where applicable:\
\
```text id=\"2kglw8\"\
Insurer Pays Customer\
       ↓\
Insurer Acquires Recovery Right\
       ↓\
Third Party\
       ↓\
Recovery\
```\
\
Keep the customer's claim and the recovery case separate.\
\
---\
\
# 43.40 — REINSURANCE\
\
Insurance risk can be shared with reinsurers.\
\
```text id=\"p3i6n9\"\
POLICY\
   ↓\
INSURER\
   ↓\
REINSURANCE CONTRACT\
   ↓\
REINSURER\
```\
\
Potential structures:\
\
```text id=\"c4yy4v\"\
QUOTA_SHARE\
SURPLUS\
EXCESS_OF_LOSS\
OTHER\
```\
\
The exact contract terms are configuration-driven.\
\
---\
\
# 43.41 — REINSURANCE CLAIM\
\
When a qualifying claim occurs:\
\
```text id=\"5g0qzw\"\
Claim\
 ↓\
Reinsurance Eligibility\
 ↓\
Ceded Amount\
 ↓\
Reinsurance Claim\
 ↓\
Reinsurer Response\
 ↓\
Recovery\
```\
\
Reinsurance receivables must not be confused with customer claim liabilities.\
\
---\
\
# 43.42 — COMMISSIONS\
\
Bancassurance may involve:\
\
```text id=\"2u0c94\"\
Bank distribution commission\
Agent commission\
Broker commission\
Partner commission\
Referral commission\
```\
\
Store:\
\
```text id=\"n7qz2a\"\
Commission rule\
Product version\
Rate\
Base\
Amount\
Beneficiary\
Status\
```\
\
---\
\
# 43.43 — COMMISSION CALCULATION\
\
Conceptually:\
\
```text id=\"v3j5rf\"\
Eligible Premium\
×\
Commission Rate\
=\
Commission\
```\
\
But the exact base may be:\
\
```text id=\"y6x6nj\"\
Gross premium\
Net premium\
Collected premium\
Earned premium\
```\
\
The selected basis must be explicit.\
\
---\
\
# 43.44 — COMMISSION LIFECYCLE\
\
```text id=\"q8o3kq\"\
CALCULATED\
 ↓\
PENDING_APPROVAL\
 ↓\
APPROVED\
 ↓\
PAYABLE\
 ↓\
PAID\
```\
\
Reversals should create new commission adjustment records.\
\
---\
\
# 43.45 — BANCASSURANCE FUNDING\
\
Bank account integration:\
\
```text id=\"j7xg2f\"\
Customer Bank Account\
        ↓\
Premium Payment\
        ↓\
Insurance Billing\
        ↓\
Insurer\
```\
\
Claim:\
\
```text id=\"5b1yvn\"\
Insurer\
   ↓\
Claim Payment\
   ↓\
Customer Bank Account\
```\
\
The banking system handles the payment rails; the insurance system owns the contractual claim/premium state.\
\
---\
\
# 43.46 — PAYMENT PROVIDER ABSTRACTION\
\
Reuse existing payment infrastructure:\
\
```ts id=\"brp3uv\"\
export interface InsurancePaymentService {\
  collectPremium(\
    request: PremiumCollectionRequest\
  ): Promise\u003cPremiumCollectionResult\u003e;\
\
  payClaim(\
    request: ClaimPaymentRequest\
  ): Promise\u003cClaimPaymentResult\u003e;\
\
  refundPremium(\
    request: PremiumRefundRequest\
  ): Promise\u003cPremiumRefundResult\u003e;\
}\
```\
\
Do not create a second independent payment engine.\
\
---\
\
# 43.47 — INSURER PROVIDER\
\
```ts id=\"f3pl4k\"\
export interface InsurerProvider {\
  createQuote(\
    request: InsuranceQuoteRequest\
  ): Promise\u003cInsuranceQuoteResult\u003e;\
\
  submitApplication(\
    request: InsuranceApplicationRequest\
  ): Promise\u003cInsuranceApplicationResult\u003e;\
\
  issuePolicy(\
    request: IssuePolicyRequest\
  ): Promise\u003cIssuedPolicyResult\u003e;\
\
  submitClaim(\
    request: InsuranceClaimRequest\
  ): Promise\u003cInsuranceClaimResult\u003e;\
\
  getClaimStatus(\
    providerClaimReference: string\
  ): Promise\u003cProviderClaimStatus\u003e;\
}\
```\
\
---\
\
# 43.48 — PROVIDER WEBHOOKS\
\
```text id=\"9tq5uj\"\
Insurer webhook\
      ↓\
Signature validation\
      ↓\
Timestamp validation\
      ↓\
Provider event ID\
      ↓\
Duplicate check\
      ↓\
Persist event\
      ↓\
State validation\
      ↓\
Process\
      ↓\
Audit\
      ↓\
Outbox\
```\
\
Never trust a webhook merely because it contains a familiar claim number.\
\
---\
\
# 43.49 — POLICY DOCUMENTS\
\
Automatically generate/store:\
\
```text id=\"3u2c8r\"\
Quote\
Policy certificate\
Policy schedule\
Terms and conditions\
Coverage document\
Endorsement\
Premium receipt\
Claim acknowledgement\
Claim decision\
Claim settlement\
Tax document\
Renewal notice\
Cancellation notice\
```\
\
Use private storage and short-lived signed URLs.\
\
---\
\
# 43.50 — INSURANCE NOTIFICATIONS\
\
Examples:\
\
```text id=\"b6g4m7\"\
QUOTE_READY\
APPLICATION_RECEIVED\
UNDERWRITING_REVIEW_REQUIRED\
POLICY_ISSUED\
PREMIUM_DUE\
PREMIUM_RECEIVED\
PREMIUM_OVERDUE\
POLICY_LAPSED\
POLICY_REINSTATED\
RENEWAL_DUE\
CLAIM_RECEIVED\
CLAIM_INFORMATION_REQUIRED\
CLAIM_APPROVED\
CLAIM_REJECTED\
CLAIM_PAYMENT_SENT\
CLAIM_PAYMENT_COMPLETED\
```\
\
---\
\
# 43.51 — RENEWALS\
\
Renewal architecture:\
\
```text id=\"6g2b8k\"\
Policy approaching expiry\
        ↓\
Renewal eligibility\
        ↓\
New price/risk assessment\
        ↓\
Renewal offer\
        ↓\
Customer acceptance\
        ↓\
New policy version / renewal contract\
```\
\
Do not silently extend an expired policy.\
\
---\
\
# 43.52 — AUTOMATIC RENEWAL\
\
Where permitted:\
\
```text id=\"x7b5sc\"\
Renewal preference\
+\
Valid payment method\
+\
Eligible product\
+\
No blocking condition\
```\
\
then:\
\
```text id=\"9h5u2w\"\
Generate renewal\
 ↓\
Charge premium\
 ↓\
Activate renewal\
```\
\
Every step remains auditable.\
\
---\
\
# 43.53 — CLAIM FRAUD INTEGRATION\
\
Claims can feed the existing fraud engine:\
\
```text id=\"q7f5c0\"\
Claim\
 ↓\
Fraud Signals\
 ├── Duplicate claim\
 ├── Suspicious timing\
 ├── Unusual claim frequency\
 ├── Identity inconsistency\
 ├── Document anomaly\
 └── Payment anomaly\
```\
\
Outcome:\
\
```text id=\"q8j0b7\"\
ALLOW\
REVIEW\
HOLD\
BLOCK\
```\
\
A fraud signal should not automatically equal fraud confirmation.\
\
---\
\
# 43.54 — AML / COMPLIANCE\
\
Insurance payments and refunds can pass through:\
\
```text id=\"g6j7fk\"\
AML\
Sanctions\
Fraud\
Customer restrictions\
Beneficiary validation\
Transaction limits\
```\
\
Especially:\
\
```text id=\"6axm8h\"\
Large claim payment\
Third-party beneficiary\
Refund to different account\
Cross-border premium\
Cross-border claim payment\
```\
\
---\
\
# 43.55 — INSURANCE ACCOUNTING\
\
Keep separate conceptual accounts for:\
\
```text id=\"4ydf83\"\
Premium Receivable\
Cash\
Claims Payable\
Claims Expense\
Commission Payable\
Insurance Revenue / Premium-related accounts\
Reinsurance Receivable\
Recovery Income\
Taxes Payable\
Other Insurance Liabilities\
```\
\
The exact chart-of-accounts mapping is institution-specific.\
\
---\
\
# 43.56 — PREMIUM ACCOUNTING\
\
A simplified conceptual model:\
\
```text id=\"5q0fvv\"\
Premium billed:\
\
DR Premium Receivable\
CR Premium Revenue / Premium Liability\
```\
\
Collection:\
\
```text id=\"m0u5hm\"\
DR Cash\
CR Premium Receivable\
```\
\
Actual recognition must follow the applicable insurance accounting framework.\
\
---\
\
# 43.57 — CLAIM ACCOUNTING\
\
Claim reserve:\
\
```text id=\"t9f4i7\"\
DR Claims Expense\
CR Claims Liability\
```\
\
Claim payment:\
\
```text id=\"yy3a5q\"\
DR Claims Liability\
CR Cash\
```\
\
Again, these are conceptual mappings and must be configured for the applicable accounting framework.\
\
---\
\
# 43.58 — INSURANCE SUBLEDGER\
\
Architecture:\
\
```text id=\"q9b4x4\"\
Policy Events\
     ↓\
Insurance Subledger\
 ├── Premiums\
 ├── Receivables\
 ├── Claims\
 ├── Reserves\
 ├── Commissions\
 ├── Recoveries\
 └── Reinsurance\
     ↓\
General Ledger\
```\
\
The insurance subledger must reconcile to the GL.\
\
---\
\
# 43.59 — INSURANCE RECONCILIATION\
\
Compare:\
\
```text id=\"1v7i7q\"\
Policy system\
     VS\
Insurer provider\
     VS\
Payment system\
     VS\
Insurance subledger\
     VS\
General ledger\
```\
\
Breaks:\
\
```text id=\"z1z3h0\"\
POLICY_MISMATCH\
PREMIUM_MISMATCH\
CLAIM_MISMATCH\
PAYMENT_MISMATCH\
COMMISSION_MISMATCH\
RESERVE_MISMATCH\
REINSURANCE_MISMATCH\
DUPLICATE_PROVIDER_EVENT\
MISSING_PROVIDER_EVENT\
UNKNOWN_REFERENCE\
```\
\
---\
\
# 43.60 — INSURANCE RECONCILIATION TABLE\
\
```sql id=\"7x0p2m\"\
create table public.insurance_reconciliation (\
  id uuid primary key default gen_random_uuid(),\
\
  reconciliation_date date not null,\
\
  reconciliation_type text not null,\
\
  internal_reference text,\
\
  external_reference text,\
\
  expected_amount numeric(38,18),\
\
  actual_amount numeric(38,18),\
\
  difference numeric(38,18),\
\
  currency text,\
\
  status text not null\
    check (status in (\
      'MATCHED',\
      'BREAK',\
      'INVESTIGATING',\
      'RESOLVED',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 43.61 — CLAIM PAYMENT SAFETY\
\
Before payment:\
\
```text id=\"j9yq4h\"\
Claim approved?\
 ↓\
Payment amount approved?\
 ↓\
Beneficiary validated?\
 ↓\
Account active?\
 ↓\
Fraud check\
 ↓\
Compliance check\
 ↓\
Payment limit\
 ↓\
Idempotency\
 ↓\
Ledger/payment transaction\
```\
\
Never let the frontend directly create a claim payment.\
\
---\
\
# 43.62 — CLAIM PAYMENT IDEMPOTENCY\
\
Unique business key:\
\
```text id=\"4i1v8x\"\
claim_id\
+\
payment_sequence\
```\
\
and provider:\
\
```text id=\"2v0o0j\"\
provider\
+\
provider_payment_reference\
```\
\
must be unique.\
\
---\
\
# 43.63 — POLICY STATE MACHINE\
\
```text id=\"5cq6ga\"\
PENDING\
   ↓\
ACTIVE\
   │\
   ├───────────────┐\
   ▼               ▼\
SUSPENDED        CLAIMED\
   │               │\
   ▼               ▼\
REINSTATED       ACTIVE\
   │\
   ▼\
ACTIVE\
\
ACTIVE\
  ↓\
LAPSED\
  ↓\
REINSTATED / CLOSED\
\
ACTIVE\
  ↓\
CANCELLED\
  ↓\
CLOSED\
\
ACTIVE\
  ↓\
EXPIRED\
  ↓\
CLOSED\
```\
\
Actual transitions depend on product rules.\
\
---\
\
# 43.64 — CLAIM STATE MACHINE\
\
```text id=\"y6kqmx\"\
NOTICE\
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
  ↓\
CLOSED\
```\
\
Alternative:\
\
```text id=\"a0n4h1\"\
REJECTED\
WITHDRAWN\
```\
\
---\
\
# 43.65 — COLLECTION STATE MACHINE\
\
```text id=\"d2pl0g\"\
PREMIUM_DUE\
   ↓\
OVERDUE\
   ↓\
GRACE_PERIOD\
   ├── PAID → CURRENT\
   │\
   └── UNPAID\
         ↓\
       LAPSED\
```\
\
---\
\
# 43.66 — CUSTOMER INSURANCE ROUTES\
\
```text id=\"w5x0c1\"\
src/app/dashboard/insurance/\
├── page.tsx\
├── products/\
├── quotes/\
├── applications/\
├── policies/\
├── policies/[policyId]/\
│   ├── page.tsx\
│   ├── coverage/\
│   ├── premiums/\
│   ├── documents/\
│   ├── beneficiaries/\
│   ├── claims/\
│   ├── renew/\
│   └── cancel/\
├── claims/\
├── payments/\
└── settings/\
```\
\
---\
\
# 43.67 — ADMIN INSURANCE CENTER\
\
```text id=\"f4a2k5\"\
src/app/admin/insurance/\
├── page.tsx\
├── customers/\
├── products/\
├── quotes/\
├── applications/\
├── underwriting/\
├── policies/\
├── coverages/\
├── premiums/\
├── billing/\
├── claims/\
├── claim-assessment/\
├── reserves/\
├── claim-payments/\
├── recoveries/\
├── subrogation/\
├── reinsurance/\
├── commissions/\
├── renewals/\
├── cancellations/\
├── reinstatements/\
├── reconciliation/\
├── exceptions/\
├── providers/\
├── reports/\
└── audit/\
```\
\
---\
\
# 43.68 — INSURANCE PERMISSIONS\
\
Add:\
\
```text id=\"z3q3py\"\
insurance.read\
insurance.profile.manage\
\
insurance_products.read\
insurance_products.manage\
\
insurance_quotes.read\
insurance_quotes.create\
\
insurance_applications.read\
insurance_applications.create\
insurance_applications.review\
\
insurance_underwriting.read\
insurance_underwriting.decide\
\
insurance_policies.read\
insurance_policies.manage\
insurance_policies.cancel\
insurance_policies.reinstate\
\
insurance_premiums.read\
insurance_premiums.manage\
\
insurance_claims.read\
insurance_claims.create\
insurance_claims.assess\
insurance_claims.approve\
insurance_claims.reject\
\
insurance_claim_payments.read\
insurance_claim_payments.approve\
insurance_claim_payments.execute\
\
insurance_reserves.read\
insurance_reserves.manage\
\
insurance_recovery.read\
insurance_recovery.manage\
\
insurance_reinsurance.read\
insurance_reinsurance.manage\
\
insurance_commissions.read\
insurance_commissions.manage\
\
insurance_reconciliation.read\
insurance_reconciliation.manage\
```\
\
---\
\
# 43.69 — SEGREGATION OF DUTIES\
\
Sensitive claim flow:\
\
```text id=\"2r7k7u\"\
CLAIM ASSESSOR\
      ↓\
CLAIM REVIEWER\
      ↓\
CLAIM APPROVER\
      ↓\
PAYMENT AUTHORIZER\
      ↓\
PAYMENT EXECUTOR\
```\
\
For high-value claims, configurable additional approval may be required.\
\
---\
\
# 43.70 — INSURANCE AUDIT EVENTS\
\
```text id=\"8f5q1n\"\
INSURANCE_PROFILE_CREATED\
INSURANCE_PROFILE_UPDATED\
\
INSURANCE_PRODUCT_CREATED\
INSURANCE_PRODUCT_VERSION_ACTIVATED\
\
INSURANCE_QUOTE_CREATED\
INSURANCE_QUOTE_ACCEPTED\
INSURANCE_QUOTE_EXPIRED\
\
INSURANCE_APPLICATION_CREATED\
INSURANCE_APPLICATION_SUBMITTED\
INSURANCE_UNDERWRITING_COMPLETED\
INSURANCE_APPLICATION_APPROVED\
INSURANCE_APPLICATION_DECLINED\
\
INSURANCE_OFFER_CREATED\
INSURANCE_OFFER_ACCEPTED\
\
INSURANCE_POLICY_CREATED\
INSURANCE_POLICY_ISSUED\
INSURANCE_POLICY_SUSPENDED\
INSURANCE_POLICY_LAPSED\
INSURANCE_POLICY_REINSTATED\
INSURANCE_POLICY_CANCELLED\
INSURANCE_POLICY_RENEWED\
\
INSURANCE_ENDORSEMENT_CREATED\
INSURANCE_ENDORSEMENT_APPROVED\
INSURANCE_ENDORSEMENT_EXECUTED\
\
INSURANCE_PREMIUM_ASSESSED\
INSURANCE_PREMIUM_PAID\
INSURANCE_PREMIUM_REFUNDED\
\
INSURANCE_CLAIM_CREATED\
INSURANCE_CLAIM_SUBMITTED\
INSURANCE_CLAIM_ASSESSED\
INSURANCE_CLAIM_INFORMATION_REQUESTED\
INSURANCE_CLAIM_APPROVED\
INSURANCE_CLAIM_REJECTED\
\
INSURANCE_CLAIM_RESERVE_CREATED\
INSURANCE_CLAIM_RESERVE_ADJUSTED\
INSURANCE_CLAIM_RESERVE_RELEASED\
\
INSURANCE_CLAIM_PAYMENT_APPROVED\
INSURANCE_CLAIM_PAYMENT_SENT\
INSURANCE_CLAIM_PAYMENT_COMPLETED\
\
INSURANCE_RECOVERY_CREATED\
INSURANCE_RECOVERY_RECEIVED\
\
INSURANCE_SUBROGATION_CREATED\
INSURANCE_SUBROGATION_RECOVERED\
\
INSURANCE_REINSURANCE_CREATED\
INSURANCE_REINSURANCE_CLAIM_SUBMITTED\
INSURANCE_REINSURANCE_RECOVERY_RECEIVED\
\
INSURANCE_COMMISSION_CALCULATED\
INSURANCE_COMMISSION_APPROVED\
INSURANCE_COMMISSION_PAID\
\
INSURANCE_RECONCILIATION_BREAK\
INSURANCE_RECONCILIATION_RESOLVED\
```\
\
---\
\
# 43.71 — INSURANCE DOCUMENT EVENTS\
\
Connect with 
