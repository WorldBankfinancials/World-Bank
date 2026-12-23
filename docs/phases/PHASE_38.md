# Phase 38:

Phase 38:\
\
```text id=\"g7h8i9\"\
311_payment_methods.sql\
312_payment_customers.sql\
313_payment_orders.sql\
314_checkout_sessions.sql\
315_checkout_items.sql\
316_payment_intents.sql\
317_payment_attempts.sql\
318_payment_authentications.sql\
319_payment_captures.sql\
320_payment_refunds.sql\
321_payment_partial_refunds.sql\
322_payment_provider_transactions.sql\
323_payment_provider_events.sql\
324_merchants.sql\
325_merchant_accounts.sql\
326_merchant_payment_methods.sql\
327_merchant_settlement_accounts.sql\
328_merchant_fees.sql\
329_merchant_fee_versions.sql\
330_merchant_payouts.sql\
331_merchant_payout_items.sql\
332_payment_links.sql\
333_payment_link_items.sql\
334_payment_link_events.sql\
335_payment_link_usage.sql\
336_merchant_webhooks.sql\
337_payment_disputes.sql\
338_payment_chargebacks.sql\
339_payment_clearing.sql\
340_payment_settlement.sql\
341_payment_reconciliation.sql\
342_payment_rls.sql\
343_payment_indexes.sql\
344_payment_functions.sql\
345_merchant_rls.sql\
346_merchant_indexes.sql\
347_merchant_functions.sql\
```\
\
---\
\
# 39.3 — PAYMENT METHODS\
\
A customer may have multiple payment methods:\
\
```text id=\"j1k2l3\"\
Card\
Bank Account\
Wallet\
Bank Transfer\
Tokenized Card\
QR\
Other Provider Method\
```\
\
Payment method records should contain references and metadata rather than sensitive credentials.\
\
```sql id=\"m4n5o6\"\
create table public.payment_methods (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  merchant_id uuid,\
\
  method_type text not null\
    check (method_type in (\
      'CARD',\
      'BANK_ACCOUNT',\
      'WALLET',\
      'BANK_TRANSFER',\
      'TOKEN',\
      'QR'\
    )),\
\
  provider text,\
\
  provider_reference text,\
\
  display_label text,\
\
  last_four text,\
\
  brand text,\
\
  currency text,\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'ACTIVE',\
      'INACTIVE',\
      'EXPIRED',\
      'REVOKED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.4 — PAYMENT CUSTOMER\
\
Keep the payer identity separate from the payment itself.\
\
```sql id=\"p7q8r9\"\
create table public.payment_customers (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  merchant_id uuid,\
\
  external_customer_reference text,\
\
  email text,\
\
  phone text,\
\
  name text,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
