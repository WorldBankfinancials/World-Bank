# Phase 47 migration `684`:

Phase 47 migration `684`:\
\
```text id=\"3m5xq9\"\
685_communication_events.sql\
686_communication_messages.sql\
687_communication_recipients.sql\
688_communication_policies.sql\
689_communication_policy_versions.sql\
690_communication_channels.sql\
691_communication_routing_rules.sql\
692_communication_preferences.sql\
693_communication_preference_versions.sql\
694_communication_templates.sql\
695_communication_template_versions.sql\
696_communication_template_variables.sql\
697_communication_localizations.sql\
698_communication_deliveries.sql\
699_communication_delivery_attempts.sql\
700_communication_provider_events.sql\
701_communication_retries.sql\
702_communication_dead_letters.sql\
703_communication_suppressions.sql\
704_communication_quiet_hours.sql\
705_communication_digests.sql\
706_communication_digest_items.sql\
707_communication_batches.sql\
708_communication_broadcasts.sql\
709_communication_broadcast_recipients.sql\
710_communication_receipts.sql\
711_communication_security_filters.sql\
712_communication_preferences_rls.sql\
713_communication_rls.sql\
714_communication_indexes.sql\
715_communication_functions.sql\
716_communication_jobs.sql\
```\
\
---\
\
# 48.5 — COMMUNICATION EVENT\
\
A communication event is created because something happened in the bank.\
\
Example:\
\
```text id=\"m7c1qz\"\
TRANSFER_COMPLETED\
```\
\
or:\
\
```text id=\"v8d2ph\"\
CARD_FROZEN\
```\
\
or:\
\
```text id=\"k6y5a1\"\
KYC_DOCUMENT_REQUIRED\
```\
\
Conceptual structure:\
\
```ts id=\"e8t2qn\"\
export type CommunicationEvent = {\
  id: string;\
  eventType: string;\
  aggregateType: string;\
  aggregateId: string;\
  customerId?: string;\
  organizationId?: string;\
  occurredAt: string;\
  priority: \"LOW\" | \"NORMAL\" | \"HIGH\" | \"CRITICAL\";\
  metadata: Record\u003cstring, unknown\u003e;\
};\
```\
\
---\
\
# 48.6 — COMMUNICATION MESSAGE\
\
The event is not itself the message.\
\
```text id=\"5qz4n8\"\
EVENT\
 ↓\
POLICY\
 ↓\
MESSAGE\
```\
\
For example:\
\
```text id=\"t0m9s2\"\
TRANSFER_COMPLETED\
```\
\
can produce:\
\
```text id=\"r2c8x4\"\
Email\
Push\
In-app\
```\
\
depending on policy and preference.\
\
---\
\
# 48.7 — MESSAGE STATES\
\
```text id=\"g6w3p1\"\
CREATED\
 ↓\
QUEUED\
 ↓\
BUILDING\
 ↓\
READY\
 ↓\
DISPATCHING\
 ↓\
DELIVERED\
```\
\
Alternative:\
\
```text id=\"q9s5k7\"\
FAILED\
RETRYING\
DEAD_LETTER\
CANCELLED\
SUPPRESSED\
EXPIRED\
```\
\
---\
\
# 48.8 — CHANNELS\
\
Supported channels:\
\
```text id=\"f3k8y2\"\
EMAIL\
SMS\
PUSH\
IN_APP\
SECURE_MESSAGE\
WEBHOOK\
VOICE\
```\
\
Some channels are customer-facing.\
\
Others are system/partner-facing.\
\
---\
\
# 48.9 — CHANNEL SELECTION\
\
Channel selection must consider:\
\
```text id=\"1b4m8x\"\
event type\
customer preference\
required security level\
verified contact information\
channel availability\
language\
quiet hours\
regulatory requirement\
provider health\
message priority\
```\
\
---\
\
# 48.10 — REQUIRED COMMUNICATIONS\
\
Some messages should not be silently disabled by ordinary marketing preferences.\
\
Examples may include:\
\
```text id=\"z7n2qw\"\
security alerts\
fraud alerts\
critical account notifications\
transaction confirmations\
required legal notices\
regulatory communications\
service interruptions\
```\
\
Marketing communication is handled separately.\
\
---\
\
# 48.11 — COMMUNICATION CATEGORIES\
\
```text id=\"4h2w8c\"\
SECURITY\
FINANCIAL\
ACCOUNT\
CARD\
TRANSFER\
PAYMENT\
LOAN\
INVESTMENT\
INSURANCE\
KYC\
COMPLIANCE\
DOCUMENT\
STATEMENT\
CUSTOMER_SERVICE\
BUSINESS_BANKING\
OPEN_BANKING\
MARKETING\
SYSTEM\
```\
\
---\
\
# 48.12 — PRIORITIES\
\
```text id=\"d6x9v3\"\
LOW\
NORMAL\
HIGH\
URGENT\
CRITICAL\
```\
\
Example:\
\
```text id=\"v0r6mz\"\
Password/security alert → HIGH\
Transfer confirmation → NORMAL/HIGH\
Marketing newsletter → LOW\
Fraud alert → CRITICAL\
```\
\
---\
\
# 48.13 — COMMUNICATION POLICY\
\
A policy answers:\
\
\u003e Should this event generate a communication, through which channels, and under what conditions?\
\
```ts id=\"a3q9nc\"\
export interface CommunicationPolicy {\
  eventType: string;\
  category: string;\
  enabled: boolean;\
  required: boolean;\
  channels: CommunicationChannel[];\
  priority: CommunicationPriority;\
  templateKey: string;\
  quietHoursAllowed: boolean;\
  retryPolicyId?: string;\
}\
```\
\
---\
\
# 48.14 — POLICY VERSIONING\
\
Never silently modify historical communication behavior.\
\
```text id=\"7y3p5k\"\
Policy v1\
effective: Jan 1\
\
Policy v2\
effective: Jul 1\
```\
\
A communication can therefore be traced to the exact policy version used.\
\
---\
\
# 48.15 — TEMPLATE ENGINE\
\
Templates should be versioned.\
\
```text id=\"j4c8t0\"\
Template\
 ├── key\
 ├── channel\
 ├── language\
 ├── version\
 ├── subject\
 ├── body\
 ├── variables\
 └── status\
```\
\
Lifecycle:\
\
```text id=\"z9h1w6\"\
DRAFT\
 ↓\
REVIEW\
 ↓\
APPROVED\
 ↓\
ACTIVE\
 ↓\
RETIRED\
```\
\
---\
\
# 48.16 — TEMPLATE EXAMPLE\
\
Key:\
\
```text id=\"3b6m8s\"\
transfer.completed\
```\
\
Channels:\
\
```text id=\"g0t9k2\"\
email\
push\
in_app\
```\
\
Variables:\
\
```text id=\"e1v5r8\"\
customer_name\
transfer_reference\
amount\
currency\
recipient_name\
completed_at\
```\
\
---\
\
# 48.17 — TEMPLATE SECURITY\
\
Never permit arbitrary sensitive variables.\
\
Forbidden examples:\
\
```text id=\"9p5w1q\"\
password\
otp\
mfa_secret\
pin\
cvv\
private_key\
access_token\
refresh_token\
service_role_key\
full_pan\
```\
\
---\
\
# 48.18 — DATA-MINIMIZATION FILTER\
\
Before rendering:\
\
```text id=\"y4v8d1\"\
EVENT DATA\
 ↓\
SECURITY FILTER\
 ↓\
ALLOWED TEMPLATE VARIABLES\
 ↓\
RENDER\
```\
\
If a template asks for a forbidden variable:\
\
```text id=\"0k3s6x\"\
RENDERING FAILED\
+\
SECURITY ALERT\
```\
\
---\
\
# 48.19 — CUSTOMER PREFERENCES\
\
Preferences should be granular.\
\
```text id=\"m2c7q5\"\
security_alerts\
transaction_alerts\
card_alerts\
transfer_alerts\
payment_alerts\
loan_alerts\
insurance_alerts\
statement_notifications\
document_notifications\
service_notifications\
marketing_email\
marketing_sms\
marketing_push\
```\
\
---\
\
# 48.20 — REQUIRED VS OPTIONAL\
\
The preference engine should distinguish:\
\
```text id=\"r7k1b4\"\
REQUIRED\
```\
\
from:\
\
```text id=\"s5n8d2\"\
OPTIONAL\
```\
\
For example:\
\
```text id=\"1q9z6m\"\
Security alert\
→ required\
\
Marketing email\
→ optional\
```\
\
---\
\
# 48.21 — PREFERENCE VERSIONING\
\
```text id=\"h4p7s0\"\
Preference version\
Effective date\
Changed by\
Changed at\
Source\
```\
\
Sources:\
\
```text id=\"e5r3c8\"\
CUSTOMER\
ADMIN\
SYSTEM\
REGULATORY\
```\
\
---\
\
# 48.22 — CHANNEL VERIFICATION\
\
A channel may require verified contact information.\
\
```text id=\"p8m2y6\"\
Email:\
VERIFIED\
\
Phone:\
VERIFIED\
\
Push device:\
ACTIVE\
```\
\
Do not send sensitive information to an unverified destination merely because it exists in the profile.\
\
---\
\
# 48.23 — LOCALIZATION\
\
Communication rendering:\
\
```text id=\"q1s7d4\"\
Customer\
 ↓\
preferred language\
 ↓\
locale\
 ↓\
template version\
 ↓\
localized content\
```\
\
Language and currency remain separate.\
\
Example:\
\
```text id=\"n5x2k8\"\
Language: French\
Locale: fr-FR\
Currency: USD\
```\
\
---\
\
# 48.24 — LOCALIZATION FALLBACK\
\
```text id=\"k8c3w0\"\
Requested:\
fr-NG\
\
Fallback:\
fr\
\
Fallback:\
en\
```\
\
If a required communication has no valid translation, the system must use an approved fallback rather than send malformed content.\
\
---\
\
# 48.25 — MESSAGE RENDERING\
\
```ts id=\"x6d2qv\"\
export interface MessageRenderer {\
  render(\
    template: TemplateVersion,\
    variables: Record\u003cstring, unknown\u003e,\
    locale: string\
  ): Promise\u003cRenderedMessage\u003e;\
}\
```\
\
---\
\
# 48.26 — RENDERED MESSAGE\
\
```ts id=\"f2r8n5\"\
export type RenderedMessage = {\
  subject?: string;\
  body: string;\
  locale: string;\
  templateKey: string;\
  templateVersion: number;\
  contentHash: string;\
};\
```\
\
The hash provides useful reproducibility and auditability.\
\
---\
\
# 48.27 — COMMUNICATION RECIPIENT\
\
```ts id=\"u5z9c2\"\
export type CommunicationRecipient = {\
  customerId?: string;\
  organizationId?: string;\
  email?: string;\
  phone?: string;\
  pushDeviceId?: string;\
  preferredLanguage: string;\
};\
```\
\
The orchestration layer should normally resolve contact destinations from verified customer data rather than trusting arbitrary input.\
\
---\
\
# 48.28 — EMAIL PROVIDER\
\
Existing abstraction expands:\
\
```ts id=\"v1k7m3\"\
export interface EmailProvider {\
  send(\
    request: EmailSendRequest\
  ): Promise\u003cEmailSendResult\u003e;\
\
  getDeliveryStatus(\
    providerMessageId: string\
  ): Promise\u003cEmailDeliveryStatus\u003e;\
}\
```\
\
Provider-specific implementation remains outside the domain.\
\
---\
\
# 48.29 — SMS PROVIDER\
\
```ts id=\"p4n8y1\"\
export interface SmsProvider {\
  send(\
    request: SmsSendRequest\
  ): Promise\u003cSmsSendResult\u003e;\
\
  getDeliveryStatus(\
    providerMessageId: string\
  ): Promise\u003cSmsDeliveryStatus\u003e;\
}\
```\
\
---\
\
# 48.30 — PUSH PROVIDER\
\
```ts id=\"j9x4c6\"\
export interface PushProvider {\
  send(\
    request: PushSendRequest\
  ): Promise\u003cPushSendResult\u003e;\
\
  revokeDevice(\
    deviceToken: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 48.31 — SECURE MESSAGE PROVIDER\
\
Secure messages remain inside World Bank.\
\
```text id=\"s4b8q2\"\
Customer\
 ↓\
Authenticated session\
 ↓\
Secure inbox\
 ↓\
Message\
```\
\
This is appropriate for communications that should not be exposed through ordinary email/SMS.\
\
---\
\
# 48.32 — IN-APP NOTIFICATION\
\
In-app notifications are stored in the notification center:\
\
```text id=\"z3h6k9\"\
UNREAD\
READ\
ARCHIVED\
```\
\
Customer can see:\
\
```text id=\"c2m7v5\"\
title\
message\
category\
timestamp\
related resource\
```\
\
Do not expose internal metadata.\
\
---\
\
# 48.33 — NOTIFICATION CENTER\
\
Customer route:\
\
```text id=\"n0w5r7\"\
src/app/dashboard/notifications/\
├── page.tsx\
├── unread/\
├── security/\
├── transactions/\
├── cards/\
├── transfers/\
├── payments/\
├── loans/\
├── insurance/\
├── documents/\
└── settings/\
```\
\
---\
\
# 48.34 — NOTIFICATION DEEP LINKS\
\
A notification may contain:\
\
```text id=\"w8p2k4\"\
resource_type\
resource_id\
```\
\
Example:\
\
```text id=\"d3m7x1\"\
TRANSFER\
transfer_123\
```\
\
The application must authorize the user again when opening the destination.\
\
A notification itself is not an authorization token.\
\
---\
\
# 48.35 — QUIET HOURS\
\
Customers may define:\
\
```text id=\"e6s1n9\"\
start_time\
end_time\
timezone\
```\
\
But required messages may bypass quiet hours.\
\
Example:\
\
```text id=\"k7q2v4\"\
Fraud alert\
→ immediate\
```\
\
Marketing:\
\
```text id=\"c8n3x5\"\
→ defer until allowed window\
```\
\
---\
\
# 48.36 — QUIET-HOUR QUEUE\
\
Deferred communication:\
\
```text id=\"p2y7m0\"\
CREATED\
 ↓\
DEFERRED\
 ↓\
SCHEDULED\
 ↓\
DISPATCHED\
```\
\
Urgent messages do not enter the deferred queue.\
\
---\
\
# 48.37 — DIGESTS\
\
Customers may receive grouped communications.\
\
Example:\
\
```text id=\"b4z8s6\"\
Daily account activity\
├── transfer\
├── card transaction\
├── payment\
└── fee\
```\
\
Digest rules must not suppress required individual security alerts.\
\
---\
\
# 48.38 — BATCHING\
\
High-volume events can be batched.\
\
For example:\
\
```text id=\"u6n1x8\"\
Payroll processed\
 ↓\
100 employee payments\
```\
\
The organization may receive a summary rather than 100 separate administrative messages.\
\
Customer-level regulatory or transaction requirements still apply.\
\
---\
\
# 48.39 — DUPLICATE SUPPRESSION\
\
Example:\
\
```text id=\"r3c7k2\"\
TRANSFER_COMPLETED\
```\
\
arrives twice.\
\
The communication engine should use:\
\
```text id=\"m8v1q5\"\
event_id\
+\
policy_version\
+\
recipient\
+\
channel\
```\
\
to prevent duplicate messages where policy requires exactly-once communication behavior.\
\
---\
\
# 48.40 — IDEMPOTENCY\
\
Communication idempotency key:\
\
```text id=\"f7p3d9\"\
communication:\
eventId\
policyVersion\
recipientId\
channel\
```\
\
Persist it with a unique constraint.\
\
---\
\
# 48.41 — RETRY POLICY\
\
Example:\
\
```text id=\"a2k8w4\"\
Attempt 1 → immediate\
Attempt 2 → +30 seconds\
Attempt 3 → +2 minutes\
Attempt 4 → +10 minutes\
Attempt 5 → +30 minutes\
```\
\
Actual retry policies should be configuration-driven.\
\
---\
\
# 48.42 — RETRYABLE FAILURES\
\
Examples:\
\
```text id=\"n4x7c1\"\
provider timeout\
temporary network failure\
rate limit\
provider unavailable\
temporary service error\
```\
\
---\
\
# 48.43 — NON-RETRYABLE FAILURES\
\
Examples:\
\
```text id=\"v5m2q8\"\
invalid destination\
invalid template\
invalid recipient\
permanent provider rejection\
security policy violation\
unsupported channel\
```\
\
---\
\
# 48.44 — DEAD LETTER QUEUE\
\
After retry exhaustion:\
\
```text id=\"g1z6p3\"\
DELIVERY\
 ↓\
RETRY EXHAUSTED\
 ↓\
DEAD LETTER\
```\
\
Dead-letter records include:\
\
```text id=\"j8c4s0\"\
communication_id\
last_error\
attempt_count\
provider\
created_at\
next_action\
```\
\
Never silently discard failed security or financial communications.\
\
---\
\
# 48.45 — DEAD-LETTER OPERATIONS\
\
Admin route:\
\
```text id=\"s7y3m1\"\
GET  /api/admin/communications/dead-letters\
GET  /api/admin/communications/dead-letters/:id\
POST /api/admin/communications/dead-letters/:id/retry\
POST /api/admin/communications/dead-letters/:id/suppress\
```\
\
Retry must remain idempotent.\
\
---\
\
# 48.46 — PROVIDER WEBHOOKS\
\
```text id=\"w2q9c6\"\
Provider\
 ↓\
Webhook\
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
Update delivery\
 ↓\
