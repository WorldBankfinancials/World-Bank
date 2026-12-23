# Phase 43:

Phase 43:\
\
```text id=\"j5r9c2\"\
506_open_banking_clients.sql\
507_open_banking_client_versions.sql\
508_open_banking_partners.sql\
509_open_banking_partner_contacts.sql\
510_open_banking_applications.sql\
511_open_banking_credentials.sql\
512_open_banking_certificates.sql\
513_open_banking_consents.sql\
514_open_banking_consent_scopes.sql\
515_open_banking_consent_accounts.sql\
516_open_banking_consent_events.sql\
517_open_banking_authorization_sessions.sql\
518_open_banking_authorization_codes.sql\
519_open_banking_access_tokens.sql\
520_open_banking_refresh_tokens.sql\
521_open_banking_api_keys.sql\
522_open_banking_api_scopes.sql\
523_open_banking_subscriptions.sql\
524_open_banking_webhook_endpoints.sql\
525_open_banking_webhook_deliveries.sql\
526_open_banking_webhook_events.sql\
527_open_banking_payment_intents.sql\
528_open_banking_payment_authorizations.sql\
529_open_banking_data_requests.sql\
530_open_banking_data_exports.sql\
531_open_banking_rate_limits.sql\
532_open_banking_api_usage.sql\
533_open_banking_api_versions.sql\
534_open_banking_sandbox_clients.sql\
535_open_banking_sandbox_data.sql\
536_open_banking_compliance_reviews.sql\
537_open_banking_incidents.sql\
538_open_banking_revocations.sql\
539_open_banking_rls.sql\
540_open_banking_indexes.sql\
541_open_banking_functions.sql\
542_open_banking_jobs.sql\
```\
\
---\
\
# 44.4 — THIRD-PARTY CLIENT\
\
A client represents an external application.\
\
Examples:\
\
```text id=\"x6q0j3\"\
Personal finance application\
Accounting platform\
Corporate treasury platform\
Merchant application\
Approved fintech\
Banking partner\
```\
\
A client is not the same thing as a customer.\
\
```text id=\"9n2r4f\"\
Client\
 ├── Organization\
 ├── Application\
 ├── Credentials\
 ├── Redirect URIs\
 ├── Scopes\
 ├── Certificates\
 ├── Webhooks\
 └── Environment\
```\
\
---\
\
# 44.5 — CLIENT ENVIRONMENTS\
\
Support separate:\
\
```text id=\"2z6f5m\"\
SANDBOX\
STAGING\
PRODUCTION\
```\
\
A sandbox client must never gain access to production customer data.\
\
---\
\
# 44.6 — CLIENT STATUS\
\
```text id=\"6k4v2p\"\
DRAFT\
        ↓\
PENDING_REVIEW\
        ↓\
APPROVED\
        ↓\
ACTIVE\
```\
\
Other states:\
\
```text id=\"n8r0wq\"\
SUSPENDED\
RESTRICTED\
REVOKED\
EXPIRED\
CLOSED\
```\
\
A suspended client must fail API access even if previously issued credentials remain technically valid.\
\
---\
\
# 44.7 — PARTNER\
\
Separate partner organization from individual API client.\
\
```text id=\"q0x9w7\"\
Partner Organization\
      │\
      ├── Application A\
      ├── Application B\
      └── Application C\
```\
\
This allows corporate-level controls.\
\
---\
\
# 44.8 — PARTNER ONBOARDING\
\
```text id=\"h8p3s1\"\
Application\
   ↓\
Business verification\
   ↓\
Technical assessment\
   ↓\
Security assessment\
   ↓\
Compliance review\
   ↓\
Contract\
   ↓\
Sandbox access\
   ↓\
Certification\
   ↓\
Production approval\
```\
\
Do not allow an arbitrary developer to self-activate production banking access.\
\
---\
\
# 44.9 — CLIENT CREDENTIALS\
\
Possible credentials:\
\
```text id=\"4m1z6j\"\
Client ID\
Client Secret\
Private Key\
Public Certificate\
mTLS Certificate\
API Key\
OAuth Authorization Code\
Access Token\
Refresh Token\
```\
\
Secrets must never be stored as plaintext where avoidable.\
\
Store:\
\
```text id=\"0b6j9k\"\
credential hash\
credential type\
created_at\
expires_at\
revoked_at\
last_used_at\
fingerprint\
```\
\
---\
\
# 44.10 — CLIENT SECRET RULE\
\
Never:\
\
```text id=\"m4y9c3\"\
return secret after initial issuance\
log secret\
store plaintext secret\
include secret in analytics\
send secret through email\
show secret in admin lists\
```\
\
Use a one-time display when appropriate.\
\
---\
\
# 44.11 — CERTIFICATE AUTHENTICATION\
\
Higher-trust partners may use:\
\
```text id=\"r6f4q8\"\
Mutual TLS\
+\
Client certificate\
+\
Certificate fingerprint\
```\
\
Certificate lifecycle:\
\
```text id=\"8q7k1s\"\
REQUESTED\
 ↓\
ISSUED\
 ↓\
ACTIVE\
 ↓\
EXPIRING\
 ↓\
EXPIRED\
```\
\
or:\
\
```text id=\"f4p1x6\"\
REVOKED\
```\
\
Certificate rotation must not require unnecessary service downtime.\
\
---\
\
# 44.12 — CONSENT IS CENTRAL\
\
The customer controls access.\
\
```text id=\"3k5v8n\"\
CUSTOMER\
   ↓\
SELECTS THIRD PARTY\
   ↓\
REVIEWS REQUESTED ACCESS\
   ↓\
AUTHENTICATES\
   ↓\
APPROVES\
   ↓\
CONSENT CREATED\
```\
\
The third party does not create customer consent merely by sending an API request.\
\
---\
\
# 44.13 — CONSENT STATES\
\
```text id=\"m5h8d2\"\
REQUESTED\
   ↓\
PENDING_CUSTOMER\
   ↓\
AUTHORIZED\
```\
\
Alternative:\
\
```text id=\"w7q2j4\"\
DENIED\
EXPIRED\
REVOKED\
SUSPENDED\
```\
\
---\
\
# 44.14 — CONSENT DATA\
\
Store:\
\
```text id=\"y4z9n2\"\
Customer\
Third-party client\
Requested scopes\
Approved scopes\
Accounts\
Purpose\
Created time\
Expiry time\
Authorization session\
Authentication method\
SCA result\
Status\
Revoked time\
```\
\
Do not rely on a single boolean:\
\
```text approved = true\
```\
\
That is insufficient.\
\
---\
\
# 44.15 — CONSENT SCOPES\
\
Example scopes:\
\
```text id=\"p5r2d9\"\
accounts.read\
balances.read\
transactions.read\
beneficiaries.read\
payments.create\
payments.read\
transfers.create\
transfers.read\
cards.read\
statements.read\
```\
\
Sensitive operations require stronger controls.\
\
---\
\
# 44.16 — SCOPE MINIMIZATION\
\
If the third party requests:\
\
```text id=\"1y7x4g\"\
accounts.read\
balances.read\
transactions.read\
payments.create\
transfers.create\
```\
\
but only needs balances:\
\
```text id=\"w9m4q1\"\
Grant:\
balances.read\
```\
\
Do not automatically grant every requested permission.\
\
---\
\
# 44.17 — ACCOUNT-LEVEL CONSENT\
\
A consent can be restricted to selected accounts.\
\
```text id=\"g3q5h8\"\
Consent\
 ├── Account A\
 └── Account B\
```\
\
The third party cannot query:\
\
```text id=\"x4k8c0\"\
Account C\
```\
\
unless C is also explicitly authorized.\
\
---\
\
# 44.18 — CONSENT EXPIRATION\
\
Every consent must have a lifecycle.\
\
```text id=\"q9s2m7\"\
created_at\
expires_at\
revoked_at\
```\
\
Requests after expiration:\
\
```text id=\"5g1x0f\"\
CONSENT_EXPIRED\
```\
\
Do not silently refresh expired customer authorization.\
\
---\
\
# 44.19 — CONSENT REVOCATION\
\
Customer:\
\
```text id=\"p7h8j0\"\
Dashboard\
 ↓\
Security\
 ↓\
Connected Apps\
 ↓\
Select App\
 ↓\
Revoke\
```\
\
Backend:\
\
```text id=\"k2n7s5\"\
REVOKE CONSENT\
 ↓\
Invalidate access tokens\
 ↓\
Invalidate refresh tokens\
 ↓\
Disable subscriptions\
 ↓\
Audit\
 ↓\
Notify third party if appropriate\
```\
\
---\
\
# 44.20 — AUTHORIZATION SESSION\
\
A consent authorization session should have a short lifetime.\
\
```text id=\"x3f9m4\"\
Authorization Request\
 ↓\
Session Created\
 ↓\
Customer Authentication\
 ↓\
Consent Review\
 ↓\
SCA\
 ↓\
Authorization Decision\
```\
\
Do not keep an authorization session alive indefinitely.\
\
---\
\
# 44.21 — OAUTH-STYLE FLOW\
\
Conceptually:\
\
```text id=\"0w4j6r\"\
THIRD-PARTY\
    │\
    │ authorization request\
    ▼\
WORLD BANK\
    │\
    ▼\
CUSTOMER LOGIN\
    │\
    ▼\
MFA / SCA\
    │\
    ▼\
CONSENT SCREEN\
    │\
    ▼\
CUSTOMER APPROVES\
    │\
    ▼\
AUTHORIZATION CODE\
    │\
    ▼\
TOKEN EXCHANGE\
    │\
    ▼\
ACCESS TOKEN\
    │\
    ▼\
BANKING API\
```\
\
The actual protocol implementation must follow the selected standards and security profile.\
\
---\
\
# 44.22 — AUTHORIZATION CODE\
\
Authorization codes should be:\
\
```text id=\"h0s3y6\"\
Short-lived\
Single-use\
Bound to client\
Bound to redirect URI\
Bound to authorization session\
```\
\
Store a hash or secure representation rather than a reusable plaintext credential.\
\
---\
\
# 44.23 — ACCESS TOKEN\
\
Access token should carry or resolve:\
\
```text id=\"b8v2j5\"\
client_id\
customer_id\
consent_id\
scopes\
issued_at\
expires_at\
token_id\
```\
\
Never treat:\
\
```text client_id\
```\
\
alone as authorization to customer data.\
\
---\
\
# 44.24 — TOKEN VALIDATION\
\
Every request:\
\
```text id=\"d7f8q3\"\
Token valid?\
 ↓\
Not expired?\
 ↓\
Client active?\
 ↓\
Consent active?\
 ↓\
Customer active?\
 ↓\
Scope sufficient?\
 ↓\
Account permitted?\
 ↓\
Endpoint permitted?\
```\
\
Only then reach the domain service.\
\
---\
\
# 44.25 — REFRESH TOKENS\
\
Refresh tokens should be:\
\
```text id=\"5k0m2v\"\
Rotated\
Revocable\
Bound to client\
Bound to consent\
Shortened where risk requires\
```\
\
Reuse detection should trigger security controls.\
\
Example:\
\
```text id=\"8j5z0p\"\
Refresh token A\
 ↓\
Used\
 ↓\
Rotated → Token B\
\
Token A used again\
 ↓\
REUSE DETECTED\
 ↓\
Revoke token family\
 ↓\
Security event\
```\
\
---\
\
# 44.26 — API GATEWAY\
\
```text id=\"3w8y6k\"\
Internet\
   ↓\
WAF\
   ↓\
API Gateway\
   ↓\
TLS / mTLS\
   ↓\
Token Validation\
   ↓\
Rate Limit\
   ↓\
Request Validation\
   ↓\
Consent\
   ↓\
Scope\
   ↓\
Idempotency\
   ↓\
Domain API\
```\
\
The gateway is not the final authorization authority.\
\
Domain services must still enforce ownership and business authorization.\
\
---\
\
# 44.27 — ACCOUNT INFORMATION API\
\
Example:\
\
```text id=\"x7q2d0\"\
GET /open-banking/v1/accounts\
```\
\
Response should expose only fields authorized by the applicable scope and regulatory/API contract.\
\
Possible fields:\
\
```text id=\"7n8k4x\"\
account_id\
account_type\
currency\
masked_account_identifier\
status\
nickname\
```\
\
Do not expose internal database IDs unnecessarily.\
\
---\
\
# 44.28 — BALANCE API\
\
```text id=\"9v4f1p\"\
GET /open-banking/v1/accounts/{accountId}/balances\
```\
\
Possible balances:\
\
```text id=\"3x6m8z\"\
available\
current\
pending\
```\
\
The external API representation should map from the bank's authoritative internal balance model.\
\
---\
\
# 44.29 — TRANSACTION API\
\
```text id=\"q6y4k1\"\
GET /open-banking/v1/accounts/{accountId}/transactions\
```\
\
Pagination must be mandatory for large histories.\
\
Support:\
\
```text id=\"7p2x5j\"\
cursor\
limit\
from_date\
to_date\
status\
```\
\
Never expose unrestricted transaction queries.\
\
---\
\
# 44.30 — TRANSACTION DATA MINIMIZATION\
\
External consumers should not receive:\
\
```text id=\"g8z2c5\"\
Internal fraud scores\
AML flags\
Risk scores\
Staff notes\
Internal investigation IDs\
Provider credentials\
Internal ledger IDs\
Security metadata\
```\
\
---\
\
# 44.31 — PAYMENT INITIATION\
\
Payment initiation is fundamentally different from account-information access.\
\
```text id=\"8y1q6w\"\
THIRD PARTY\
   ↓\
CREATE PAYMENT\
   ↓\
PAYMENT INTENT\
   ↓\
CUSTOMER AUTHORIZATION\
   ↓\
SCA\
   ↓\
BANK PAYMENT ENGINE\
   ↓\
RISK\
   ↓\
AML\
   ↓\
LIMITS\
   ↓\
LEDGER / TRANSFER\
```\
\
The API request itself does not necessarily constitute customer authorization.\
\
---\
\
# 44.32 — PAYMENT INTENT\
\
```sql id=\"w5h9j2\"\
create table public.open_banking_payment_intents (\
  id uuid primary key default gen_random_uuid(),\
\
  client_id uuid not null,\
\
  customer_id uuid not null,\
\
  consent_id uuid not null,\
\
  source_account_id uuid not null,\
\
  beneficiary_id uuid,\
\
  amount numeric(38,18) not null,\
\
  currency text not null,\
\
  reference text,\
\
  status text not null\
    check (status in (\
      'CREATED',\
      'PENDING_AUTHORIZATION',\
      'AUTHORIZED',\
      'PROCESSING',\
      'COMPLETED',\
      'FAILED',\
      'CANCELLED',\
      'EXPIRED'\
    )),\
\
  expires_at timestamptz not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 44.33 — PAYMENT INTENT STATE\
\
```text id=\"v8r1q3\"\
CREATED\
   ↓\
PENDING_AUTHORIZATION\
   ↓\
AUTHORIZED\
   ↓\
PROCESSING\
   ↓\
COMPLETED\
```\
\
Alternatives:\
\
```text id=\"c1n6p9\"\
FAILED\
CANCELLED\
EXPIRED\
```\
\
---\
\
# 44.34 — PAYMENT AUTHORIZATION\
\
The customer may need to confirm:\
\
```text id=\"8m2x5g\"\
Amount\
Currency\
Beneficiary\
Destination\
Reference\
Third-party application\
```\
\
before payment execution.\
\
---\
\
# 44.35 — PAYMENT CHANGES\
\
If a third party creates:\
\
```text id=\"6p9z2h\"\
₦100,000\
```\
\
and later changes it to:\
\
```text id=\"m1k4v7\"\
₦500,000\
```\
\
the previous authorization cannot simply be reused.\
\
The changed payment requires reauthorization.\
\
---\
\
# 44.36 — PAYMENT IDEMPOTENCY\
\
External clients must send an idempotency key for mutation endpoints.\
\
Conceptually:\
\
```text id=\"9c3w5r\"\
client_id\
+\
idempotency_key\
+\
endpoint\
```\
\
must uniquely identify the intended request.\
\
Retry:\
\
```text id=\"j8x0q4\"\
same key + same request\
→ return original result\
```\
\
Same key with different payload:\
\
```text id=\"r4p6w1\"\
IDEMPOTENCY_KEY_REUSED\
```\
\
---\
\
# 44.37 — WEBHOOK SUBSCRIPTIONS\
\
Third parties may subscribe to events.\
\
Examples:\
\
```text id=\"q3x8m9\"\
payment.created\
payment.authorized\
payment.processing\
payment.completed\
payment.failed\
\
transfer.created\
transfer.processing\
transfer.completed\
transfer.failed\
\
consent.revoked\
account.updated\
```\
\
Subscriptions are scoped.\
\
---\
\
# 44.38 — WEBHOOK ENDPOINT\
\
Store:\
\
```text id=\"7f3j8v\"\
client_id\
endpoint\
environment\
status\
subscribed_events\
secret_reference\
created_at\
last_success_at\
last_failure_at\
```\
\
Never display webhook secrets after issuance.\
\
---\
\
# 44.39 — WEBHOOK DELIVERY\
\
```text id=\"v6k0z1\"\
Event\
 ↓\
Outbox\
 ↓\
Webhook dispatcher\
 ↓\
Sign payload\
 ↓\
POST\
 ↓\
Response\
```\
\
Retry:\
\
```text id=\"g2n7p5\"\
Attempt 1\
 ↓\
Attempt 2\
 ↓\
Attempt 3\
 ↓\
Backoff\
 ↓\
Dead Letter\
```\
\
---\
\
# 44.40 — WEBHOOK SIGNATURE\
\
Conceptually:\
\
```text id=\"1c8q5m\"\
timestamp\
+\
payload\
+\
secret\
→\
HMAC signature\
```\
\
Third parties should verify:\
\
```text id=\"r5x9n0\"\
signature\
timestamp\
event ID\
```\
\
to prevent replay and tampering.\
\
---\
\
# 44.41 — REPLAY PROTECTION\
\
Each webhook has:\
\
```text id=\"h7k3w2\"\
event_id\
created_at\
delivery_id\
```\
\
The receiving system should reject already-processed event IDs.\
\
---\
\
# 44.42 — API RATE LIMITS\
\
Different limits:\
\
```text id=\"6w9j4c\"\
Authentication\
Consent creation\
Account reads\
Transaction reads\
Payment creation\
Webhook retries\
Developer APIs\
Sandbox APIs\
```\
\
Example conceptual policy:\
\
```text id=\"1q5r7m\"\
Read APIs → higher allowance\
Financial mutation APIs → stricter allowance\
Authentication → very strict\
Consent operations → very strict\
```\
\
Actual limits should be configuration-driven.\
\
---\
\
# 44.43 — RATE LIMIT RESPONSE\
\
Return machine-readable information:\
\
```text id=\"5v8x3p\"\
RATE_LIMIT_EXCEEDED\
```\
\
with appropriate retry metadata.\
\
Do not leak internal rate-limit infrastructure details.\
\
---\
\
# 44.44 — API VERSIONING\
\
Use explicit versions:\
\
```text id=\"0m6q8j\"\
/open-banking/v1/\
/open-banking/v2/\
```\
\
Never silently change the meaning of an existing financial API.\
\
---\
\
# 44.45 — API VERSION LIFECYCLE\
\
```text id=\"8q3x7k\"\
DRAFT\
 ↓\
PREVIEW\
 ↓\
ACTIVE\
 ↓\
DEPRECATED\
 ↓\
SUNSET\
```\
\
Clients should receive advance notice of deprecation.\
\
---\
\
# 44.46 — BACKWARD COMPATIBILITY\
\
For financial APIs:\
\
```text id=\"2v7n5x\"\
Existing response field\
```\
\
should not unexpectedly change meaning.\
\
Breaking changes require:\
\
```text id=\"k8p2j4\"\
New API version\
+\
Migration documentation\
+\
Testing period\
+\
Controlled retirement\
```\
\
---\
\
# 44.47 — OPEN BANKING DATA MODEL\
\
External API:\
\
```text id=\"y0m4v7\"\
Customer\
   ↓\
Consent\
   ↓\
Account\
   ↓\
Balance\
   ↓\
Transactions\
```\
\
Internal system:\
\
```text id=\"q4x6s2\"\
Customer\
   ↓\
Authorization\
   ↓\
Domain Service\
   ↓\
Repository\
   ↓\
Ledger / Transaction Store\
```\
\
Never allow:\
\
```text id=\"d8f1j3\"\
Third-party\
 ↓\
Supabase table\
```\
\
The public API must be the security boundary.\
\
---\
\
# 44.48 — CUSTOMER DATA ACCESS\
\
For:\
\
```text\
GET /accounts/A123\
```\
\
the system checks:\
\
```text id=\"m7q2z5\"\
Authenticated API client\
        ↓\
Token customer\
        ↓\
Consent customer\
        ↓\
Account ownership\
        ↓\
Consent account scope\
        ↓\
Required scope\
```\
\
All must pass.\
\
---\
\
# 44.49 — THIRD-PARTY CUSTOMER MISMATCH\
\
If:\
\
```text id=\"3p8x1v\"\
token.customer_id = Customer A\
\
requested account = Customer B\
```\
\
return a safe authorization error.\
\
Do not reveal whether Customer B's account exists.\
\
---\
\
# 44.50 — API ERROR MODEL\
\
Standard structure:\
\
```ts id=\"g8n5v1\"\
export type OpenBankingApiError = {\
  code: string;\
  message: string;\
  requestId: string;\
  retryable: boolean;\
};\
```\
\
Example:\
\
```json\
{\
  \"code\": \"CONSENT_REQUIRED\",\
  \"message\": \"Valid customer authorization is required.\",\
  \"requestId\": \"req_...\",\
  \"retryable\": false\
}\
```\
\
Do not expose stack traces or internal SQL errors.\
\
---\
\
# 44.51 — OPEN BANKING SERVICES\
\
```text id=\"2k6x9z\"\
src/features/open-banking/services/\
├── client-service.ts\
├── partner-service.ts\
├── consent-service.ts\
├── authorization-service.ts\
├── token-service.ts\
├── account-data-service.ts\
├── transaction-data-service.ts\
├── payment-initiation-service.ts\
├── webhook-service.ts\
├── subscription-service.ts\
├── certificate-service.ts\
├── rate-limit-service.ts\
├── api-version-service.ts\
└── revocation-service.ts\
```\
\
---\
\
# 44.52 — CONSENT SERVICE\
\
```ts id=\"6q2v9n\"\
export interface ConsentService {\
  createConsent(\
    request: CreateConsentRequest\
  ): Promise\u003cConsent\u003e;\
\
  authorizeConsent(\
    consentId: string,\
    request: AuthorizeConsentRequest\
  ): Promise\u003cConsent\u003e;\
\
  revokeConsent(\
    consentId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
\
  expireConsent(\
    consentId: string\
  ): Promise\u003cvoid\u003e;\
\
  validateConsent(\
    request: ValidateConsentRequest\
  ): Promise\u003cConsentValidationResult\u003e;\
}\
```\
\
---\
\
# 44.53 — API CLIENT SERVICE\
\
```ts id=\"8v3m1k\"\
export interface ApiClientService {\
  registerClient(\
    request: RegisterClientRequest\
  ): Promise\u003cApiClient\u003e;\
\
  suspendClient(\
    clientId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
\
  activateClient(\
    clientId: string\
  ): Promise\u003cvoid\u003e;\
\
  revokeClient(\
    clientId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 44.54 — PAYMENT INITIATION SERVICE\
\
```ts id=\"9k7x2p\"\
export interface PaymentInitiationService {\
  createPaymentIntent(\
    request: CreatePaymentIntentRequest\
  ): Promise\u003cPaymentIntent\u003e;\
\
  authorizePayment(\
    paymentIntentId: string,\
    request: PaymentAuthorizationRequest\
  ): Promise\u003cPaymentAuthorizationResult\u003e;\
\
  executePayment(\
    paymentIntentId: string\
  ): Promise\u003cPaymentExecutionResult\u003e;\
\
  cancelPayment(\
    paymentIntentId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