This allows a merchant-facing customer profile without turning it into the authoritative banking customer identity.\
\
---\
\
# 39.5 — ORDERS\
\
An order represents what the customer is purchasing.\
\
```text id=\"s1t2u3\"\
ORDER\
  ↓\
CHECKOUT\
  ↓\
PAYMENT\
```\
\
Create:\
\
```sql id=\"v4w5x6\"\
create table public.payment_orders (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  customer_id uuid,\
\
  external_order_reference text,\
\
  currency text not null,\
\
  subtotal numeric(38,18) not null default 0,\
\
  tax_amount numeric(38,18) not null default 0,\
\
  shipping_amount numeric(38,18) not null default 0,\
\
  discount_amount numeric(38,18) not null default 0,\
\
  total_amount numeric(38,18) not null,\
\
  status text not null\
    check (status in (\
      'CREATED',\
      'PENDING_PAYMENT',\
      'PAID',\
      'PARTIALLY_REFUNDED',\
      'REFUNDED',\
      'CANCELLED',\
      'EXPIRED'\
    )),\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now(),\
\
  expires_at timestamptz\
);\
```\
\
---\
\
# 39.6 — CHECKOUT SESSIONS\
\
A checkout session is temporary.\
\
```sql id=\"y7z8a9\"\
create table public.checkout_sessions (\
  id uuid primary key default gen_random_uuid(),\
\
  order_id uuid not null,\
\
  merchant_id uuid not null,\
\
  customer_id uuid,\
\
  session_reference text not null unique,\
\
  status text not null\
    check (status in (\
      'CREATED',\
      'OPEN',\
      'AUTHENTICATION_REQUIRED',\
      'PAYMENT_PROCESSING',\
      'COMPLETED',\
      'FAILED',\
      'EXPIRED',\
      'CANCELLED'\
    )),\
\
  success_url text,\
\
  cancel_url text,\
\
  expires_at timestamptz not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Do not treat a browser redirect as proof that payment succeeded.\
\
The authoritative result is the server-side payment state.\
\
---\
\
# 39.7 — CHECKOUT ITEMS\
\
```sql id=\"b1c2d3\"\
create table public.checkout_items (\
  id uuid primary key default gen_random_uuid(),\
\
  order_id uuid not null,\
\
  product_reference text,\
\
  description text not null,\
\
  quantity numeric(38,18) not null,\
\
  unit_amount numeric(38,18) not null,\
\
  tax_amount numeric(38,18) not null default 0,\
\
  discount_amount numeric(38,18) not null default 0,\
\
  total_amount numeric(38,18) not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.8 — PAYMENT INTENTS\
\
The payment intent represents the customer's intention to pay.\
\
```sql id=\"e4f5g6\"\
create table public.payment_intents (\
  id uuid primary key default gen_random_uuid(),\
\
  order_id uuid,\
\
  merchant_id uuid not null,\
\
  customer_id uuid,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  payment_method_id uuid,\
\
  status text not null\
    check (status in (\
      'CREATED',\
      'REQUIRES_PAYMENT_METHOD',\
      'REQUIRES_AUTHENTICATION',\
      'REQUIRES_ACTION',\
      'PROCESSING',\
      'AUTHORIZED',\
      'CAPTURED',\
      'FAILED',\
      'CANCELLED',\
      'REFUNDED',\
      'PARTIALLY_REFUNDED'\
    )),\
\
  capture_method text not null default 'AUTOMATIC'\
    check (capture_method in (\
      'AUTOMATIC',\
      'MANUAL'\
    )),\
\
  idempotency_key text,\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.9 — PAYMENT STATE MACHINE\
\
```text id=\"h7i8j9\"\
CREATED\
   ↓\
REQUIRES_PAYMENT_METHOD\
   ↓\
REQUIRES_AUTHENTICATION\
   ↓\
REQUIRES_ACTION\
   ↓\
PROCESSING\
   ↓\
AUTHORIZED\
   ↓\
CAPTURED\
   ↓\
COMPLETED\
```\
\
Failure paths:\
\
```text id=\"j1k2l3\"\
CREATED\
  ├── CANCELLED\
  └── FAILED\
\
PROCESSING\
  └── FAILED\
\
AUTHORIZED\
  └── CANCELLED / EXPIRED\
```\
\
Refund is a subsequent financial process, not a mutation of the original capture.\
\
---\
\
# 39.10 — PAYMENT ATTEMPTS\
\
A single payment intent may have multiple attempts.\
\
```sql id=\"m4n5o6\"\
create table public.payment_attempts (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_intent_id uuid not null,\
\
  attempt_number integer not null,\
\
  payment_method_id uuid,\
\
  provider text,\
\
  provider_reference text,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'CREATED',\
      'PROCESSING',\
      'SUCCEEDED',\
      'FAILED',\
      'CANCELLED'\
    )),\
\
  failure_code text,\
\
  failure_message text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
