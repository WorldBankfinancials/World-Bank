# PHASE 6 — PAYMENTS, BILLS

PHASE 6 — PAYMENTS, BILLS \u0026 CARDS\
\
This phase connects the customer-facing payment system to:\
\
```text\
Customer\
   ↓\
Payment UI\
   ↓\
Validation\
   ↓\
Authentication\
   ↓\
Idempotency\
   ↓\
Limits\
   ↓\
Fraud / Risk\
   ↓\
Payment Engine\
   ↓\
Provider / Merchant / Biller\
   ↓\
Transaction\
   ↓\
Ledger\
   ↓\
Settlement\
   ↓\
Reconciliation\
   ↓\
Audit\
   ↓\
Notifications\
```\
\
The important distinction is that **payments are not themselves the ledger**.\
\
The payment system manages the payment lifecycle. The ledger records the financial effect.\
\
---\
\
# 6.1 Payment feature structure\
\
Create:\
\
```text\
src/features/payments/\
├── components/\
│   ├── payment-form.tsx\
│   ├── payment-method-selector.tsx\
│   ├── payment-amount-input.tsx\
│   ├── payment-review.tsx\
│   ├── payment-confirmation.tsx\
│   ├── payment-status.tsx\
│   ├── payment-receipt.tsx\
│   ├── payment-history.tsx\
│   ├── payment-details.tsx\
│   ├── payment-timeline.tsx\
│   ├── refund-form.tsx\
│   └── refund-status.tsx\
│\
├── actions/\
│   ├── create-payment.ts\
│   ├── authorize-payment.ts\
│   ├── capture-payment.ts\
│   ├── cancel-payment.ts\
│   ├── fail-payment.ts\
│   ├── refund-payment.ts\
│   ├── reverse-payment.ts\
│   └── retry-payment.ts\
│\
├── queries/\
│   ├── get-payment.ts\
│   ├── get-payments.ts\
│   ├── get-payment-status.ts\
│   ├── get-payment-history.ts\
│   └── get-payment-refunds.ts\
│\
├── services/\
│   ├── payment-engine.ts\
│   ├── payment-authorizer.ts\
│   ├── payment-capture-service.ts\
│   ├── payment-refund-service.ts\
│   ├── payment-reversal-service.ts\
│   ├── payment-limit-service.ts\
│   ├── payment-risk-service.ts\
│   └── payment-fee-service.ts\
│\
├── repositories/\
│   ├── payment-repository.ts\
│   ├── payment-event-repository.ts\
│   ├── payment-attempt-repository.ts\
│   └── payment-refund-repository.ts\
│\
├── schemas/\
│   ├── create-payment.schema.ts\
│   ├── authorize-payment.schema.ts\
│   ├── capture-payment.schema.ts\
│   ├── refund-payment.schema.ts\
│   └── cancel-payment.schema.ts\
│\
├── types/\
│   ├── payment.ts\
│   ├── payment-status.ts\
│   ├── payment-method.ts\
│   ├── payment-provider.ts\
│   └── payment-events.ts\
│\
├── constants/\
│   ├── payment-status.ts\
│   ├── payment-types.ts\
│   └── payment-events.ts\
│\
└── index.ts\
```\
\
---\
\
# 6.2 Payment types\
\
A payment should have a clear lifecycle.\
\
```ts\
export type PaymentStatus =\
  | \"CREATED\"\
  | \"PENDING\"\
  | \"REQUIRES_AUTHENTICATION\"\
  | \"AUTHORIZED\"\
  | \"PROCESSING\"\
  | \"CAPTURED\"\
  | \"COMPLETED\"\
  | \"FAILED\"\
  | \"CANCELLED\"\
  | \"REFUNDED\"\
  | \"PARTIALLY_REFUNDED\"\
  | \"REVERSED\";\
```\
\
Payment types:\
\
```ts\
export type PaymentType =\
  | \"MERCHANT\"\
  | \"BILL\"\
  | \"AIRTIME\"\
  | \"SUBSCRIPTION\"\
  | \"CARD\"\
  | \"WALLET\"\
  | \"ACCOUNT\"\
  | \"INTERNATIONAL\";\
```\
\
Payment methods:\
\
```ts\
export type PaymentMethodType =\
  | \"BANK_ACCOUNT\"\
  | \"WALLET\"\
  | \"CARD\"\
  | \"EXTERNAL_CARD\"\
  | \"DIRECT_DEBIT\"\
  | \"PROVIDER_BALANCE\";\
```\
\
---\
\
# 6.3 Payment database\
\
Add:\
\
```text\
payments\
payment_methods\
payment_providers\
payment_provider_accounts\
payment_requests\
payment_events\
payment_attempts\
payment_fees\
payment_taxes\
payment_refunds\
payment_reversals\
payment_failures\
scheduled_payments\
```\
\
A core `payments` table could contain:\
\
```text\
id\
customer_id\
source_account_id\
source_wallet_id\
payment_type\
payment_method\
currency_code\
amount\
fee_amount\
tax_amount\
total_amount\
merchant_id\
biller_id\
provider_id\
provider_reference\
status\
idempotency_key\
description\
metadata\
created_at\
authorized_at\
captured_at\
completed_at\
failed_at\
cancelled_at\
```\
\
---\
\
# 6.4 Payment state machine\
\
Do not allow arbitrary status changes.\
\
For example:\
\
```text\
CREATED\
   ↓\
PENDING\
   ↓\
REQUIRES_AUTHENTICATION\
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
Failure:\
\
```text\
PENDING\
   ↓\