The execution method must invoke the existing payment/transfer domain rather than directly modifying balances.\
\
---\
\
# 44.55 — DATA API SERVICE\
\
```ts id=\"3r6m8q\"\
export interface AccountDataService {\
  getAccounts(\
    request: AuthorizedAccountQuery\
  ): Promise\u003cAccountSummary[]\u003e;\
\
  getBalances(\
    request: AuthorizedBalanceQuery\
  ): Promise\u003cAccountBalance[]\u003e;\
\
  getTransactions(\
    request: AuthorizedTransactionQuery\
  ): Promise\u003cTransactionSummary[]\u003e;\
}\
```\
\
Every request carries authorization context.\
\
---\
\
# 44.56 — AUTHORIZATION CONTEXT\
\
Create a single immutable context:\
\
```ts id=\"p4n8y2\"\
export type OpenBankingAuthorizationContext = {\
  clientId: string;\
  partnerId: string;\
  customerId: string;\
  consentId: string;\
  scopes: string[];\
  accountIds: string[];\
  tokenId: string;\
  environment: \"sandbox\" | \"production\";\
};\
```\
\
Domain services should receive the context instead of trusting raw query parameters.\
\
---\
\
# 44.57 — CUSTOMER CONNECTED-APPS PAGE\
\
```text id=\"0x7m4k\"\
src/app/dashboard/security/connected-apps/\
├── page.tsx\
├── [consentId]/\
│   ├── page.tsx\
│   └── revoke/\
└── history/\
```\
\
Customer sees:\
\
```text id=\"n5q8v3\"\
Application name\
Developer/organization\
Connected date\
Permissions\
Accounts shared\
Last used\
Expiry\
Revoke\
```\
\
Do not expose internal security information.\
\
---\
\
# 44.58 — ADMIN OPEN BANKING\
\
```text id=\"c2v7x9\"\
src/app/admin/open-banking/\
├── page.tsx\
├── partners/\
├── clients/\
├── applications/\
├── credentials/\
├── certificates/\
├── consents/\
├── authorization/\
├── tokens/\
├── payments/\
├── subscriptions/\
├── webhooks/\
├── rate-limits/\
├── api-usage/\
├── versions/\
├── sandbox/\
├── compliance/\
├── incidents/\
├── revocations/\
└── audit/\
```\
\
---\
\
# 44.59 — ADMIN PERMISSIONS\
\
Add:\
\
```text id=\"z8f2k6\"\
open_banking.read\
open_banking.manage\
\
api_clients.read\
api_clients.create\
api_clients.update\
api_clients.suspend\
api_clients.revoke\
\
api_credentials.read\
api_credentials.rotate\
api_credentials.revoke\
\
api_consents.read\
api_consents.revoke\
\
api_payments.read\
api_payments.review\
api_payments.cancel\
\
api_webhooks.read\
api_webhooks.manage\
\
api_usage.read\
api_rate_limits.read\
api_rate_limits.manage\
\
api_versions.read\
api_versions.manage\
\
open_banking_compliance.read\
open_banking_compliance.review\
\
open_banking_incidents.read\
open_banking_incidents.manage\
```\
\
---\
\
# 44.60 — API CLIENT SEPARATION OF DUTIES\
\
Production activation:\
\
```text id=\"k5q8w3\"\
Developer\
   ↓\
Application submission\
   ↓\
Security reviewer\
   ↓\
Compliance reviewer\
   ↓\
Production approver\
   ↓\
Activation\
```\
\
A single developer should not be able to bypass the production approval chain.\
\
---\
\
# 44.61 — CUSTOMER SCA\
\
Sensitive operations may require:\
\
```text id=\"7x2m5q\"\
Password\
+\
MFA\
+\
Device verification\
+\
Transaction confirmation\
```\
\
depending on the applicable risk and regulatory requirements.\
\
The exact authentication policy must remain configurable.\
\
---\
\
# 44.62 — TRANSACTION CONFIRMATION\
\
For payment initiation:\
\
```text id=\"j8p4v1\"\
Third party requests payment\
       ↓\
Bank creates intent\
       ↓\
Customer reviews\
       ↓\
Customer authenticates\
       ↓\
Risk evaluation\
       ↓\
Payment execution\
```\
\
The customer should be shown the actual payment details before authorization.\
\
---\
\
# 44.63 — CONSENT VS PAYMENT AUTHORIZATION\
\
Critical distinction:\
\
```text id=\"5m7q9c\"\
Consent:\
\"Application may access my account.\"\
\
Payment authorization:\
\"I approve this particular payment.\"\
```\
\
A general transaction-access consent must not automatically authorize arbitrary future payments unless the applicable product explicitly supports that arrangement and the required authorization controls are satisfied.\
\
---\
\
# 44.64 — THIRD-PARTY ACCESS REVOCATION\
\
Revocation should propagate to:\
\
```text id=\"1z6r4k\"\
Access tokens\
Refresh tokens\
Subscriptions\
Payment permissions\
Data sessions\
Webhook subscriptions\
Cached authorization state\
```\
\
Financial transactions already completed are not reversed merely because consent is revoked.\
\
---\
\
# 44.65 — CACHING\
\
Customer banking data must have strict cache controls.\
\
Do not cache sensitive account information indefinitely.\
\
For highly sensitive data:\
\
```text id=\"3x7k9p\"\
No shared cache\
Short TTL\
Consent-aware invalidation\
Customer isolation\
```\
\
---\
\
# 44.66 — API AUDIT EVENTS\
\
```text id=\"6r8w0x\"\
API_CLIENT_CREATED\
API_CLIENT_APPROVED\
API_CLIENT_ACTIVATED\
API_CLIENT_SUSPENDED\
API_CLIENT_REVOKED\
\
API_CREDENTIAL_CREATED\
API_CREDENTIAL_ROTATED\
API_CREDENTIAL_REVOKED\
\
CONSENT_REQUESTED\
CONSENT_AUTHORIZED\
CONSENT_DENIED\
CONSENT_REVOKED\
CONSENT_EXPIRED\
\
AUTHORIZATION_SESSION_CREATED\
AUTHORIZATION_COMPLETED\
AUTHORIZATION_FAILED\
\
TOKEN_ISSUED\
TOKEN_REFRESHED\
TOKEN_REVOKED\
TOKEN_REUSE_DETECTED\
\
API_ACCOUNT_ACCESSED\
API_BALANCE_ACCESSED\
API_TRANSACTIONS_ACCESSED\
\
PAYMENT_INTENT_CREATED\
PAYMENT_AUTHORIZED\
PAYMENT_EXECUTED\
PAYMENT_FAILED\
\
WEBHOOK_CREATED\
WEBHOOK_DELIVERED\
WEBHOOK_FAILED\
WEBHOOK_DISABLED\
\
API_RATE_LIMIT_EXCEEDED\
API_CLIENT_SUSPENDED_SECURITY\
API_SECURITY_INCIDENT\
```\
\
---\
\
# 44.67 — API USAGE MONITORING\
\
Track:\
\
```text id=\"h3v7q5\"\
client_id\
endpoint\
method\
status_code\
latency\
request_id\
customer_count\
scope\
timestamp\
environment\
```\
\
Do not store raw access tokens.\
\
---\
\
# 44.68 — SECURITY MONITORING\
\
Detect:\
\
```text id=\"q1m8x6\"\
Unusual API volume\
Credential misuse\
Token reuse\
Multiple geographies\
Repeated authorization failures\
Abnormal payment attempts\
Scope abuse\
Large transaction spikes\
Repeated consent creation\
Webhook attacks\
```\
\
These signals feed the existing security/fraud infrastructure.\
\
---\
\
# 44.69 — API CIRCUIT BREAKER\
\
For external dependency failures:\
\
```text id=\"7k2w4z\"\
NORMAL\
 ↓\
FAILURE_THRESHOLD\
 ↓\
OPEN\
 ↓\
HALF_OPEN\
 ↓\
CLOSED\
```\
\
A provider outage should not cause uncontrolled retry storms.\
\
---\
\
# 44.70 — API OUTBOX FLOW\
\
For events:\
\
```text id=\"3g6v8m\"\
Financial Transaction\
       ↓\
DB Transaction\
       ├── Financial state\
       ├── Audit event\
       └── Outbox event\
                  ↓\
             Dispatcher\
                  ↓\
             Webhook\
```\
\
The webhook must never be the source of truth for the financial transaction.\
\
---\
\
# 44.71 — OPEN BANKING WEBHOOK EVENT\
\
Example structure:\
\
```ts id=\"0r5n8q\"\
export type OpenBankingEvent = {\
  id: string;\
  type: string;\
  version: string;\
  occurredAt: string;\
  resourceId: string;\
  clientId: string;\
  customerReference?: string;\
  data: Record\u003cstring, unknown\u003e;\
};\
```\
\
Customer data in events must be minimized.\
\
---\
\
# 44.72 — SANDBOX\
\
Sandbox should provide deterministic test data.\
\
```text id=\"4k8p2m\"\
Sandbox Customer\
Sandbox Accounts\
Sandbox Transactions\
Sandbox Payments\
Sandbox Consent\
Sandbox Webhooks\
Sandbox Errors\
```\
\
Never copy production customer data into sandbox.\
\
---\
\
# 44.73 — SANDBOX FAILURE SIMULATION\
\
Developers should be able to simulate controlled scenarios:\
\
```text id=\"p6z3x8\"\
PAYMENT_SUCCESS\
PAYMENT_FAILED\
INSUFFICIENT_FUNDS\
AUTHORIZATION_REQUIRED\
TRANSFER_PENDING\
TRANSFER_FAILED\
WEBHOOK_DELAYED\
WEBHOOK_DUPLICATE\
PROVIDER_TIMEOUT\
```\
\
This improves integration testing without manipulating production data.\
\
---\
\
# 44.74 — API CONTRACT TESTING\
\
Every public API version gets:\
\
```text id=\"v9j2q4\"\
Schema validation\
Authentication tests\
Authorization tests\
Consent tests\
Scope tests\
Idempotency tests\
Rate-limit tests\
Pagination tests\
Error contract tests\
Webhook signature tests\
Replay tests\
Backward-compatibility tests\
```\
\
---\
\
# 44.75 — RLS TESTING\
\
Test:\
\
```text id=\"0q6n8k\"\
Customer A\
 ↓\
Consent for Account A\
```\
\
must not access:\
\
```text id=\"h5r9x3\"\
Customer B\
Account B\
```\
\
even if Customer A knows B's internal identifier.\
\
Also test:\
\
```text id=\"n8q2m7\"\
Consent A\
 ↓\
Account A\
```\
\
cannot access:\
\
```text id=\"w4k7z1\"\
Account B\
```\
\
under the same customer when B was not included in the consent.\
\
---\
\
# 44.76 — CRITICAL PAYMENT TEST\
\
Scenario:\
\
```text id=\"5q9x3n\"\
Third party\
 ↓\
Payment request\
 ↓\
Customer authorizes\
 ↓\
Bank executes\
 ↓\
Network timeout\
 ↓\
Third party retries\
```\
\
Expected:\
\
```text id=\"j2v7k5\"\
One payment intent\
One financial transaction\
One ledger effect\
One provider instruction\
```\
\
---\
\
# 44.77 — TOKEN REVOCATION TEST\
\
```text id=\"7g4m8x\"\
Customer revokes consent\
 ↓\
Existing access token used\
```\
\
Expected:\
\
```text id=\"c6q1w9\"\
ACCESS_DENIED\
```\
\
The old token must not continue providing data.\
\
---\
\
# 44.78 — SCOPE ESCALATION TEST\
\
Client has:\
\
```text id=\"4r8x2j\"\
balances.read\
```\
\
Client requests:\
\
```text id=\"m7q0p3\"\
transactions\
```\
\
Expected:\
\
```text id=\"x9k5v2\"\
INSUFFICIENT_SCOPE\
```\
\
The API must not infer broader permissions.\
\
---\
\
# 44.79 — CONSENT EXPIRY TEST\
\
```text id=\"8z4q6n\"\
Consent expires\
 ↓\
API request\
```\
\
Expected:\
\
```text id=\"1w7m9k\"\
CONSENT_EXPIRED\
```\
\
No customer data returned.\
\
---\
\
# 44.80 — CLIENT SUSPENSION TEST\
\
```text id=\"5p8r3x\"\
Active client\
 ↓\
Security suspension\
 ↓\
Existing token\
 ↓\
API request\
```\
\
Expected:\
\
```text id=\"y2k6v4\"\
ACCESS_DENIED\
```\
\
Client status must be checked during token validation or through an equivalent securely invalidated authorization mechanism.\
\
---\
\
# 44.81 — WEBHOOK DELIVERY TEST\
\
```text id=\"3v9x5k\"\
Event\
 ↓\
Webhook attempt\
 ↓\
Timeout\
 ↓\
Retry\
 ↓\
Success\
```\
\
Expected:\
\
```text id=\"8m1q7w\"\
No duplicate financial effect\
```\
\
Webhook delivery is not financial execution.\
\
---\
\
# 44.82 — API SECURITY RULES\
\
```text id=\"j8q3v0\"\
1. Never expose Supabase directly to third parties.\
\
2. Never expose the service-role key.\
\
3. Never trust client_id as customer authorization.\
\
4. Never trust an account ID without ownership checks.\
\
5. Never treat consent as unlimited authorization.\
\
6. Never reuse expired consent.\
\
7. Never reuse authorization codes.\
\
8. Rotate refresh tokens.\
\
9. Detect refresh-token reuse.\
\
10. Validate webhook signatures.\
\
11. Prevent webhook replay.\
\
12. Require idempotency for financial mutations.\
\
13. Rate-limit authentication and financial operations.\
\
14. Minimize customer data.\
\
15. Never expose internal fraud or AML information.\
\
16. Log request IDs rather than secrets.\
\
17. Encrypt sensitive credentials.\
\
18. Separate sandbox and production.\
\
19. Version financial APIs.\
\
20. Audit every material access and authorization event.\
```\
\
---\
\
# 44.83 — OPEN BANKING API ROUTES\
\
Customer authorization:\
\
```text id=\"3h7k5m\"\
/api/open-banking/authorize\
/api/open-banking/authorize/consent\
/api/open-banking/authorize/approve\
/api/open-banking/authorize/deny\
```\
\
External APIs:\
\
```text id=\"7q2v9x\"\
/open-banking/v1/accounts\
/open-banking/v1/accounts/:accountId\
/open-banking/v1/accounts/:accountId/balances\
/open-banking/v1/accounts/:accountId/transactions\
\
/open-banking/v1/payments\
/open-banking/v1/payments/:paymentId\
/open-banking/v1/payments/:paymentId/status\
\
/open-banking/v1/consents\
/open-banking/v1/consents/:consentId\
```\
\
Webhooks:\
\
```text id=\"8m5p2j\"\
/api/open-banking/webhooks/:clientId\
```\
\
---\
\
# 44.84 — INTERNAL API FLOW\
\
```text id=\"x1v7q8\"\
Route Handler\
   ↓\
Request Schema\
   ↓\
API Authentication\
   ↓\
Authorization Context\
   ↓\
Consent Validation\
   ↓\
Scope Validation\
   ↓\
Rate Limit\
   ↓\
Idempotency\
   ↓\
Application Service\
   ↓\
Domain Service\
   ↓\
Repository / Integration\
   ↓\
Audit + Outbox\
```\
\
---\
\
# 44.85 — OPEN BANKING DATABASE RELATIONSHIP\
\
```text id=\"q6m4z8\"\
Partner\
   │\
   └── Clients\
         │\
         ├── Credentials\
         ├── Certificates\
         ├── API Scopes\
         └── Subscriptions\
\
Customer\
   │\
   └── Consents\
         │\
         ├── Client\
         ├── Scopes\
         ├── Accounts\
         ├── Authorization Sessions\
         └── Events\
\
Consent\
   │\
   └── Payment Intents\
```\
\
---\
\
# 44.86 — OPEN BANKING RECONCILIATION\
\
Payment initiation must reconcile:\
\
```text id=\"k4y7n2\"\
Third-party request\
      ↓\
Payment intent\
      ↓\
Bank payment\
      ↓\
Transfer\
      ↓\
Provider\
      ↓\
Settlement\
      ↓\
Ledger\
```\
\
Any mismatch creates an exception.\
\
---\
\
# 44.87 — OPEN BANKING INCIDENTS\
\
Incident categories:\
\
```text id=\"0n8w4q\"\
CLIENT_COMPROMISE\
CREDENTIAL_COMPROMISE\
TOKEN_ABUSE\
CONSENT_ABUSE\
API_OUTAGE\
WEBHOOK_FAILURE\
PAYMENT_DUPLICATION\
DATA_EXPOSURE\
RATE_LIMIT_ABUSE\
CERTIFICATE_COMPROMISE\
PROVIDER_OUTAGE\
```\
\
Incident lifecycle reuses:\
\
```text id=\"h5j3x7\"\
DETECTED\
ACKNOWLEDGED\
INVESTIGATING\
MITIGATING\
MONITORING\
RESOLVED\
CLOSED\
```\
\
---\
\
# 44.88 — EMERGENCY CLIENT SUSPENSION\
\
Security operations must support:\
\
```text id=\"7v9m2k\"\
Suspend client\
 ↓\
Invalidate credentials\
 ↓\
Invalidate tokens\
 ↓\
Disable webhooks\
 ↓\
Stop payment initiation\
 ↓\
Preserve audit evidence\
 ↓\
Open incident\
```\
\
This should be possible without deleting historical data.\
\
---\
\
# 44.89 — DEVELOPER PORTAL\
\
Architecture:\
\
```text id=\"x8q5m4\"\
src/app/developer/\
├── page.tsx\
├── applications/\
├── credentials/\
├── sandbox/\
├── documentation/\
├── api-reference/\
├── webhooks/\
├── logs/\
├── usage/\
├── certificates/\
├── team/\
└── settings/\
```\
\
Developer portal users must be separated from bank staff permissions.\
\
---\
\
# 44.90 — API DOCUMENTATION\
\
Each API version should define:\
\
```text id=\"1x6q9p\"\
Endpoint\
Method\
Authentication\
Required scopes\
Request schema\
Response schema\
Errors\
Idempotency\
Pagination\
Rate limits\
Webhook events\
Examples\
Version\
Deprecation status\
```\
\
---\
\
# 44.91 — OPEN BANKING MASTER EVENT FLOW\
\
```text id=\"r8x2m5\"\
THIRD-PARTY REQUEST\
        ↓\
API GATEWAY\
        ↓\
CLIENT AUTHENTICATION\
        ↓\
TOKEN VALIDATION\
        ↓\
CONSENT VALIDATION\
        ↓\
SCOPE VALIDATION\
        ↓\
ACCOUNT AUTHORIZATION\
        ↓\
RISK / SECURITY\
        ↓\
DOMAIN SERVICE\
        ↓\
BANKING OPERATION\
        ↓\
AUDIT\
        ↓\
OUTBOX\
        ↓\
WEBHOOK\
```\
\
For payment initiation:\
\
```text id=\"6q4v8j\"\
THIRD-PARTY PAYMENT REQUEST\
        ↓\
PAYMENT INTENT\
        ↓\
CUSTOMER AUTHORIZATION\
        ↓\
SCA\
        ↓\
RISK\
        ↓\
AML\
        ↓\
LIMITS\
        ↓\
PAYMENT ENGINE\
        ↓\
TRANSFER / LEDGER\
        ↓\
SETTLEMENT\
        ↓\
RECONCILIATION\
        ↓\
WEBHOOK\
```\
\
---\
\
# 44.92 — FINAL OPEN BANKING INVARIANTS\
\
```text id=\"5n7x0q\"\
1. No third party accesses Supabase directly.\
\
2. Every customer data request requires valid authorization.\
\
3. Consent is explicit and scoped.\
\
4. Consent can be account-specific.\
\
5. Consent can expire.\
\
6. Consent can be revoked.\
\
7. Revocation invalidates future access.\
\
8. API scope cannot exceed granted consent.\
\
9. Payment authorization is separate from data consent.\
\
10. Financial mutations require idempotency.\
\
11. Existing banking risk controls remain mandatory.\
\
12. Ledger remains the financial source of truth.\
\
13. API clients cannot modify ledger balances directly.\
\
14. Webhooks are asynchronous notifications, not financial truth.\
\
15. Webhooks are signed and replay-protected.\
\
16. Production clients require controlled onboarding.\
\
17. Sandbox and production are isolated.\
\
18. API versions are explicit.\
\
19. Historical authorization records remain auditable.\
\
20. Internal AML/fraud/security information is never exposed to third parties.\
```\
\
# 