This prevents retry history from being lost.\
\
---\
\
# 39.11 — PAYMENT AUTHENTICATION\
\
Payment authentication should be its own layer:\
\
```text id=\"p7q8r9\"\
Payment Intent\
     ↓\
Risk\
     ↓\
Authentication Required?\
     ↓\
3DS / OTP / Bank Authentication / Other\
     ↓\
Authentication Result\
     ↓\
Payment Authorization\
```\
\
The exact authentication method depends on the payment method and provider.\
\
---\
\
# 39.12 — PAYMENT CAPTURES\
\
```sql id=\"s1t2u3\"\
create table public.payment_captures (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_intent_id uuid not null,\
\
  provider_reference text,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'REQUESTED',\
      'PROCESSING',\
      'CAPTURED',\
      'FAILED',\
      'REVERSED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  captured_at timestamptz\
);\
```\
\
---\
\
# 39.13 — REFUNDS\
\
Refunds must be independent records.\
\
```sql id=\"v4w5x6\"\
create table public.payment_refunds (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_intent_id uuid not null,\
\
  capture_id uuid,\
\
  provider_reference text,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  reason text,\
\
  status text not null\
    check (status in (\
      'REQUESTED',\
      'PROCESSING',\
      'COMPLETED',\
      'FAILED',\
      'REVERSED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  completed_at timestamptz\
);\
```\
\
---\
\
# 39.14 — PARTIAL REFUND CONTROL\
\
Invariant:\
\
```text id=\"y7z8a9\"\
Total completed refunds\
≤\
Total captured amount\
```\
\
Example:\
\
```text id=\"b1c2d3\"\
Capture       ₦100,000\
\
Refund #1      ₦20,000\
Refund #2      ₦30,000\
Refund #3      ₦50,000\
\
Total refunds ₦100,000\
Remaining     ₦0\
```\
\
A fourth refund must fail unless the payment provider explicitly supports an exceptional process.\
\
---\
\
# 39.15 — MERCHANT ARCHITECTURE\
\
The merchant layer is:\
\
```text id=\"e4f5g6\"\
BUSINESS\
   ↓\
MERCHANT PROFILE\
   ↓\
MERCHANT ACCOUNT\
   ↓\
PAYMENT METHODS\
   ↓\
CHECKOUT\
   ↓\
PAYMENTS\
   ↓\
SETTLEMENT\
   ↓\
PAYOUT\
```\
\
A merchant is not simply a customer with a different UI.\
\
Merchant-specific controls, onboarding, settlement, fees, risk and permissions are required.\
\
---\
\
# 39.16 — MERCHANTS\
\
```sql id=\"h7i8j9\"\
create table public.merchants (\
  id uuid primary key default gen_random_uuid(),\
\
  organization_id uuid,\
\
  merchant_reference text not null unique,\
\
  legal_name text not null,\
\
  trading_name text,\
\
  business_type text,\
\
  industry_code text,\
\
  country text,\
\
  default_currency text,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'UNDER_REVIEW',\
      'ACTIVE',\
      'SUSPENDED',\
      'RESTRICTED',\
      'CLOSED'\
    )),\
\
  risk_level text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Merchant onboarding should integrate with the existing KYB architecture.\
\
---\
\
# 39.17 — MERCHANT ACCOUNT\
\
```sql id=\"j1k2l3\"\
create table public.merchant_accounts (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  account_reference text not null unique,\
\
  currency text not null,\
\
  settlement_account_id uuid,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'ACTIVE',\
      'SUSPENDED',\
      'CLOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.18 — MERCHANT PAYMENT METHODS\
\
Merchants can specify accepted methods:\
\
```text id=\"m4n5o6\"\
CARD\
BANK_TRANSFER\
WALLET\
QR\
OTHER_SUPPORTED_METHOD\
```\
\
This should be configuration-driven.\
\
---\
\
# 39.19 — MERCHANT SETTLEMENT ACCOUNTS\
\
```sql id=\"p7q8r9\"\
create table public.merchant_settlement_accounts (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  bank_account_id uuid,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'VERIFIED',\
      'ACTIVE',\
      'SUSPENDED',\
      'CLOSED'\
    )),\
\
  verified_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Settlement destination changes should require authentication and appropriate verification.\
\
---\
\
# 39.20 — MERCHANT FEES\
\
Merchant pricing must be versioned.\
\
```sql id=\"s1t2u3\"\
create table public.merchant_fees (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  fee_type text not null\
    check (fee_type in (\
      'PERCENTAGE',\
      'FIXED',\
      'HYBRID',\
      'MINIMUM',\
      'MAXIMUM'\
    )),\
\
  currency text,\
\
  status text not null default 'ACTIVE',\
\
  created_at timestamptz not null default now()\
);\
```\
\
Then:\
\
```sql id=\"v4w5x6\"\
create table public.merchant_fee_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_fee_id uuid not null,\
\
  percentage_rate numeric(18,8),\
\
  fixed_amount numeric(38,18),\
\
  minimum_amount numeric(38,18),\
\
  maximum_amount numeric(38,18),\
\
  effective_from timestamptz not null,\
\
  effective_to timestamptz,\
\
  version integer not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Never overwrite historical merchant pricing.\
\
---\
\
# 39.21 — MERCHANT FEE CALCULATION\
\
Example:\
\
```text id=\"y7z8a9\"\
Payment = ₦100,000\
Fee = 1.5%\
\
Merchant fee = ₦1,500\
Net = ₦98,500\
```\
\
If tax applies:\
\
```text id=\"b1c2d3\"\
Gross\
-\
Merchant Fee\
-\
Tax\
=\
Merchant Net Settlement\
```\
\
The fee calculation must reference the exact fee version used.\
\
---\
\
# 39.22 — MERCHANT PAYOUTS\
\
Settlement and payout are separate.\
\
```text id=\"e4f5g6\"\
Customer Payment\
      ↓\
Clearing\
      ↓\
Settlement\
      ↓\
Merchant Balance\
      ↓\
Payout\
      ↓\
Merchant Bank Account\
```\
\
Create:\
\
```sql id=\"h7i8j9\"\
create table public.merchant_payouts (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  settlement_account_id uuid,\
\
  payout_reference text not null unique,\
\
  currency text not null,\
\
  gross_amount numeric(38,18) not null,\
\
  fees numeric(38,18) not null default 0,\
\
  adjustments numeric(38,18) not null default 0,\
\
  net_amount numeric(38,18) not null,\
\
  status text not null\
    check (status in (\
      'SCHEDULED',\
      'PENDING',\
      'PROCESSING',\
      'SENT',\
      'COMPLETED',\
      'FAILED',\
      'RETURNED',\
      'CANCELLED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  completed_at timestamptz\
);\
```\
\
---\
\
# 39.23 — PAYOUT ITEMS\
\
A payout can contain many payments.\
\
```sql id=\"j1k2l3\"\
create table public.merchant_payout_items (\
  id uuid primary key default gen_random_uuid(),\
\
  payout_id uuid not null,\
\
  payment_id uuid,\
\
  settlement_id uuid,\
\
  gross_amount numeric(38,18) not null,\
\
  fee_amount numeric(38,18) not null default 0,\
\
  adjustment_amount numeric(38,18) not null default 0,\
\
  net_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Invariant:\
\
```text id=\"m4n5o6\"\
SUM(payout_items.net_amount)\
=\
payout.net_amount\
```\
\
---\
\
# 39.24 — PAYMENT LINKS\
\
A payment link provides a controlled way for a customer to initiate payment.\
\
Architecture:\
\
```text id=\"p7q8r9\"\
Merchant\
   ↓\
Payment Link\
   ↓\
Customer Opens Link\
   ↓\
Checkout Session\
   ↓\
Payment\
   ↓\
Receipt\
```\
\
---\
\
# 39.25 — PAYMENT LINKS TABLE\
\
```sql id=\"s1t2u3\"\
create table public.payment_links (\
  id uuid primary key default gen_random_uuid(),\
\
  merchant_id uuid not null,\
\
  link_reference text not null unique,\
\
  title text not null,\
\
  description text,\
\
  amount numeric(38,18),\
\
  currency text,\
\
  allow_customer_amount boolean not null default false,\
\
  minimum_amount numeric(38,18),\
\
  maximum_amount numeric(38,18),\
\
  usage_limit integer,\
\
  usage_count integer not null default 0,\
\
  status text not null\
    check (status in (\
      'DRAFT',\
      'ACTIVE',\
      'PAUSED',\
      'EXPIRED',\
      'CLOSED'\
    )),\
\
  expires_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.26 — PAYMENT LINK SECURITY\
\
Do not use predictable database IDs as public payment URLs.\
\
Use:\
\
```text id=\"v4w5x6\"\
opaque public reference\
```\
\
and resolve:\
\
```text id=\"y7z8a9\"\
public reference\
      ↓\
active payment link\
      ↓\
checkout session\
```\
\
Do not place sensitive customer information in the public URL.\
\
---\
\
# 39.27 — PAYMENT LINK ITEMS\
\
For invoices/cart-like payment links:\
\
```sql id=\"b1c2d3\"\
create table public.payment_link_items (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_link_id uuid not null,\
\
  description text not null,\
\
  quantity numeric(38,18) not null,\
\
  unit_amount numeric(38,18) not null,\
\
  total_amount numeric(38,18) not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 39.28 — PAYMENT LINK EVENTS\
\
```sql id=\"e4f5g6\"\
create table public.payment_link_events (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_link_id uuid not null,\
\
  event_type text not null,\
\
  actor_type text not null,\
\
  actor_id uuid,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Events:\
\
```text id=\"h7i8j9\"\
LINK_CREATED\
LINK_ACTIVATED\
LINK_PAUSED\
LINK_RESUMED\
LINK_EXPIRED\
LINK_CLOSED\
CHECKOUT_STARTED\
PAYMENT_COMPLETED\
```\
\
---\
\
# 39.29 — PAYMENT LINK USAGE\
\
Track each use separately rather than trusting a counter alone.\
\
```sql id=\"j1k2l3\"\
create table public.payment_link_usage (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_link_id uuid not null,\
\
  checkout_session_id uuid,\
\
  payment_id uuid,\
\
  amount numeric(38,18),\
\
  currency text,\
\
  status text not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