FAILED\
```\
\
Cancellation:\
\
```text\
PENDING\
   ↓\
CANCELLED\
```\
\
Reversal:\
\
```text\
COMPLETED\
   ↓\
REVERSED\
```\
\
Refund:\
\
```text\
COMPLETED\
   ↓\
PARTIALLY_REFUNDED\
   ↓\
REFUNDED\
```\
\
The application service should reject invalid transitions.\
\
```ts\
const allowedTransitions = {\
  CREATED: [\"PENDING\", \"CANCELLED\"],\
  PENDING: [\
    \"REQUIRES_AUTHENTICATION\",\
    \"AUTHORIZED\",\
    \"PROCESSING\",\
    \"FAILED\",\
    \"CANCELLED\",\
  ],\
  REQUIRES_AUTHENTICATION: [\
    \"AUTHORIZED\",\
    \"FAILED\",\
    \"CANCELLED\",\
  ],\
  AUTHORIZED: [\
    \"PROCESSING\",\
    \"CAPTURED\",\
    \"CANCELLED\",\
  ],\
  PROCESSING: [\
    \"CAPTURED\",\
    \"COMPLETED\",\
    \"FAILED\",\
  ],\
  CAPTURED: [\
    \"COMPLETED\",\
    \"REVERSED\",\
  ],\
  COMPLETED: [\
    \"PARTIALLY_REFUNDED\",\
    \"REFUNDED\",\
    \"REVERSED\",\
  ],\
};\
```\
\
---\
\
# 6.5 Payment creation\
\
Application layer:\
\
```text\
src/application/payments/\
├── create-payment/\
│   ├── create-payment.ts\
│   ├── create-payment-input.ts\
│   └── index.ts\
│\
├── authorize-payment/\
├── capture-payment/\
├── cancel-payment/\
├── refund-payment/\
├── reverse-payment/\
└── retry-payment/\
```\
\
The creation flow:\
\
```text\
POST /api/payments\
        ↓\
Authenticate customer\
        ↓\
Validate request\
        ↓\
Check account ownership\
        ↓\
Check account status\
        ↓\
Check available balance\
        ↓\
Check payment limits\
        ↓\
Check beneficiary/merchant\
        ↓\
Check fraud/risk\
        ↓\
Check idempotency\
        ↓\
Create payment\
        ↓\
Create payment attempt\
        ↓\
Reserve funds / create hold\
        ↓\
Return payment\
```\
\
---\
\
# 6.6 Payment API routes\
\
Create:\
\
```text\
src/app/api/payments/\
├── route.ts\
├── [paymentId]/\
│   ├── route.ts\
│   ├── authorize/\
│   │   └── route.ts\
│   ├── capture/\
│   │   └── route.ts\
│   ├── cancel/\
│   │   └── route.ts\
│   ├── refund/\
│   │   └── route.ts\
│   ├── reverse/\
│   │   └── route.ts\
│   └── retry/\
│       └── route.ts\
└── history/\
    └── route.ts\
```\
\
---\
\
# 6.7 Payment repository\
\
```ts\
export interface PaymentRepository {\
  create(input: CreatePaymentInput): Promise\u003cPayment\u003e;\
\
  findById(\
    paymentId: string\
  ): Promise\u003cPayment | null\u003e;\
\
  findByIdForCustomer(\
    paymentId: string,\
    customerId: string\
  ): Promise\u003cPayment | null\u003e;\
\
  updateStatus(\
    paymentId: string,\
    status: PaymentStatus\
  ): Promise\u003cvoid\u003e;\
\
  createAttempt(\
    paymentId: string\
  ): Promise\u003cPaymentAttempt\u003e;\
\
  createEvent(\
    event: PaymentEvent\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 6.8 Payment provider abstraction\
\
Do not put provider-specific code inside your payment engine.\
\
Use:\
\
```text\
src/integrations/payments/\
├── interfaces/\
│   ├── payment-provider.ts\
│   ├── transfer-provider.ts\
│   ├── bill-provider.ts\
│   ├── card-provider.ts\
│   └── settlement-provider.ts\
│\
├── providers/\
│   ├── provider-a/\
│   ├── provider-b/\
│   └── provider-c/\
│\
└── errors/\
    └── provider-errors.ts\
```\
\
Interface:\
\
```ts\
export interface PaymentProvider {\
  authorize(\
    request: ProviderAuthorizationRequest\
  ): Promise\u003cProviderAuthorizationResult\u003e;\
\
  capture(\
    request: ProviderCaptureRequest\
  ): Promise\u003cProviderCaptureResult\u003e;\
\
  cancel(\
    providerReference: string\
  ): Promise\u003cvoid\u003e;\
\
  refund(\
    request: ProviderRefundRequest\
  ): Promise\u003cProviderRefundResult\u003e;\
\
  getStatus(\
    providerReference: string\
  ): Promise\u003cProviderPaymentStatus\u003e;\
}\
```\
\
This means the World Bank application does not care which external processor is being used.\
\
---\
\
# 6.9 Payment provider database\
\
```text\
payment_providers\
```\
\
Fields:\
\
```text\
id\
name\
code\
provider_type\
status\
country\
supported_currencies\
supports_authorization\
supports_capture\
supports_refunds\
supports_webhooks\
configuration\
created_at\
updated_at\
```\
\
Never put secret API keys directly into normal database rows.\
\
Store secret credentials using an appropriate secret-management mechanism, with only metadata/reference information in application tables.\
\
---\
\
# 6.10 Merchant payments\
\
Merchant payments need:\
\
```text\
merchants\
merchant_accounts\
merchant_terminals\
merchant_payment_methods\
merchant_transactions\
```\
\
Add:\
\
```text\
supabase/schemas/\
├── 75_merchants.sql\
├── 76_merchant_accounts.sql\
├── 77_merchant_transactions.sql\
└── 78_merchant_terminals.sql\
```\
\
A merchant payment:\
\
```text\
Customer\
   ↓\
Merchant\
   ↓\
Payment request\
   ↓\
Authentication\
   ↓\
Risk check\
   ↓\
Authorization\
   ↓\
Funds hold\
   ↓\
Merchant/provider\
   ↓\
Capture\
   ↓\
Ledger\
   ↓\
Settlement\
```\
\
---\
\
# 6.11 Payment authorization vs capture\
\
Keep these separate.\
\
### Authorization\
\
```text\
Customer has ₦100,000\
Payment = ₦30,000\
\
Available:\
₦70,000\
\
Held:\
₦30,000\
```\
\
The money has not necessarily been finally settled to the merchant.\
\
### Capture\
\
When captured:\
\
```text\
Payment\
   ↓\
Release authorization hold\
   ↓\
Create accounting transaction\
   ↓\
Post ledger\
   ↓\
Merchant receivable\
   ↓\
Settlement\
```\
\
This distinction becomes extremely important for cards and merchant payments.\
\
---\
\
# 6.12 Refund engine\
\
Refunds should never simply edit the original transaction.\
\
Create:\
\
```text\
payment_refunds\
```\
\
Example:\
\
```text\
Original payment\
₦50,000\
       ↓\
Refund\
₦20,000\
       ↓\
Remaining refundable amount\
₦30,000\
```\
\
A refund record:\
\
```text\
id\
payment_id\
amount\
currency_code\
reason\
status\
provider_reference\
requested_by\
approved_by\
created_at\
completed_at\
```\
\
Statuses:\
\
```text\
REQUESTED\
APPROVED\
PROCESSING\
COMPLETED\
FAILED\
CANCELLED\
```\
\
Ledger:\
\
```text\
Original:\
Debit Customer\
Credit Merchant/Settlement\
\
Refund:\
Debit Merchant/Settlement\
Credit Customer\
```\
\
The exact accounts depend on the institution's accounting model.\
\
---\
\
# 6.13 Bill-payment system\
\
Now create:\
\
```text\
src/features/bills/\
├── components/\
│   ├── biller-selector.tsx\
│   ├── biller-product-selector.tsx\
│   ├── customer-reference-input.tsx\
│   ├── bill-payment-form.tsx\
│   ├── bill-payment-review.tsx\
│   ├── bill-payment-status.tsx\
│   └── bill-payment-receipt.tsx\
│\
├── actions/\
│   ├── validate-biller.ts\
│   ├── create-bill-payment.ts\
│   ├── process-bill-payment.ts\
│   ├── cancel-bill-payment.ts\
│   └── retry-bill-payment.ts\
│\
├── queries/\
│   ├── get-billers.ts\
│   ├── get-biller-products.ts\
│   ├── get-bill-payment.ts\
│   └── get-bill-payment-history.ts\
│\
├── services/\
│   ├── bill-payment-engine.ts\
│   ├── biller-service.ts\
│   ├── bill-validation-service.ts\
│   └── bill-payment-reconciliation.ts\
│\
├── repositories/\
│   ├── biller-repository.ts\
│   └── bill-payment-repository.ts\
│\
├── schemas/\
│   ├── validate-biller.schema.ts\
│   └── create-bill-payment.schema.ts\
│\
└── types/\
    ├── biller.ts\
    └── bill-payment.ts\
```\
\
---\
\
# 6.14 Biller database\
\
Create:\
\
```text\
billers\
biller_categories\
biller_products\
customer_billers\
bill_payments\
bill_payment_attempts\
bill_payment_events\
bill_payment_refunds\
```\
\
Example:\
\
```text\
biller_categories\
-----------------\
electricity\
water\
internet\
television\
telecommunications\
government\
insurance\
education\
other\
```\
\
A biller:\
\
```text\
id\
category_id\
name\
code\
country\
status\
provider_id\
supports_validation\
supports_refunds\
created_at\
updated_at\
```\
\
A biller product:\
\
```text\
id\
biller_id\
name\
code\
product_type\
currency_code\
min_amount\
max_amount\
fixed_fee\
percentage_fee\
status\
```\
\
---\
\
# 6.15 Bill payment flow\
\
Example:\
\
```text\
Customer\
   ↓\
Bills\
   ↓\
Electricity\
   ↓\
Select provider\
   ↓\
Enter meter/account number\
   ↓\
Validate customer\
   ↓\
Return customer information\
   ↓\
Enter amount\
   ↓\
Review\
   ↓\
Authentication\
   ↓\
Risk\
   ↓\
Idempotency\
   ↓\
Debit customer\
   ↓\
Provider request\
   ↓\
Provider response\
   ↓\
Ledger\
   ↓\
Receipt\
   ↓\
Notification\
```\
\
Important: **never assume a provider response means settlement is complete**.\
\
Provider state must be mapped into your internal state machine.\
\
---\
\
# 6.16 Bill provider abstraction\
\
```ts\
export interface BillProvider {\
  validateCustomer(\
    request: ValidateBillCustomerRequest\
  ): Promise\u003cBillCustomerValidationResult\u003e;\
\
  purchase(\
    request: BillPurchaseRequest\
  ): Promise\u003cBillPurchaseResult\u003e;\
\
  getStatus(\
    providerReference: string\
  ): Promise\u003cBillPaymentStatus\u003e;\
\
  reverse(\
    providerReference: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 6.17 Airtime\
\
Airtime should use the same payment infrastructure rather than becoming a completely separate financial engine.\
\
```text\
src/features/airtime/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Flow:\
\
```text\
Select network\
      ↓\
Enter phone number\
      ↓\
Amount\
      ↓\
Validation\
      ↓\
Risk\
      ↓\
Authentication\
      ↓\
Debit\
      ↓\
Provider\
      ↓\
Completion\
      ↓\
Ledger\
      ↓\
Receipt\
```\
\
---\
\
# 6.18 Cards — new major subsystem\
\
Now we build:\
\
```text\
src/features/cards/\
├── components/\
│   ├── card-display.tsx\
│   ├── card-list.tsx\
│   ├── card-details.tsx\
│   ├── card-activation-form.tsx\
│   ├── card-freeze-button.tsx\
│   ├── card-limit-form.tsx\
│   ├── card-pin-form.tsx\
│   ├── card-replacement-form.tsx\
│   ├── card-transaction-list.tsx\
│   └── card-security-settings.tsx\
│\
├── actions/\
│   ├── order-card.ts\
│   ├── activate-card.ts\
│   ├── freeze-card.ts\
│   ├── unfreeze-card.ts\
│   ├── replace-card.ts\
│   ├── change-card-limit.ts\
│   ├── create-virtual-card.ts\
│   └── close-card.ts\
│\
├── queries/\
│   ├── get-cards.ts\
│   ├── get-card.ts\
│   ├── get-card-transactions.ts\
│   ├── get-card-limits.ts\
│   └── get-card-events.ts\
│\
├── services/\
│   ├── card-service.ts\
│   ├── card-authorization-service.ts\
│   ├── card-security-service.ts\
│   ├── card-limit-service.ts\
│   ├── card-token-service.ts\
│   ├── card-settlement-service.ts\
│   └── card-dispute-service.ts\
│\
├── repositories/\
│   ├── card-repository.ts\
│   ├── card-transaction-repository.ts\
│   └── card-event-repository.ts\
│\
├── schemas/\
│   ├── order-card.schema.ts\
│   ├── activate-card.schema.ts\
│   ├── freeze-card.schema.ts\
│   ├── card-limit.schema.ts\
│   └── replace-card.schema.ts\
│\
├── security/\
│   ├── card-security.ts\
│   ├── transaction-verification.ts\
│   └── sensitive-data-policy.ts\
│\
└── types/\
    ├── card.ts\
    ├── card-status.ts\
    ├── card-transaction.ts\
    └── card-authorization.ts\
```\
\
---\
\
# 6.19 Card database\
\
Existing planned tables:\
\
```text\
cards\
card_accounts\
card_products\
card_events\
card_status_history\
card_limits\
card_transactions\
card_authorizations\
card_declines\
card_disputes\
card_replacements\
card_tokens\
```\
\
I would also add:\
\
```text\
card_programs\
card_networks\
card_merchants\
card_transaction_events\
card_authorization_holds\
card_settlement_items\
card_security_events\
```\
\
---\
\
# 6.20 Never store raw card secrets unnecessarily\
\
For a professional implementation, sensitive payment-card data needs special handling.\
\
Do **not** casually store:\
\
```text\
full PAN\
CVV\
PIN\
PIN block\
raw magnetic stripe data\
```\
\
in ordinary application tables.\
\
Instead, the application should generally work with:\
\
```text\
card_id\
token\
masked_pan\
expiry metadata where appropriate\
provider_reference\
network_reference\
```\
\
For example:\
\
```text\
**** **** **** 4821\
```\
\
The actual sensitive card-processing architecture depends on the card processor and applicable compliance requirements.\
\
---\
\
# 6.21 Card lifecycle\
\
```text\
ORDERED\
   ↓\
ISSUED\
   ↓\
DELIVERED\
   ↓\
ACTIVATED\
   ↓\
ACTIVE\
```\
\
Temporary states:\
\
```text\
FROZEN\
BLOCKED\
EXPIRED\
REPLACEMENT_PENDING\
CLOSED\
```\
\
Example:\
\
```text\
ACTIVE\
  ↓\
FROZEN\
  ↓\
ACTIVE\
```\
\
Permanent:\
\
```text\
ACTIVE\
  ↓\
CLOSED\
```\
\
---\
\
# 6.22 Card activation\
\
Route:\
\
```text\
/dashboard/cards/activate\
```\
\
Backend:\
\
```text\
POST /api/cards/[cardId]/activate\
```\
\
Flow:\
\
```text\
Customer\
↓\
Authenticated\
↓\
Card ownership check\
↓\
Card status check\
↓\
Activation verification\
↓\
Security check\
↓\
Activate card\
↓\
Create card event\
↓\
Audit\
↓\
Notification\
```\
\
---\
\
# 6.23 Freeze/unfreeze\
\
Freeze is an important customer security feature.\
\
```text\
ACTIVE\
   ↓\
FREEZE\
   ↓\
FROZEN\
```\
\
When frozen, authorization requests should be rejected.\
\
But distinguish:\
\
```text\
customer_frozen\
fraud_blocked\
compliance_blocked\
expired\
closed\
```\
\
These should not all be represented by one generic status.\
\
For example:\
\
```text\
card_status = ACTIVE\
\
security_state:\
  customer_freeze = true\
  fraud_block = false\
  compliance_block = false\
```\
\
This avoids losing the reason for a restriction.\
\
---\
\
# 6.24 Card limits\
\
Create:\
\
```text\
card_limits\
```\
\
Possible dimensions:\
\
```text\
daily_purchase_limit\
daily_cash_limit\
monthly_purchase_limit\
online_purchase_limit\
contactless_limit\
international_limit\
single_transaction_limit\
```\
\
The limit service:\
\
```text\
Card\
 ↓\
Requested transaction\
 ↓\
Current usage\
 ↓\
Applicable limits\
 ↓\
Remaining amount\
 ↓\
Approve / decline\
```\
\
---\
\
# 6.25 Card authorization engine\
\
This is one of the most important pieces.\
\
```text\
src/features/cards/services/card-authorization-service.ts\
```\
\
Conceptually:\
\
```text\
Authorization request\
        ↓\
Validate card\
        ↓\
Check card status\
        ↓\
Check expiry\
        ↓\
Check merchant\
        ↓\
Check transaction type\
        ↓\
Check country/region rules\
        ↓\
Check available balance/credit\
        ↓\
Check limits\
        ↓\
Fraud/risk\
        ↓\
3DS / additional verification where applicable\
        ↓\
Create authorization\
        ↓\
Create hold\
        ↓\
Approve / decline\
```\
\
---\
\
# 6.26 Card authorization table\
\
```text\
card_authorizations\
```\
\
Fields:\
\
```text\
id\
card_id\
card_transaction_id\
merchant_id\
amount\
currency_code\
status\
authorization_code\
provider_reference\
network_reference\
response_code\
decline_reason\
hold_id\
requested_at\
approved_at\
expired_at\
reversed_at\
```\
\
---\
\
# 6.27 Card transaction lifecycle\
\
A card transaction can move through:\
\
```text\
AUTHORIZED\
    ↓\
CAPTURED\
    ↓\
SETTLED\
```\
\
Or:\
\
```text\
AUTHORIZED\
    ↓\
REVERSED\
```\
\
Or:\
\
```text\
AUTHORIZED\
    ↓\
EXPIRED\
```\
\
This must be separate from the customer's visible transaction status where necessary.\
\
---\
\
# 6.28 Card authorization hold\
\
Suppose:\
\
```text\
Account balance = ₦200,000\
Card purchase = ₦50,000\
```\
\
After authorization:\
\
```text\
Ledger balance:\
₦200,000\
\
Held:\
₦50,000\
\
Available:\
₦150,000\
```\
\
The hold prevents the customer from spending the same ₦50,000 somewhere else.\
\
When captured:\
\
```text\
Hold ₦50,000\
      ↓\
Release hold\
      ↓\
Post final transaction\
```\
\
---\
\
# 6.29 Card decline system\
\
Create:\
\
```text\
card_declines\
```\
\
Store structured reasons such as:\
\
```text\
INSUFFICIENT_FUNDS\
CARD_FROZEN\
CARD_BLOCKED\
LIMIT_EXCEEDED\
EXPIRED_CARD\
INVALID_TRANSACTION\
FRAUD_SUSPECTED\
MERCHANT_BLOCKED\
COUNTRY_RESTRICTED\
AUTHENTICATION_REQUIRED\
PROCESSOR_ERROR\
```\
\
Don't expose internal fraud/risk logic directly to customers.\
\
The customer might receive:\
\
\u003e Transaction declined. Please try another payment method.\
\
while the internal system records a detailed risk reason.\
\
---\
\
# 6.30 Card refunds\
\
Card refund:\
\
```text\
Merchant\
   ↓\
Refund request\
   ↓\
Provider\
   ↓\
Card transaction\
   ↓\
Refund\
   ↓\
Ledger\
   ↓\
Customer balance\
```\
\
Tables:\
\
```text\
card_refunds\
```\
\
can either be a dedicated table or be linked into the broader:\
\
```text\
payment_refunds\
```\
\
depending on your accounting design.\
\
---\
\
# 6.31 Card disputes\
\
Create:\
\
```text\
src/features/disputes/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Card dispute:\
\
```text\
Customer\
 ↓\
Reports transaction\
 ↓\
Dispute created\
 ↓\
Temporary status/credit rules\
 ↓\
Investigation\
 ↓\
Evidence collection\
 ↓\
Provider/network\
 ↓\
Decision\
 ↓\
Adjustment\
 ↓\
Ledger\
 ↓\
Case closed\
```\
\
Tables:\
\
```text\
disputes\
dispute_events\
card_disputes\
chargebacks\
chargeback_events\
```\
\
---\
\
# 6.32 Card webhooks\
\
Create:\
\
```text\
src/app/api/webhooks/cards/\
├── authorization/\
│   └── route.ts\
├── transaction/\
│   └── route.ts\
├── settlement/\
│   └── route.ts\
├── refund/\
│   └── route.ts\
└── dispute/\
    └── route.ts\
```\
\
Every webhook:\
\
```text\
Receive\
 ↓\
Authenticate signature\
 ↓\
Identify provider\
 ↓\
Check provider event ID\
 ↓\
Idempotency\
 ↓\
Persist event\
 ↓\
Process event\
 ↓\
Update internal state\
 ↓\
Ledger if required\
 ↓\
Audit\
 ↓\
Outbox\
 ↓\
Return success\
```\
\
Never blindly process a webhook twice.\
\
---\
\
# 6.33 Unified payment events\
\
Create:\
\
```text\
payment_events\
```\
\
Example event types:\
\
```text\
PAYMENT_CREATED\
PAYMENT_AUTHORIZED\
PAYMENT_CAPTURED\
PAYMENT_PROCESSING\
PAYMENT_COMPLETED\
PAYMENT_FAILED\
PAYMENT_CANCELLED\
PAYMENT_REVERSED\
PAYMENT_REFUND_REQUESTED\
PAYMENT_REFUND_COMPLETED\
PAYMENT_REFUND_FAILED\
```\
\
This gives you a complete payment timeline.\
\
---\
\
# 6.34 Payment timeline\
\
Customer:\
\
```text\
Payment created\
      ↓\
Authentication completed\
      ↓\
Payment authorized\
      ↓\
Payment processing\
      ↓\
Payment completed\
```\
\
Admin:\
\
```text\
Payment created\
Provider request sent\
Provider reference received\
Provider callback received\
Risk decision\
Ledger posted\
Settlement pending\
Settlement completed\
```\
\
Different users see different levels of detail.\
\
---\
\
# 6.35 Payment reconciliation\
\
Payment reconciliation connects:\
\
```text\
Internal payment\
       ↕\
Provider record\
       ↕\
Bank/settlement account\
       ↕\
Ledger\
```\
\
Example mismatch:\
\
```text\
Internal:\
₦50,000 COMPLETED\
\
Provider:\
₦50,000 COMPLETED\
\
Ledger:\
₦50,000 POSTED\
\
Settlement:\
₦49,950\
```\
\
The system creates:\
\
```text\
reconciliation_exception\
```\
\
rather than silently changing the payment.\
\
---\
\
# 6.36 Admin payment operations\
\
Add:\
\
```text\
src/app/admin/payments/\
├── page.tsx\
├── pending/\
├── processing/\
├── completed/\
├── failed/\
├── refunds/\
├── reversals/\
├── disputes/\
├── provider-events/\
├── exceptions/\
└── [paymentId]/\
    ├── page.tsx\
    ├── timeline/\
    ├── attempts/\
    ├── ledger/\
    ├── provider/\
    ├── refunds/\
    ├── audit/\
    └── reconciliation/\
```\
\
Admin should be able to inspect a payment without directly modifying financial history.\
\
---\
\
# 6.37 Manual intervention\
\
For exceptional cases:\
\
```text\
Payment\
 ↓\
Exception\
 ↓\
Operations review\
 ↓\
Approval\
 ↓\
Corrective transaction\
 ↓\
Ledger\
 ↓\
Audit\
```\
\
Never:\
\
```text\
UPDATE payments\
SET status = 'COMPLETED'\
```\
\
just because an operator wants to fix something.\
\
Instead:\
\
```text\
Exception\
+\
reason\
+\
authorization\
+\
corrective operation\
+\
audit\
```\
\
---\
\
# 6.38 Notifications\
\
Payment notifications should integrate with the notification system we already created.\
\
Events:\
\
```text\
payment.created\
payment.authorized\
payment.completed\
payment.failed\
payment.refunded\
payment.reversed\
\
card.transaction.approved\
card.transaction.declined\
card.card.frozen\
card.card.unfrozen\
\
bill.payment.completed\
bill.payment.failed\
airtime.purchase.completed\
```\
\
Channels:\
\
```text\
in_app\
email\
sms\
push\
```\
\
---\
\
# 6.39 Final 
