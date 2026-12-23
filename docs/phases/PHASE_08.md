# Phase 8:

Phase 8:\
\
```text id=\"y7m2q9\"\
src/features/loans/\
├── components/\
│   ├── loan-dashboard.tsx\
│   ├── loan-product-card.tsx\
│   ├── loan-calculator.tsx\
│   ├── loan-application-form.tsx\
│   ├── loan-document-upload.tsx\
│   ├── loan-review.tsx\
│   ├── loan-offer.tsx\
│   ├── loan-schedule.tsx\
│   ├── loan-payment-form.tsx\
│   ├── loan-balance.tsx\
│   └── loan-status.tsx\
│\
├── actions/\
│   ├── create-loan-application.ts\
│   ├── submit-loan-application.ts\
│   ├── upload-loan-document.ts\
│   ├── approve-loan.ts\
│   ├── reject-loan.ts\
│   ├── accept-loan-offer.ts\
│   ├── disburse-loan.ts\
│   ├── make-loan-payment.ts\
│   ├── restructure-loan.ts\
│   └── close-loan.ts\
│\
├── queries/\
│   ├── get-loan-products.ts\
│   ├── get-loan-application.ts\
│   ├── get-loans.ts\
│   ├── get-loan.ts\
│   ├── get-loan-schedule.ts\
│   ├── get-loan-payments.ts\
│   └── get-loan-statements.ts\
│\
├── services/\
│   ├── loan-service.ts\
│   ├── underwriting-service.ts\
│   ├── credit-decision-service.ts\
│   ├── loan-schedule-service.ts\
│   ├── loan-interest-service.ts\
│   ├── loan-payment-service.ts\
│   ├── loan-disbursement-service.ts\
│   ├── loan-collection-service.ts\
│   └── loan-restructure-service.ts\
│\
├── repositories/\
│   ├── loan-repository.ts\
│   ├── loan-application-repository.ts\
│   ├── loan-schedule-repository.ts\
│   └── loan-payment-repository.ts\
│\
├── schemas/\
│   ├── loan-application.schema.ts\
│   ├── loan-payment.schema.ts\
│   ├── loan-offer.schema.ts\
│   └── loan-restructure.schema.ts\
│\
└── types/\
    ├── loan.ts\
    ├── loan-application.ts\
    ├── loan-schedule.ts\
    └── loan-payment.ts\
```\
\
---\
\
# 8.14 Loan database\
\
We already planned:\
\
```text id=\"b7q4n1\"\
loan_products\
loan_applications\
loan_application_documents\
loan_underwriting\
loan_decisions\
loans\
loan_balances\
loan_schedules\
loan_installments\
loan_payments\
loan_fees\
loan_interest\
loan_penalties\
loan_events\
loan_collateral\
loan_collections\
```\
\
Add:\
\
```text id=\"m4x8q2\"\
loan_offers\
loan_offer_acceptances\
loan_disbursements\
loan_status_history\
loan_restructures\
loan_writeoffs\
loan_recoveries\
loan_guarantors\
loan_covenants\
```\
\
---\
\
# 8.15 Loan products\
\
Create:\
\
```text id=\"w3n7c9\"\
loan_products\
```\
\
Fields:\
\
```text id=\"3q8v5m\"\
id\
name\
code\
loan_type\
currency_code\
minimum_amount\
maximum_amount\
minimum_term\
maximum_term\
interest_method\
interest_rate\
origination_fee\
late_payment_policy\
eligibility_rules\
status\
effective_from\
effective_until\
```\
\
Examples of product categories:\
\
```text id=\"p8m2x4\"\
PERSONAL\
BUSINESS\
EDUCATION\
AUTO\
MORTGAGE\
OVERDRAFT\
ASSET_FINANCE\
```\
\
---\
\
# 8.16 Loan application\
\
Application:\
\
```text id=\"6q4m8z\"\
Customer\
   ↓\
Select loan product\
   ↓\
Amount\
   ↓\
Term\
   ↓\
Purpose\
   ↓\
Income information\
   ↓\
Employment/business information\
   ↓\
Documents\
   ↓\
Consent\
   ↓\
Submit\
```\
\
Application states:\
\
```text id=\"2v8n5q\"\
DRAFT\
SUBMITTED\
VALIDATING\
UNDER_REVIEW\
ADDITIONAL_INFORMATION_REQUIRED\
APPROVED\
DECLINED\
OFFERED\
ACCEPTED\
CANCELLED\
EXPIRED\
```\
\
---\
\
# 8.17 Loan application table\
\
```text id=\"w5q7m3\"\
loan_applications\
```\
\
```text\
id\
customer_id\
loan_product_id\
requested_amount\
currency_code\
requested_term\
purpose\
employment_status\
monthly_income\
monthly_expenses\
existing_debt\
status\
submitted_at\
decision_at\
created_at\
updated_at\
```\
\
Sensitive financial information needs strict access control.\
\
---\
\
# 8.18 Underwriting\
\
Underwriting should be a separate service.\
\
```text id=\"n8x3q7\"\
src/features/loans/services/underwriting-service.ts\
```\
\
Inputs:\
\
```text id=\"c5m2v8\"\
Customer\
KYC status\
Income information\
Existing obligations\
Account behavior\
Loan history\
Credit information where legally available\
Fraud risk\
AML status\
Product eligibility\
```\
\
Output:\
\
```text id=\"v7q4m1\"\
UNDERWRITING_RESULT\
```\
\
with:\
\
```text\
eligible\
risk_grade\
recommended_amount\
recommended_term\
required_documents\
conditions\
reasons\
```\
\
---\
\
# 8.19 Credit decision\
\
Keep:\
\
```text id=\"9x4m7q\"\
underwriting\
```\
\
separate from:\
\
```text id=\"k2v8n5\"\
credit decision\
```\
\
For example:\
\
```text\
Underwriting\
     ↓\
Recommendation\
     ↓\
Credit policy\
     ↓\
Decision\
```\
\
Possible decisions:\
\
```text id=\"m7q3x9\"\
APPROVE\
APPROVE_WITH_CONDITIONS\
DECLINE\
REFER_TO_REVIEW\
```\
\
The system should preserve the factors and policy version used.\
\
---\
\
# 8.20 Credit decision table\
\
```text id=\"v5n8q2\"\
loan_decisions\
```\
\
Fields:\
\
```text\
id\
loan_application_id\
decision\
decision_reason\
risk_grade\
approved_amount\
approved_term\
interest_rate\
policy_version\
decisioned_by\
decisioned_at\
```\
\
For automated decisions:\
\
```text\
decision_source = AUTOMATED\
```\
\
For manual:\
\
```text\
decision_source = HUMAN\
```\
\
---\
\
# 8.21 Loan offer\
\
An approved application may produce an offer.\
\
```text id=\"x7m4q9\"\
loan_offers\
```\
\
Fields:\
\
```text\
id\
loan_application_id\
principal_amount\
interest_rate\
term\
payment_frequency\
fees\
total_interest_estimate\
estimated_total_repayment\
expires_at\
status\
```\
\
Offer states:\
\
```text id=\"q3v8n5\"\
CREATED\
PRESENTED\
ACCEPTED\
DECLINED\
EXPIRED\
CANCELLED\
```\
\
---\
\
# 8.22 Loan acceptance\
\
Customer:\
\
```text id=\"w4m7q2\"\
Review offer\
    ↓\
Accept\
    ↓\
Authentication\
    ↓\
Consent\
    ↓\
Loan agreement\
    ↓\
Disbursement\
```\
\
Record:\
\
```text id=\"n9x5v3\"\
accepted_at\
accepted_by\
consent_version\
agreement_document_id\
```\
\
---\
\
# 8.23 Loan creation\
\
After acceptance:\
\
```text id=\"8q2m6v\"\
loan_application\
       ↓\
loan_offer\
       ↓\
acceptance\
       ↓\
loan\
```\
\
The `loans` table becomes the actual financial obligation.\
\
---\
\
# 8.24 Loan table\
\
```text id=\"5v8q3m\"\
loans\
```\
\
Core fields:\
\
```text\
id\
customer_id\
loan_product_id\
loan_application_id\
currency_code\
principal_amount\
outstanding_principal\
interest_rate\
term\
payment_frequency\
start_date\
maturity_date\
status\
next_payment_date\
created_at\
```\
\
---\
\
# 8.25 Loan status\
\
```text id=\"7m3q9x\"\
PENDING_DISBURSEMENT\
ACTIVE\
PAST_DUE\
DELINQUENT\
RESTRUCTURED\
DEFAULTED\
WRITTEN_OFF\
PAID_OFF\
CLOSED\
```\
\
Don't use one status to represent every possible collection or risk condition.\
\
---\
\
# 8.26 Loan balance components\
\
A loan balance should be decomposed.\
\
```text id=\"3x8m5q\"\
principal_outstanding\
interest_outstanding\
fees_outstanding\
penalties_outstanding\
total_outstanding\
```\
\
This is much better than having one mysterious:\
\
```text\
balance\
```\
\
---\
\
# 8.27 Loan amortization\
\
Create:\
\
```text id=\"v2q7m4\"\
src/domain/loans/\
├── entities/\
│   ├── loan.ts\
│   ├── installment.ts\
│   └── repayment.ts\
│\
├── calculations/\
│   ├── amortization.ts\
│   ├── interest.ts\
│   ├── penalties.ts\
│   └── payoff.ts\
│\
├── rules/\
│   ├── repayment-allocation.ts\
│   └── delinquency.ts\
│\
└── index.ts\
```\
\
---\
\
# 8.28 Loan schedule\
\
Create:\
\
```text id=\"q5m8x2\"\
loan_schedules\
loan_installments\
```\
\
An installment:\
\
```text id=\"7v3n9q\"\
id\
loan_id\
installment_number\
due_date\
opening_principal\
principal_due\
interest_due\
fees_due\
penalty_due\
total_due\
principal_paid\
interest_paid\
fees_paid\
penalty_paid\
status\
```\
\
Statuses:\
\
```text id=\"m8q4x7\"\
UPCOMING\
DUE\
PARTIALLY_PAID\
PAID\
OVERDUE\
WAIVED\
```\
\
---\
\
# 8.29 Repayment allocation\
\
Suppose a customer pays:\
\
```text id=\"x2v7m5\"\
₦100,000\
```\
\
The payment allocation rules must be explicit.\
\
For example, a configured policy might allocate toward:\
\
```text id=\"q8m3v6\"\
fees\
penalties\
interest\
principal\
```\
\
But **do not hard-code this order blindly**. Make it a product/accounting policy.\
\
```text\
RepaymentAllocationPolicy\
```\
\
can define the order.\
\
---\
\
# 8.30 Loan payment\
\
Create:\
\
```text id=\"w9q4m2\"\
loan_payments\
```\
\
Fields:\
\
```text\
id\
loan_id\
customer_id\
source_account_id\
amount\
currency_code\
payment_reference\
status\
principal_component\
interest_component\
fee_component\
penalty_component\
transaction_id\
created_at\
completed_at\
```\
\
---\
\
# 8.31 Loan repayment flow\
\
```text id=\"c7m4x9\"\
Customer\
   ↓\
Loan\
   ↓\
Make payment\
   ↓\
Validate\
   ↓\
Authentication\
   ↓\
Check source account\
   ↓\
Risk\
   ↓\
Debit account\
   ↓\
Allocate payment\
   ↓\
Update loan balances\
   ↓\
Post ledger\
   ↓\
Update installment\
   ↓\
Receipt\
   ↓\
Audit\
   ↓\
Notification\
```\
\
---\
\
# 8.32 Loan disbursement\
\
Disbursement is a financial transaction.\
\
```text id=\"m5q8x3\"\
Approved loan\
     ↓\
Conditions satisfied\
     ↓\
Disbursement authorization\
     ↓\
Create disbursement\
     ↓\
Ledger\
     ↓\
Customer account\
     ↓\
Loan receivable\
```\
\
Create:\
\
```text id=\"v4n7q2\"\
loan_disbursements\
```\
\
Fields:\
\
```text\
id\
loan_id\
destination_account_id\
amount\
currency_code\
transaction_id\
status\
disbursed_at\
```\
\
---\
\
# 8.33 Loan ledger\
\
At disbursement, conceptually:\
\
```text id=\"q8m2x5\"\
Debit:\
Loan Receivable\
\
Credit:\
Customer Deposit / Cash\
```\
\
When interest is accrued:\
\
```text id=\"7n4v8q\"\
Debit:\
Accrued Interest Receivable / Loan Receivable\
\
Credit:\
Interest Income\
```\
\
When customer repays:\
\
```text id=\"x5m9q3\"\
Debit:\
Customer Deposit\
\
Credit:\
Loan Receivable\
Credit:\
Interest Receivable\
Credit:\
Fees\
```\
\
The exact chart-of-accounts structure should be configurable.\
\
---\
\
# 8.34 Interest accrual on loans\
\
Do not wait until payment arrives to calculate interest.\
\
Create:\
\
```text id=\"m3q7v8\"\
loan_interest\
```\
\
and:\
\
```text id=\"n8x4q2\"\
loan_interest_accruals\
```\
\
Daily process:\
\
```text id=\"5v7m2q\"\
Active loan\
   ↓\
Determine eligible balance\
   ↓\
Determine applicable rate\
   ↓\
Calculate accrual\
   ↓\
Record accrual\
```\
\
Posting frequency can then be configured.\
\
---\
\
# 8.35 Loan penalties\
\
Create:\
\
```text id=\"q4m8x6\"\
loan_penalties\
```\
\
But don't immediately create penalties simply because a date passed.\
\
Flow:\
\
```text id=\"v3n7q5\"\
Installment overdue\
      ↓\
Grace period\
      ↓\
Delinquency policy\
      ↓\
Penalty calculation\
      ↓\
Penalty assessment\
      ↓\
Ledger\
```\
\
---\
\
# 8.36 Collections\
\
Create:\
\
```text id=\"j7m2q9\"\
src/features/collections/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
└── types/\
```\
\
Database:\
\
```text id=\"x8q4m3\"\
loan_collections\
collection_cases\
collection_events\
collection_assignments\
collection_promises\
```\
\
Collection states:\
\
```text id=\"m5v9q2\"\
CURRENT\
EARLY_DELINQUENCY\
DELINQUENT\
SEVERELY_DELINQUENT\
DEFAULT\
RECOVERY\
```\
\
---\
\
# 8.37 Restructuring\
\
Some loans may require restructuring.\
\
```text id=\"7q3m8v\"\
Loan\
 ↓\
Restructure request\
 ↓\
Review\
 ↓\
Approval\
 ↓\
New terms\
 ↓\
New schedule\
 ↓\
Accounting adjustments\
 ↓\
Audit\
```\
\
Create:\
\
```text id=\"q8x4m2\"\
loan_restructures\
```\
\
Never simply overwrite the original schedule.\
\
Record:\
\
```text\
old_schedule_id\
new_schedule_id\
reason\
approved_by\
approved_at\
```\
\
---\
\
# 8.38 Write-offs\
\
Write-off is an accounting operation, not deletion.\
\
```text id=\"4m7q9x\"\
Loan\
 ↓\
Write-off assessment\
 ↓\
Approval\
 ↓\
Write-off journal\
 ↓\
Loan status\
 ↓\
Recovery tracking\
```\
\
Create:\
\
```text id=\"v8n3q5\"\
loan_writeoffs\
```\
\
The original loan history remains intact.\
\
---\
\
# 8.39 Customer loan pages\
\
The existing routes become:\
\
```text id=\"9q5m3x\"\
/dashboard/loans\
/dashboard/loans/products\
/dashboard/loans/apply\
/dashboard/loans/apply/personal\
/dashboard/loans/apply/business\
/dashboard/loans/apply/documents\
/dashboard/loans/apply/review\
/dashboard/loans/apply/result\
```\
\
And:\
\
```text id=\"x4m8q7\"\
/dashboard/loans/[loanId]\
/dashboard/loans/[loanId]/schedule\
/dashboard/loans/[loanId]/payments\
/dashboard/loans/[loanId]/documents\
/dashboard/loans/[loanId]/statements\
/dashboard/loans/repayment\
/dashboard/loans/history\
/dashboard/loans/calculator\
```\
\
---\
\
# 8.40 Loan API\
\
Create:\
\
```text id=\"7v2m5q\"\
src/app/api/loans/\
├── products/\
│   └── route.ts\
├── applications/\
│   ├── route.ts\
│   └── [applicationId]/\
│       ├── route.ts\
│       ├── submit/\
│       └── documents/\
├── offers/\
│   └── [offerId]/\
│       ├── route.ts\
│       └── accept/\
├── [loanId]/\
│   ├── route.ts\
│   ├── schedule/\
│   ├── payments/\
│   ├── statements/\
│   └── restructure/\
└── calculator/\
    └── route.ts\
```\
\
---\
\
# 8.41 Admin loan operations\
\
```text id=\"m8q3v7\"\
src/app/admin/loans/\
├── page.tsx\
├── applications/\
├── underwriting/\
├── decisions/\
├── offers/\
├── active/\
├── delinquent/\
├── collections/\
├── restructures/\
├── writeoffs/\
├── repayments/\
├── disbursements/\
├── products/\
├── rates/\
├── exceptions/\
└── [loanId]/\
    ├── page.tsx\
    ├── application/\
    ├── schedule/\
    ├── payments/\
    ├── ledger/\
    ├── documents/\
    ├── audit/\
    └── timeline/\
```\
\
---\
\
# 8.42 Loan security\
\
A loan operation must run through the same security pipeline:\
\
```text id=\"q7m4x8\"\
REQUEST\
 ↓\
AUTHENTICATION\
 ↓\
AUTHORIZATION\
 ↓\
KYC STATUS\
 ↓\
IDEMPOTENCY\
 ↓\
PRODUCT ELIGIBILITY\
 ↓\
FRAUD RISK\
 ↓\
AML STATUS\
 ↓\
CREDIT POLICY\
 ↓\
UNDERWRITING\
 ↓\
APPROVAL\
 ↓\
LEDGER\
```\
\
---\
\
# 8.43 Loan documents\
\
Integrate with the existing documents system:\
\
```text id=\"2x7m4q\"\
loan_application_documents\
```\
\
Possible categories:\
\
```text\
IDENTITY\
INCOME\
EMPLOYMENT\
BANK_STATEMENT\
BUSINESS\
COLLATERAL\
TAX\
AGREEMENT\
OTHER\
```\
\
Access should be limited to authorized customer/staff roles.\
\
---\
\
# 8.44 Savings and loans jobs\
\
Add:\
\
```text id=\"v8q2m5\"\
src/server/jobs/\
├── savings/\
│   ├── calculate-daily-interest.ts\
│   ├── post-interest.ts\
│   └── process-maturities.ts\
│\
└── loans/\
    ├── calculate-interest.ts\
    ├── generate-schedules.ts\
    ├── mark-overdue-installments.ts\
    ├── assess-penalties.ts\
    ├── process-repayments.ts\
    ├── collections.ts\
    └── maturity-processing.ts\
```\
\
Each job should have:\
\
```text id=\"q3m7x8\"\
job_id\
run_id\
started_at\
completed_at\
status\
attempt\
error\
metrics\
```\
\
through the existing job infrastructure.\
\
---\
\
# 8.45 Idempotency for financial jobs\
\
Suppose an interest-posting job crashes after posting.\
\
It must not post the same interest twice.\
\
Use:\
\
```text id=\"m5q8v4\"\
idempotency_key\
```\
\
such as:\
\
```text\
interest:{accountId}:{calculationDate}\
```\
\
Likewise:\
\
```text\
loan-interest:{loanId}:{date}\
```\
\
and:\
\
```text\
loan-installment:{loanId}:{installmentId}:payment\
```\
\
---\
\
# 8.46 