The usage count becomes a projection.\
\
The underlying usage records remain authoritative.\
\
---\
\
# 39.30 — PAYMENT LINK WORKFLOW\
\
```text id=\"m4n5o6\"\
Create Link\
    ↓\
Validate Merchant\
    ↓\
Validate Amount\
    ↓\
Validate Currency\
    ↓\
Apply Limits\
    ↓\
Activate\
    ↓\
Customer Opens\
    ↓\
Create Checkout Session\
    ↓\
Customer Authentication\
    ↓\
Payment Intent\
    ↓\
Authorization\
    ↓\
Capture\
    ↓\
Receipt\
    ↓\
Merchant Settlement\
```\
\
---\
\
# 39.31 — PAYMENT PROVIDER TRANSACTIONS\
\
External provider references must be stored independently.\
\
```sql id=\"p7q8r9\"\
create table public.payment_provider_transactions (\
  id uuid primary key default gen_random_uuid(),\
\
  payment_id uuid,\
\
  provider text not null,\
\
  provider_transaction_reference text not null,\
\
  provider_status text,\
\
  provider_amount numeric(38,18),\
\
  provider_currency text,\
\
  raw_reference_hash text,\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now(),\
\
  unique(provider, provider_transaction_reference)\
);\
```\
\
This unique constraint is important for webhook/idempotency protection.\
\
---\
\
# 39.32 — PROVIDER EVENTS\
\
```sql id=\"s1t2u3\"\
create table public.payment_provider_events (\
  id uuid primary key default gen_random_uuid(),\
\
  provider text not null,\
\
  provider_event_id text not null,\
\
  event_type text not null,\
\
  signature_valid boolean not null default false,\
\
  processing_status text not null\
    check (processing_status in (\
      'RECEIVED',\
      'PROCESSING',\
      'PROCESSED',\
      'FAILED',\
      'IGNORED'\
    )),\
\
  payload jsonb,\
\
  received_at timestamptz not null default now(),\
\
  processed_at timestamptz,\
\
  unique(provider, provider_event_id)\
);\
```\
\
---\
\
# 39.33 — PAYMENT WEBHOOK FLOW\
\
```text id=\"v4w5x6\"\
Provider\
   ↓\
Webhook\
   ↓\
Verify Signature\
   ↓\
Validate Timestamp\
   ↓\
Provider Event ID\
   ↓\
Duplicate Check\
   ↓\
Persist Event\
   ↓\
Queue Processing\
   ↓\
Load Payment\
   ↓\
Validate State Transition\
   ↓\
Apply Financial Effect\
   ↓\
Ledger\
   ↓\
Outbox\
   ↓\
Notification\
```\
\
---\
\
# 39.34 — PAYMENT SERVICE\
\
```ts id=\"y7z8a9\"\
export interface PaymentService {\
  createPayment(\
    request: CreatePaymentRequest\
  ): Promise\u003cPayment\u003e;\
\
  authorizePayment(\
    paymentId: string\
  ): Promise\u003cPaymentAuthorizationResult\u003e;\
\
  capturePayment(\
    paymentId: string,\
    amount?: Money\
  ): Promise\u003cPaymentCaptureResult\u003e;\
\
  cancelPayment(\
    paymentId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
\
  refundPayment(\
    paymentId: string,\
    request: RefundPaymentRequest\
  ): Promise\u003cPaymentRefundResult\u003e;\
}\
```\
\
---\
\
# 39.35 — MERCHANT SERVICE\
\
```ts id=\"b1c2d3\"\
export interface MerchantService {\
  createMerchant(\
    request: CreateMerchantRequest\
  ): Promise\u003cMerchant\u003e;\
\
  updateMerchant(\
    merchantId: string,\
    request: UpdateMerchantRequest\
  ): Promise\u003cMerchant\u003e;\
\
  suspendMerchant(\
    merchantId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
\
  activateMerchant(\
    merchantId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Merchant activation must be connected to KYB, risk and operational controls.\
\
---\
\
# 39.36 — PAYMENT LINK SERVICE\
\
```ts id=\"e4f5g6\"\
export interface PaymentLinkService {\
  create(\
    request: CreatePaymentLinkRequest\
  ): Promise\u003cPaymentLink\u003e;\
\
  activate(\
    paymentLinkId: string\
  ): Promise\u003cvoid\u003e;\
\
  pause(\
    paymentLinkId: string\
  ): Promise\u003cvoid\u003e;\
\
  close(\
    paymentLinkId: string\
  ): Promise\u003cvoid\u003e;\
\
  createCheckoutSession(\
    publicReference: string\
  ): Promise\u003cCheckoutSession\u003e;\
}\
```\
\
---\
\
# 39.37 — MERCHANT ONBOARDING\
\
Merchant onboarding should reuse 