Audit\
 ↓\
Metrics\
```\
\
---\
\
# 48.47 — PROVIDER EVENT TABLE\
\
```text id=\"h5m8r2\"\
communication_provider_events\
```\
\
Fields:\
\
```text id\
provider\
provider_event_id\
event_type\
communication_id\
payload_reference\
signature_valid\
received_at\
processed_at\
processing_status\
error_code\
```\
\
Avoid storing unnecessary provider payload data indefinitely.\
\
---\
\
# 48.48 — DELIVERY STATES\
\
```text id=\"z6n1q4\"\
QUEUED\
DISPATCHING\
SENT\
DELIVERED\
BOUNCED\
REJECTED\
FAILED\
RETRYING\
EXPIRED\
```\
\
For channels such as email, `SENT` does not necessarily mean `DELIVERED`.\
\
---\
\
# 48.49 — EMAIL BOUNCES\
\
Classify:\
\
```text id=\"k4v7p0\"\
HARD_BOUNCE\
SOFT_BOUNCE\
BLOCKED\
SPAM_COMPLAINT\
INVALID_ADDRESS\
```\
\
Hard bounces can trigger suppression.\
\
---\
\
# 48.50 — SMS DELIVERY\
\
Track:\
\
```text id=\"q8x3m6\"\
SUBMITTED\
DELIVERED\
FAILED\
EXPIRED\
REJECTED\
```\
\
Provider statuses must be normalized into World Bank's canonical model.\
\
---\
\
# 48.51 — PUSH DEVICE MANAGEMENT\
\
Existing:\
\
```text id=\"4c7z9w\"\
push_devices\
```\
\
should include:\
\
```text id=\"j1m5x8\"\
customer_id\
device_id\
platform\
push_token_reference\
status\
last_seen_at\
app_version\
locale\
created_at\
revoked_at\
```\
\
Never treat an old push token as permanently valid.\
\
---\
\
# 48.52 — DEVICE SECURITY\
\
A push notification may say:\
\
```text id=\"f6y2n4\"\
\"New transfer initiated.\"\
```\
\
but should avoid unnecessarily exposing:\
\
```text id=\"c9p3w7\"\
full account number\
full beneficiary details\
sensitive investigation information\
```\
\
---\
\
# 48.53 — SECURITY ALERTS\
\
Examples:\
\
```text id=\"m2v8q5\"\
NEW_LOGIN\
NEW_DEVICE\
PASSWORD_CHANGED\
MFA_ENABLED\
MFA_DISABLED\
PHONE_CHANGED\
EMAIL_CHANGED\
BENEFICIARY_ADDED\
TRANSFER_CREATED\
CARD_ACTIVATED\
CARD_UNFROZEN\
API_CONSENT_GRANTED\
API_CONSENT_REVOKED\
```\
\
These should have elevated communication priority.\
\
---\
\
# 48.54 — FINANCIAL NOTIFICATIONS\
\
Examples:\
\
```text id=\"q3w7n1\"\
DEPOSIT_RECEIVED\
WITHDRAWAL_COMPLETED\
TRANSFER_COMPLETED\
TRANSFER_FAILED\
PAYMENT_COMPLETED\
PAYMENT_FAILED\
CARD_AUTHORIZED\
CARD_DECLINED\
CARD_CAPTURED\
CARD_REVERSED\
LOAN_DISBURSED\
LOAN_PAYMENT_RECEIVED\
INSURANCE_PREMIUM_PAID\
CLAIM_PAYMENT_COMPLETED\
```\
\
---\
\
# 48.55 — TRANSACTION COMMUNICATION RULE\
\
The event sequence is:\
\
```text id=\"r8c1y5\"\
TRANSACTION COMMITTED\
       ↓\
OUTBOX COMMITTED\
       ↓\
COMMUNICATION WORKER\
       ↓\
MESSAGE\
```\
\
Never:\
\
```text id=\"d4n9x2\"\
send notification\
       ↓\
then commit transaction\
```\
\
because a provider failure could incorrectly affect the financial transaction.\
\
---\
\
# 48.56 — SECURITY COMMUNICATION FILTER\
\
Create:\
\
```text id=\"z0m6p8\"\
src/domain/communications/security-filter.ts\
```\
\
Example:\
\
```ts id=\"4y7c2m\"\
export interface CommunicationSecurityFilter {\
  sanitize(\
    event: CommunicationEvent,\
    template: TemplateVersion\
  ): Promise\u003cSanitizedCommunicationData\u003e;\
}\
```\
\
---\
\
# 48.57 — TEMPLATE VARIABLE ALLOWLIST\
\
```ts id=\"w9k3n5\"\
type AllowedVariable =\
  | \"customer_name\"\
  | \"reference\"\
  | \"amount\"\
  | \"currency\"\
  | \"status\"\
  | \"timestamp\"\
  | \"masked_account\"\
  | \"masked_card\"\
  | \"support_case_reference\";\
```\
\
Each event type gets an explicit allowlist.\
\
---\
\
# 48.58 — COMMUNICATION ORCHESTRATOR\
\
```ts id=\"x2v6q8\"\
export interface CommunicationOrchestrator {\
  processEvent(\
    event: CommunicationEvent\
  ): Promise\u003cCommunicationResult[]\u003e;\
\
  send(\
    request: SendCommunicationRequest\
  ): Promise\u003cCommunicationResult\u003e;\
\
  retry(\
    communicationId: string\
  ): Promise\u003cvoid\u003e;\
\
  suppress(\
    communicationId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 48.59 — ORCHESTRATION PIPELINE\
\
```text id=\"j5r8m2\"\
1. Receive event\
2. Validate event\
3. Check duplicate\
4. Resolve policy\
5. Resolve customer\
6. Resolve preferences\
7. Resolve verified channels\
8. Check security classification\
9. Select template\
10. Resolve language\
11. Render message\
12. Apply quiet hours\
13. Create delivery\
14. Queue delivery\
15. Provider dispatch\
16. Process receipt\
17. Retry if necessary\
18. Audit\
19. Metrics\
```\
\
---\
\
# 48.60 — COMMUNICATION POLICY EXAMPLE\
\
```ts id=\"p7n4x1\"\
const transferCompletedPolicy = {\
  eventType: \"TRANSFER_COMPLETED\",\
  required: true,\
  channels: [\"IN_APP\", \"EMAIL\"],\
  priority: \"HIGH\",\
  templateKey: \"transfer.completed\",\
};\
```\
\
The actual policy should come from versioned configuration rather than application constants.\
\
---\
\
# 48.61 — MARKETING SEPARATION\
\
Marketing communications must not share unrestricted logic with security communications.\
\
```text id=\"s2y8m4\"\
SECURITY / FINANCIAL\
        ≠\
MARKETING\
```\
\
Marketing has separate:\
\
```text id=\"h7c1q9\"\
consent\
suppression\
frequency limits\
campaign\
audience\
unsubscribe\
```\
\
---\
\
# 48.62 — MARKETING CAMPAIGNS\
\
Campaign structure:\
\
```text id=\"b8m3v6\"\
Campaign\
├── Audience\
├── Template\
├── Channels\
├── Schedule\
├── Frequency\
├── Consent requirements\
├── Suppression\
├── Metrics\
└── Status\
```\
\
Lifecycle:\
\
```text id=\"x1q7n5\"\
DRAFT\
 ↓\
REVIEW\
 ↓\
APPROVED\
 ↓\
SCHEDULED\
 ↓\
RUNNING\
 ↓\
COMPLETED\
```\
\
---\
\
# 48.63 — BROADCAST CONTROLS\
\
Administrative broadcasts must have:\
\
```text id=\"n6r2k8\"\
creator\
approver\
audience definition\
template version\
channel\
reason\
scheduled time\
expiry\
```\
\
High-impact broadcasts should require separation of duties.\
\
---\
\
# 48.64 — COMMUNICATION RATE LIMITS\
\
Prevent accidental floods.\
\
Limits can apply per:\
\
```text id=\"q4z8m1\"\
customer\
event\
channel\
template\
provider\
campaign\
time window\
```\
\
Example:\
\
```text id=\"w6p2c9\"\
No more than N identical low-priority messages per customer per configured period.\
```\
\
Required financial/security messages can have different policies.\
\
---\
\
# 48.65 — COMMUNICATION SUPPRESSION\
\
Suppressions can be:\
\
```text id=\"m9x5v2\"\
CUSTOMER\
CHANNEL\
EVENT\
TEMPLATE\
DESTINATION\
PROVIDER\
```\
\
Examples:\
\
```text id=\"e7k1q4\"\
invalid email\
customer unsubscribed marketing\
provider blocked\
temporary provider outage\
duplicate event\
```\
\
---\
\
# 48.66 — SUPPRESSION SAFETY\
\
A marketing suppression must never accidentally suppress:\
\
```text id=\"r3y8n6\"\
security alerts\
mandatory notices\
critical transaction communications\
```\
\
---\
\
# 48.67 — COMMUNICATION ANALYTICS\
\
Metrics:\
\
```text id=\"a6m2w9\"\
Messages generated\
Messages queued\
Messages sent\
Messages delivered\
Messages failed\
Delivery latency\
Bounce rate\
Provider failure rate\
Retry rate\
Dead-letter rate\
Suppression rate\
Open rate where supported\
Click rate where appropriate\
```\
\
Do not use tracking mechanisms that violate configured privacy requirements.\
\
---\
\
# 48.68 — PROVIDER HEALTH\
\
Track per provider:\
\
```text id=\"p8q4c1\"\
availability\
latency\
error rate\
rate-limit responses\
delivery success\
bounce rate\
webhook delay\
```\
\
Provider health feeds the communication router.\
\
---\
\
# 48.69 — PROVIDER FAILOVER\
\
Example:\
\
```text id=\"v5n7x3\"\
SMS Provider A\
       ↓\
UNAVAILABLE\
       ↓\
Provider B\
```\
\
Failover must respect:\
\
```text id=\"k2m8r6\"\
message type\
country\
destination\
compliance\
cost\
provider capability\
```\
\
Never silently send a highly sensitive message through an unapproved provider.\
\
---\
\
# 48.70 — COMMUNICATION CIRCUIT BREAKER\
\
```text id=\"j9w4c7\"\
CLOSED\
 ↓ failures\
OPEN\
 ↓ cooldown\
HALF_OPEN\
 ↓\
CLOSED\
```\
\
This prevents a failing provider from consuming the entire communication worker pool.\
\
---\
\
# 48.71 — WORKERS\
\
```text id=\"x3q8m5\"\
src/server/workers/communications/\
├── communication-worker.ts\
├── delivery-worker.ts\
├── retry-worker.ts\
├── dead-letter-worker.ts\
├── provider-event-worker.ts\
├── digest-worker.ts\
├── campaign-worker.ts\
├── suppression-worker.ts\
└── cleanup-worker.ts\
```\
\
---\
\
# 48.72 — JOB LEASING\
\
Workers should use:\
\
```text id=\"b6r1z9\"\
FOR UPDATE SKIP LOCKED\
```\
\
or an equivalent safe leasing model.\
\
Never allow two workers to simultaneously process the same delivery without an idempotent guard.\
\
---\
\
# 48.73 — DELIVERY TRANSACTION\
\
A delivery should follow:\
\
```text id=\"f4m8y2\"\
Claim job\
 ↓\
Mark DISPATCHING\
 ↓\
Provider call\
 ↓\
Persist provider reference\
 ↓\
Mark SENT\
 ↓\
Commit\
```\
\
Webhook later updates:\
\
```text id=\"q1x7c5\"\
DELIVERED\
```\
\
---\
\
# 48.74 — PROVIDER FAILURE\
\
If provider call times out:\
\
```text id=\"n8k2w6\"\
Unknown provider outcome\
```\
\
Do not immediately send another message blindly.\
\
First attempt to determine whether the provider accepted the message.\
\
This prevents duplicates.\
\
---\
\
# 48.75 — EXACT-ONCE VS AT-LEAST-ONCE\
\
Distributed communication cannot always guarantee true exactly-once delivery.\
\
Therefore design for:\
\
```text id=\"z5r9m3\"\
AT-LEAST-ONCE PROCESSING\
+\
IDEMPOTENCY\
+\
DUPLICATE DETECTION\
```\
\
---\
\
# 48.76 — DELIVERY RECEIPTS\
\
```ts id=\"u4c7n1\"\
export interface DeliveryReceipt {\
  provider: string;\
  providerMessageId: string;\
  status: DeliveryStatus;\
  deliveredAt?: string;\
  failureCode?: string;\
  failureReason?: string;\
}\
```\
\
---\
\
# 48.77 — CUSTOMER NOTIFICATION HISTORY\
\
Customer can view:\
\
```text id=\"m8p2y5\"\
notification\
channel\
created_at\
status\
category\
related reference\
```\
\
But not:\
\
```text id=\"q7x1v4\"\
provider credentials\
internal retry details\
internal fraud metadata\
internal routing rules\
```\
\
---\
\
# 48.78 — ADMIN COMMUNICATION CENTER\
\
```text id=\"h3n9c6\"\
src/app/admin/communications/\
├── page.tsx\
├── events/\
├── messages/\
├── deliveries/\
├── failures/\
├── retries/\
├── dead-letters/\
├── providers/\
├── templates/\
├── policies/\
├── preferences/\
├── campaigns/\
├── broadcasts/\
├── suppressions/\
├── analytics/\
├── audits/\
└── settings/\
```\
\
---\
\
# 48.79 — CUSTOMER NOTIFICATION CENTER\
\
```text id=\"w7m1q4\"\
src/app/dashboard/notifications/\
├── page.tsx\
├── [notificationId]/\
├── unread/\
├── all/\
├── security/\
├── financial/\
├── service/\
└── settings/\
```\
\
---\
\
# 48.80 — ADMIN PERMISSIONS\
\
Add:\
\
```text id=\"x5q8n2\"\
communications.read\
communications.manage\
communications.retry\
communications.suppress\
communications.dead_letter.read\
communications.providers.read\
communications.providers.manage\
\
communication_templates.read\
communication_templates.create\
communication_templates.update\
communication_templates.approve\
communication_templates.publish\
\
communication_policies.read\
communication_policies.create\
communication_policies.update\
communication_policies.approve\
\
communication_campaigns.read\
communication_campaigns.create\
communication_campaigns.approve\
communication_campaigns.execute\
\
communication_audit.read\
communication_analytics.read\
```\
\
---\
\
# 48.81 — SEGREGATION OF DUTIES\
\
A user who creates a sensitive communication policy should not necessarily be able to approve and publish it.\
\
Recommended:\
\
```text id=\"c3v7m8\"\
CREATOR\
   ↓\
REVIEWER\
   ↓\
APPROVER\
   ↓\
PUBLISHER\
```\
\
For lower-risk templates, policy can allow a simpler workflow.\
\
---\
\
# 48.82 — AUDIT EVENTS\
\
Core events:\
\
```text id=\"p1x6z9\"\
COMMUNICATION_EVENT_CREATED\
COMMUNICATION_CREATED\
COMMUNICATION_QUEUED\
COMMUNICATION_DISPATCHED\
COMMUNICATION_DELIVERED\
COMMUNICATION_FAILED\
COMMUNICATION_RETRIED\
COMMUNICATION_SUPPRESSED\
COMMUNICATION_DEAD_LETTERED\
```\
\
Templates:\
\
```text id=\"k8m2q4\"\
COMMUNICATION_TEMPLATE_CREATED\
COMMUNICATION_TEMPLATE_UPDATED\
COMMUNICATION_TEMPLATE_APPROVED\
COMMUNICATION_TEMPLATE_PUBLISHED\
COMMUNICATION_TEMPLATE_RETIRED\
```\
\
Policies:\
\
```text id=\"r5n7c1\"\
COMMUNICATION_POLICY_CREATED\
COMMUNICATION_POLICY_UPDATED\
COMMUNICATION_POLICY_APPROVED\
COMMUNICATION_POLICY_PUBLISHED\
```\
\
Providers:\
\
```text id=\"y3w9m6\"\
COMMUNICATION_PROVIDER_FAILED\
COMMUNICATION_PROVIDER_RECOVERED\
COMMUNICATION_PROVIDER_CIRCUIT_OPENED\
COMMUNICATION_PROVIDER_CIRCUIT_CLOSED\
```\
\
---\
\
# 48.83 — PRIVACY\
\
Communication logs can contain personal information.\
\
Therefore:\
\
```text id=\"f7c2n8\"\
minimum data\
+\
retention policy\
+\
classification\
+\
access control\
+\
encryption\
```\
\
Do not retain complete message content indefinitely merely because it is technically possible.\
\
---\
\
# 48.84 — RETENTION\
\
Different communication classes may have different retention requirements:\
\
```text id=\"j4q9v1\"\
security\
financial\
legal\
customer-service\
marketing\
system\
```\
\
Retention must be configuration-driven and compatible with applicable legal/regulatory requirements.\
\
---\
\
# 48.85 — MESSAGE CONTENT ENCRYPTION\
\
For highly sensitive secure messages:\
\
```text id=\"z6m3p8\"\
plaintext\
 ↓\
encryption\
 ↓\
private storage\
```\
\
Access occurs only through authorized authenticated sessions.\
\
---\
\
# 48.86 — COMMUNICATION CLASSIFICATION\
\
```text id=\"n2x7k5\"\
PUBLIC\
INTERNAL\
CONFIDENTIAL\
RESTRICTED\
HIGHLY_RESTRICTED\
```\
\
Channel policies should consider classification.\
\
For example, highly restricted content should not automatically be permitted through ordinary SMS.\
\
---\
\
# 48.87 — WEBHOOK SECURITY\
\
Every inbound provider webhook:\
\
```text id=\"q8c4m1\"\
HTTPS\
 ↓\
Signature\
 ↓\
Timestamp\
 ↓\
Replay protection\
 ↓\
Provider event ID\
 ↓\
Duplicate detection\
 ↓\
Persist\
 ↓\
Process\
```\
\
---\
\
# 48.88 — REPLAY PROTECTION\
\
Store:\
\
```text id=\"m5y9v3\"\
provider\
provider_event_id\
received_at\
signature timestamp\
```\
\
Reject old or already processed events according to provider-specific policy.\
\
---\
\
# 48.89 — API ERROR CATALOG\
\
```text id=\"c7w2n8\"\
COMMUNICATION_NOT_FOUND\
TEMPLATE_NOT_FOUND\
TEMPLATE_NOT_ACTIVE\
TEMPLATE_VARIABLE_NOT_ALLOWED\
TEMPLATE_RENDER_FAILED\
CHANNEL_NOT_SUPPORTED\
CHANNEL_NOT_VERIFIED\
RECIPIENT_NOT_FOUND\
COMMUNICATION_SUPPRESSED\
QUIET_HOURS_ACTIVE\
PROVIDER_UNAVAILABLE\
PROVIDER_RATE_LIMITED\
DELIVERY_FAILED\
DELIVERY_ALREADY_COMPLETED\
DELIVERY_RETRY_EXHAUSTED\
DEAD_LETTER_NOT_RETRYABLE\
POLICY_NOT_FOUND\
POLICY_NOT_ACTIVE\
COMMUNICATION_NOT_AUTHORIZED\
```\
\
---\
\
# 48.90 — CUSTOMER APIs\
\
```text id=\"v3n7q5\"\
GET  /api/notifications\
GET  /api/notifications/:id\
POST /api/notifications/:id/read\
POST /api/notifications/read-all\
\
GET  /api/notifications/preferences\
PATCH /api/notifications/preferences\
\
GET  /api/notifications/devices\
POST /api/notifications/devices\
DELETE /api/notifications/devices/:id\
```\
\
Secure messages:\
\
```text id=\"k6p1x9\"\
GET  /api/messages\
GET  /api/messages/:id\
POST /api/messages/:id/read\
```\
\
---\
\
# 48.91 — ADMIN APIs\
\
```text id=\"j9c5m2\"\
GET  /api/admin/communications\
GET  /api/admin/communications/events\
GET  /api/admin/communications/deliveries\
GET  /api/admin/communications/failures\
GET  /api/admin/communications/dead-letters\
POST /api/admin/communications/dead-letters/:id/retry\
\
GET  /api/admin/communications/templates\
POST /api/admin/communications/templates\
PATCH /api/admin/communications/templates/:id\
\
POST /api/admin/communications/templates/:id/approve\
POST /api/admin/communications/templates/:id/publish\
\
GET /api/admin/communications/policies\
POST /api/admin/communications/policies\
POST /api/admin/communications/policies/:id/approve\
POST /api/admin/communications/policies/:id/publish\
```\
\
---\
\
# 48.92 — CAMPAIGN APIs\
\
```text id=\"w4m8r1\"\
GET  /api/admin/communications/campaigns\
POST /api/admin/communications/campaigns\
GET  /api/admin/communications/campaigns/:id\
POST /api/admin/communications/campaigns/:id/approve\
POST /api/admin/communications/campaigns/:id/schedule\
POST /api/admin/communications/campaigns/:id/cancel\
```\
\
---\
\
# 48.93 — COMMUNICATION SERVICE\
\
```ts id=\"n3q7v5\"\
export interface CommunicationService {\
  createFromEvent(\
    event: CommunicationEvent\
  ): Promise\u003cCommunicationMessage[]\u003e;\
\
  dispatch(\
    communicationId: string\
  ): Promise\u003cvoid\u003e;\
\
  retry(\
    communicationId: string\
  ): Promise\u003cvoid\u003e;\
\
  suppress(\
    communicationId: string,\
    reason: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 48.94 — POLICY SERVICE\
\
```ts id=\"k8m4x2\"\
export interface CommunicationPolicyService {\
  resolve(\
    eventType: string,\
    customerId?: string\
  ): Promise\u003cCommunicationPolicy\u003e;\
\
  validate(\
    policy: CommunicationPolicy\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 48.95 — PREFERENCE SERVICE\
\
```ts id=\"p5y1c9\"\
export interface CommunicationPreferenceService {\
  getPreferences(\
    customerId: string\
  ): Promise\u003cCustomerCommunicationPreferences\u003e;\
\
  canSend(\
    customerId: string,\
    eventType: string,\
    channel: CommunicationChannel\
  ): Promise\u003cboolean\u003e;\
}\
```\
\
---\
\
# 48.96 — TEMPLATE SERVICE\
\
```ts id=\"r7n3w8\"\
export interface CommunicationTemplateService {\
  resolve(\
    templateKey: string,\
    channel: CommunicationChannel,\
    locale: string\
  ): Promise\u003cTemplateVersion\u003e;\
\
  render(\
    template: TemplateVersion,\
    variables: Record\u003cstring, unknown\u003e,\
    locale: string\
  ): Promise\u003cRenderedMessage\u003e;\
}\
```\
\
---\
\
# 48.97 — CHANNEL ROUTER\
\
```ts id=\"x2c6m9\"\
export interface CommunicationChannelRouter {\
  selectChannels(\
    event: CommunicationEvent,\
    policy: CommunicationPolicy,\
    preferences: CustomerCommunicationPreferences\
  ): Promise\u003cCommunicationChannel[]\u003e;\
}\
```\
\
---\
\
# 48.98 — FINANCIAL EVENT INTEGRATION\
\
Existing event:\
\
```text id=\"m4q8z2\"\
TRANSFER_COMPLETED\
```\
\
becomes:\
\
```text id=\"g1v7c5\"\
Transfer Service\
      ↓\
Ledger\
      ↓\
Outbox\
      ↓\
Communication Orchestrator\
      ↓\
Policy\
      ↓\
Template\
      ↓\
Channel\
```\
\
The communication layer never modifies the original transfer journal.\
\
---\
\
# 48.99 — EXAMPLE: CARD TRANSACTION\
\
```text id=\"f6k3p1\"\
CARD_AUTHORIZED\
      ↓\
Financial event committed\
      ↓\
Outbox\
      ↓\
Notification policy\
      ↓\
Customer preferences\
      ↓\
Security filter\
      ↓\
Card authorization template\
      ↓\
Push\
      ↓\
Provider\
      ↓\
Delivered\
```\
\
---\
\
# 48.100 — EXAMPLE: FRAUD ALERT\
\
```text id=\"z8m5q2\"\
FRAUD_SIGNAL\
      ↓\
Risk/Fraud Engine\
      ↓\
Security event\
      ↓\
Communication policy\
      ↓\
CRITICAL\
      ↓\
Push + SMS + In-App\
      ↓\
Delivery tracking\
      ↓\
Audit\
```\
\
The communication layer does not decide whether the underlying transaction is fraudulent.\
\
---\
\
# 48.101 — EXAMPLE: KYC REQUEST\
\
```text id=\"w3c7n9\"\
KYC_DOCUMENT_REQUIRED\
      ↓\
Policy\
      ↓\
Customer language\
      ↓\
Template\
      ↓\
Email\
      ↓\
In-app notification\
      ↓\
Secure document workflow\
```\
\
---\
\
# 48.102 — EXAMPLE: CUSTOMER SERVICE\
\

