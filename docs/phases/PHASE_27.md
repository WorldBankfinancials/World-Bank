# PHASE 27 — NOTIFICATIONS + EMAIL + SMS + PUSH + IN-APP

PHASE 27 — NOTIFICATIONS + EMAIL + SMS + PUSH + IN-APP\
\
This phase builds the communication layer that sits on top of the financial event system.\
\
The most important rule is:\
\
\u003e **A notification is a consequence of a financial/business event — never the source of that event.**\
\
For example:\
\
```text\
Transfer completed\
       ↓\
Financial event\
       ↓\
Outbox\
       ↓\
Notification service\
       ↓\
Customer preferences\
       ↓\
Template\
       ↓\
Email / SMS / Push / In-App\
```\
\
A failed email must **never roll back a completed transfer**.\
\
---\
\
# 27.1 — NOTIFICATION ARCHITECTURE\
\
```text id=\"b0m0gy\"\
                    DOMAIN EVENT\
                         │\
                         ▼\
                     OUTBOX\
                         │\
                         ▼\
               NOTIFICATION WORKER\
                         │\
          ┌──────────────┼──────────────┐\
          ▼              ▼              ▼\
      Preferences      Template       Localization\
          │              │              │\
          └──────────────┼──────────────┘\
                         ▼\
                 Delivery Dispatcher\
                         │\
       ┌─────────────────┼─────────────────┐\
       ▼                 ▼                 ▼\
     EMAIL              SMS              PUSH\
       │                 │                 │\
       └─────────────────┼─────────────────┘\
                         ▼\
                    IN-APP RECORD\
                         │\
                         ▼\
                   Delivery Status\
                         │\
                         ▼\
                       Audit\
```\
\
Channels:\
\
```text\
EMAIL\
SMS\
PUSH\
IN_APP\
```\
\
Later:\
\
```text\
WHATSAPP\
VOICE\
WEBHOOK\
```\
\
can be added through the same provider abstraction.\
\
---\
\
# 27.2 — FEATURE STRUCTURE\
\
Create:\
\
```text id=\"q2b7i4\"\
src/features/notifications/\
├── components/\
│   ├── notification-center.tsx\
│   ├── notification-item.tsx\
│   ├── notification-badge.tsx\
│   ├── notification-preferences.tsx\
│   ├── notification-channel-settings.tsx\
│   ├── notification-template-preview.tsx\
│   └── notification-history.tsx\
│\
├── actions/\
│   ├── mark-as-read.ts\
│   ├── mark-all-as-read.ts\
│   ├── update-preferences.ts\
│   └── retry-notification.ts\
│\
├── queries/\
│   ├── list-notifications.ts\
│   ├── get-notification.ts\
│   ├── unread-count.ts\
│   └── get-preferences.ts\
│\
├── services/\
│   ├── notification-service.ts\
│   ├── notification-dispatcher.ts\
│   ├── notification-preference-service.ts\
│   ├── notification-template-service.ts\
│   └── notification-localization-service.ts\
│\
├── repositories/\
│   ├── notification-repository.ts\
│   ├── delivery-repository.ts\
│   ├── preference-repository.ts\
│   └── template-repository.ts\
│\
├── workflows/\
│   ├── send-notification.ts\
│   ├── process-notification.ts\
│   ├── retry-notification.ts\
│   └── mark-notification-read.ts\
│\
├── schemas/\
│   ├── notification-schema.ts\
│   ├── preference-schema.ts\
│   └── template-schema.ts\
│\
└── types/\
    ├── notification.ts\
    ├── delivery.ts\
    ├── preference.ts\
    └── template.ts\
```\
\
---\
\
# 27.3 — NOTIFICATION TYPES\
\
Create:\
\
```text id=\"c5h1q3\"\
src/domain/notifications/notification-type.ts\
```\
\
```ts\
export type NotificationType =\
  | \"WELCOME\"\
  | \"EMAIL_VERIFICATION\"\
  | \"PASSWORD_CHANGED\"\
  | \"MFA_ENABLED\"\
  | \"MFA_DISABLED\"\
  | \"LOGIN_ALERT\"\
  | \"NEW_DEVICE\"\
  | \"ACCOUNT_LOCKED\"\
\
  | \"CASH_DEPOSIT_COMPLETED\"\
  | \"CASH_WITHDRAWAL_COMPLETED\"\
\
  | \"TRANSFER_CREATED\"\
  | \"TRANSFER_PENDING\"\
  | \"TRANSFER_COMPLETED\"\
  | \"TRANSFER_FAILED\"\
  | \"TRANSFER_REVERSED\"\
\
  | \"PAYMENT_AUTHORIZED\"\
  | \"PAYMENT_COMPLETED\"\
  | \"PAYMENT_FAILED\"\
  | \"PAYMENT_REFUNDED\"\
\
  | \"CARD_ACTIVATED\"\
  | \"CARD_FROZEN\"\
  | \"CARD_BLOCKED\"\
  | \"CARD_TRANSACTION\"\
  | \"CARD_TRANSACTION_DECLINED\"\
\
  | \"BENEFICIARY_ADDED\"\
  | \"BENEFICIARY_CHANGED\"\
\
  | \"STATEMENT_AVAILABLE\"\
\
  | \"LOAN_APPROVED\"\
  | \"LOAN_DECLINED\"\
  | \"LOAN_PAYMENT_DUE\"\
  | \"LOAN_PAYMENT_RECEIVED\"\
\
  | \"SECURITY_ALERT\"\
  | \"FRAUD_ALERT\"\
\
  | \"SUPPORT_MESSAGE\"\
  | \"CASE_UPDATED\"\
\
  | \"SYSTEM_ANNOUNCEMENT\";\
```\
\
---\
\
# 27.4 — NOTIFICATION PRIORITY\
\
```ts\
export type NotificationPriority =\
  | \"LOW\"\
  | \"NORMAL\"\
  | \"HIGH\"\
  | \"CRITICAL\";\
```\
\
Examples:\
\
```text\
LOW\
System announcement\
\
NORMAL\
Statement available\
\
HIGH\
New device login\
\
CRITICAL\
Suspicious card activity\
```\
\
Priority controls delivery behavior but does not bypass security or consent requirements.\
\
---\
\
# 27.5 — NOTIFICATION DATABASE\
\
Create:\
\
```text id=\"f2y5k7\"\
supabase/migrations/071_notifications.sql\
```\
\
```sql\
create type public.notification_channel as enum (\
    'EMAIL',\
    'SMS',\
    'PUSH',\
    'IN_APP'\
);\
\
create type public.notification_status as enum (\
    'PENDING',\
    'PROCESSING',\
    'SENT',\
    'DELIVERED',\
    'FAILED',\
    'CANCELLED',\
    'EXPIRED'\
);\
\
create type public.notification_priority as enum (\
    'LOW',\
    'NORMAL',\
    'HIGH',\
    'CRITICAL'\
);\
\
create table if not exists public.notifications (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    type text not null,\
\
    priority public.notification_priority not null\
        default 'NORMAL',\
\
    title text not null,\
\
    body text not null,\
\
    action_url text,\
\
    reference_type text,\
\
    reference_id uuid,\
\
    metadata jsonb not null\
        default '{}'::jsonb,\
\
    created_at timestamptz not null\
        default now(),\
\
    expires_at timestamptz,\
\
    read_at timestamptz\
);\
\
create index notifications_customer_idx\
on public.notifications(customer_id);\
\
create index notifications_created_idx\
on public.notifications(created_at desc);\
\
create index notifications_unread_idx\
on public.notifications(customer_id, read_at);\
```\
\
This is the **in-app notification record**.\
\
Delivery attempts should be separate.\
\
---\
\
# 27.6 — DELIVERY TABLE\
\
Create:\
\
```text id=\"n9g0i2\"\
supabase/migrations/072_notification_deliveries.sql\
```\
\
```sql\
create table if not exists public.notification_deliveries (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    notification_id uuid not null\
        references public.notifications(id)\
        on delete restrict,\
\
    channel public.notification_channel not null,\
\
    status public.notification_status not null\
        default 'PENDING',\
\
    provider text,\
\
    provider_message_id text,\
\
    destination_masked text,\
\
    attempt_count integer not null\
        default 0,\
\
    last_error_code text,\
\
    last_error_message text,\
\
    next_attempt_at timestamptz,\
\
    sent_at timestamptz,\
\
    delivered_at timestamptz,\
\
    failed_at timestamptz,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
\
create index notification_deliveries_notification_idx\
on public.notification_deliveries(notification_id);\
\
create index notification_deliveries_status_idx\
on public.notification_deliveries(status);\
\
create index notification_deliveries_retry_idx\
on public.notification_deliveries(next_attempt_at);\
```\
\
Never store full sensitive destinations unnecessarily.\
\
For example, display/log:\
\
```text\
+234••••••1234\
```\
\
rather than a full phone number in operational logs.\
\
---\
\
# 27.7 — DELIVERY ATTEMPTS\
\
A single delivery may require several attempts.\
\
Create:\
\
```text id=\"px1o7a\"\
supabase/migrations/073_notification_delivery_attempts.sql\
```\
\
```sql\
create table if not exists public.notification_delivery_attempts (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    delivery_id uuid not null\
        references public.notification_deliveries(id)\
        on delete restrict,\
\
    attempt_number integer not null,\
\
    provider text,\
\
    provider_message_id text,\
\
    status text not null,\
\
    error_code text,\
\
    error_message text,\
\
    started_at timestamptz not null\
        default now(),\
\
    completed_at timestamptz\
);\
\
create unique index notification_attempt_unique\
on public.notification_delivery_attempts(\
    delivery_id,\
    attempt_number\
);\
```\
\
This gives you a proper delivery history rather than simply overwriting the latest attempt.\
\
---\
\
# 27.8 — CUSTOMER NOTIFICATION PREFERENCES\
\
Customers need control over non-essential communications.\
\
Create:\
\
```text id=\"2y6a7v\"\
supabase/migrations/074_notification_preferences.sql\
```\
\
```sql\
create table if not exists public.notification_preferences (\
    customer_id uuid primary key\
        references public.customers(id)\
        on delete cascade,\
\
    email_enabled boolean not null\
        default true,\
\
    sms_enabled boolean not null\
        default true,\
\
    push_enabled boolean not null\
        default true,\
\
    in_app_enabled boolean not null\
        default true,\
\
    marketing_email_enabled boolean not null\
        default false,\
\
    marketing_sms_enabled boolean not null\
        default false,\
\
    marketing_push_enabled boolean not null\
        default false,\
\
    security_alerts_enabled boolean not null\
        default true,\
\
    transaction_alerts_enabled boolean not null\
        default true,\
\
    statement_alerts_enabled boolean not null\
        default true,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
```\
\
---\
\
# 27.9 — CRITICAL DISTINCTION\
\
Not every notification is optional.\
\
For example:\
\
```text\
Marketing message\
→ customer may opt out\
```\
\
but:\
\
```text\
Security alert\
→ should not be treated as ordinary marketing preference\
```\
\
Likewise, important financial transaction notifications may be governed by product, regulatory, or institutional policy.\
\
Therefore don't write:\
\
```ts\
if (!customer.emailEnabled) {\
  return;\
}\
```\
\
for every notification type.\
\
Instead use a policy engine.\
\
---\
\
# 27.10 — NOTIFICATION POLICY\
\
Create:\
\
```text id=\"rj5s2b\"\
src/domain/notifications/policy.ts\
```\
\
```ts\
export type NotificationPolicyResult = {\
  required: boolean;\
  allowedChannels: NotificationChannel[];\
};\
\
export interface NotificationPolicy {\
  evaluate(\
    type: NotificationType,\
    customerId: string\
  ): Promise\u003cNotificationPolicyResult\u003e;\
}\
```\
\
Example conceptual policy:\
\
```text\
SECURITY_ALERT\
    ↓\
EMAIL + PUSH + IN_APP\
\
MARKETING\
    ↓\
customer preferences\
\
STATEMENT_AVAILABLE\
    ↓\
IN_APP + configured email\
\
TRANSACTION_ALERT\
    ↓\
configured transaction channels\
```\
\
The exact policy should be configurable.\
\
---\
\
# 27.11 — TEMPLATES\
\
Never hard-code customer-facing messages throughout business services.\
\
Bad:\
\
```ts\
await sendEmail(\
  `Your transfer of ${amount} was completed`\
);\
```\
\
Instead:\
\
```text\
Event\
 ↓\
Template key\
 ↓\
Locale\
 ↓\
Template renderer\
 ↓\
Final message\
```\
\
Create:\
\
```text id=\"p4k0fr\"\
src/domain/notifications/template.ts\
```\
\
```ts\
export type NotificationTemplateKey =\
  | \"transfer.completed\"\
  | \"transfer.failed\"\
  | \"cash.deposit.completed\"\
  | \"cash.withdrawal.completed\"\
  | \"card.transaction\"\
  | \"card.declined\"\
  | \"statement.available\"\
  | \"security.login\"\
  | \"security.new_device\"\
  | \"password.changed\";\
```\
\
---\
\
# 27.12 — TEMPLATE DATABASE\
\
Create:\
\
```text id=\"c7n7hv\"\
supabase/migrations/075_notification_templates.sql\
```\
\
```sql\
create table if not exists public.notification_templates (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    template_key text not null,\
\
    locale text not null,\
\
    channel public.notification_channel not null,\
\
    subject text,\
\
    title text,\
\
    body text not null,\
\
    version integer not null\
        default 1,\
\
    is_active boolean not null\
        default true,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    unique(\
        template_key,\
        locale,\
        channel,\
        version\
    )\
);\
\
create index notification_templates_lookup_idx\
on public.notification_templates(\
    template_key,\
    locale,\
    channel,\
    is_active\
);\
```\
\
---\
\
# 27.13 — TEMPLATE VARIABLES\
\
Templates can contain controlled variables:\
\
```text id=\"5y7p5e\"\
{{customer_name}}\
{{amount}}\
{{currency}}\
{{reference}}\
{{transaction_date}}\
{{account_masked}}\
{{support_url}}\
```\
\
Never allow arbitrary template expressions.\
\
Do not support:\
\
```text id=\"zujy9j\"\
{{executeSomething()}}\
```\
\
or unrestricted JavaScript evaluation.\
\
Use a safe variable substitution engine.\
\
---\
\
# 27.14 — TEMPLATE CONTEXT\
\
```ts\
export type NotificationTemplateContext = {\
  customerName?: string;\
  amount?: string;\
  currency?: string;\
  reference?: string;\
  transactionDate?: string;\
  accountMasked?: string;\
  cardMasked?: string;\
  actionUrl?: string;\
};\
```\
\
The renderer should only expose variables explicitly approved for that template.\
\
---\
\
# 27.15 — LOCALIZATION\
\
You already established the localization architecture in earlier phases.\
\
Use:\
\
```text id=\"n3f5fl\"\
template key\
+\
locale\
+\
channel\
```\
\
For example:\
\
```text\
transfer.completed\
en-NG\
EMAIL\
```\
\
and:\
\
```text\
transfer.completed\
fr-FR\
EMAIL\
```\
\
Language and currency remain independent.\
\
A customer might have:\
\
```text\
Language: English\
Locale: en-NG\
Account currency: NGN\
Timezone: Africa/Lagos\
```\
\
---\
\
# 27.16 — FALLBACK\
\
If:\
\
```text\
en-NG\
```\
\
is unavailable:\
\
```text\
en\
```\
\
can be used.\
\
Then:\
\
```text\
default locale\
```\
\
if appropriate.\
\
Do not silently send a notification containing an unresolved template key.\
\
Bad:\
\
```text\
Hello {{customer_name}}, {{transfer_status}}\
```\
\
Production behavior:\
\
```text\
template rendering failure\
→ delivery failure\
→ alert\
```\
\
---\
\
# 27.17 — PROVIDER ABSTRACTION\
\
Email:\
\
```text id=\"2cz5ha\"\
src/integrations/notifications/email-provider.ts\
```\
\
```ts\
export interface EmailProvider {\
  sendEmail(\
    request: SendEmailRequest\
  ): Promise\u003cSendEmailResult\u003e;\
}\
```\
\
SMS:\
\
```ts\
export interface SmsProvider {\
  sendSms(\
    request: SendSmsRequest\
  ): Promise\u003cSendSmsResult\u003e;\
}\
```\
\
Push:\
\
```ts\
export interface PushProvider {\
  sendPush(\
    request: SendPushRequest\
  ): Promise\u003cSendPushResult\u003e;\
}\
```\
\
This prevents the application from becoming coupled to one provider.\
\
---\
\
# 27.18 — EMAIL REQUEST\
\
```ts\
export type SendEmailRequest = {\
  to: string;\
  subject: string;\
  html?: string;\
  text?: string;\
  idempotencyKey: string;\
};\
```\
\
Provider result:\
\
```ts\
export type SendEmailResult = {\
  provider: string;\
  providerMessageId?: string;\
  accepted: boolean;\
};\
```\
\
---\
\
# 27.19 — SMS REQUEST\
\
```ts\
export type SendSmsRequest = {\
  to: string;\
  message: string;\
  idempotencyKey: string;\
};\
```\
\
Do not place sensitive financial details into SMS unless explicitly required by the notification policy.\
\
For example, prefer:\
\
```text\
Your World Bank card was used. Sign in to review the transaction.\
```\
\
over unnecessarily exposing account information.\
\
---\
\
# 27.20 — PUSH TOKENS\
\
Create:\
\
```text id=\"5a2q1b\"\
supabase/migrations/076_push_devices.sql\
```\
\
```sql\
create table if not exists public.push_devices (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete cascade,\
\
    platform text not null,\
\
    provider text not null,\
\
    device_token text not null,\
\
    device_id text,\
\
    app_version text,\
\
    status text not null\
        default 'ACTIVE',\
\
    last_seen_at timestamptz,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
\
create unique index push_devices_token_idx\
on public.push_devices(device_token);\
```\
\
Device tokens should be treated as sensitive credentials.\
\
Do not log them in ordinary application logs.\
\
---\
\
# 27.21 — IN-APP NOTIFICATIONS\
\
The notification center reads:\
\
```text id=\"c9q9yw\"\
notifications\
```\
\
with:\
\
```text\
customer_id\
+\
created_at\
+\
read_at\
```\
\
Unread count:\
\
```sql\
select count(*)\
from public.notifications\
where customer_id = $1\
  and read_at is null;\
```\
\
For scale, you can later add a cached unread counter, but the database remains authoritative.\
\
---\
\
# 27.22 — NOTIFICATION SERVICE\
\
Create:\
\
```text id=\"j6n8fy\"\
src/services/notifications/notification-service.ts\
```\
\
```ts\
export type CreateNotificationRequest = {\
  customerId: string;\
  type: NotificationType;\
  priority?: NotificationPriority;\
\
  referenceType?: string;\
  referenceId?: string;\
\
  templateKey: NotificationTemplateKey;\
\
  context: NotificationTemplateContext;\
};\
\
export interface NotificationService {\
  createNotification(\
    request: CreateNotificationRequest\
  ): Promise\u003c{\
    notificationId: string;\
  }\u003e;\
}\
```\
\
This service creates the notification intent.\
\
It should not assume email/SMS succeeded.\
\
---\
\
# 27.23 — DISPATCHER\
\
Create:\
\
```text id=\"0xjsb5\"\
src/services/notifications/notification-dispatcher.ts\
```\
\
```ts\
export interface NotificationDispatcher {\
  dispatch(\
    notificationId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Process:\
\
```text\
Notification\
 ↓\
Policy\
 ↓\
Preferences\
 ↓\
Template\
 ↓\
Create delivery records\
 ↓\
Dispatch channel\
```\
\
---\
\
# 27.24 — EVENT-DRIVEN NOTIFICATION\
\
Example:\
\
```text id=\"qv1fpg\"\
Transfer Completed\
       ↓\
financial event\
       ↓\
outbox event\
       ↓\
notification worker\
       ↓\
template:\
transfer.completed\
       ↓\
email\
push\
in-app\
```\
\
The transfer application service should **not** wait for an email provider.\
\
---\
\
# 27.25 — OUTBOX EVENT\
\
Example:\
\
```ts\
await outbox.publish({\
  type: \"TRANSFER_COMPLETED\",\
  aggregateType: \"TRANSFER\",\
  aggregateId: transfer.id,\
  reference: transfer.reference,\
  occurredAt: new Date(),\
  customerId: transfer.customerId,\
  metadata: {\
    amount: transfer.amount.toString(),\
    currency: transfer.currency\
  }\
});\
```\
\
Then the notification worker consumes that event.\
\
---\
\
# 27.26 — NOTIFICATION WORKER\
\
Create:\
\
```text id=\"xv7p4m\"\
src/server/workers/notification-worker.ts\
```\
\
Conceptual flow:\
\
```text\
claim event\
 ↓\
identify notification type\
 ↓\
create notification\
 ↓\
evaluate policy\
 ↓\
resolve preferences\
 ↓\
create delivery records\
 ↓\
dispatch\
 ↓\
record result\
 ↓\
retry if appropriate\
```\
\
Use the same job leasing / `FOR UPDATE SKIP LOCKED` strategy established for other workers.\
\
---\
\
# 27.27 — RETRY STRATEGY\
\
Not every failure should be retried.\
\
Retryable:\
\
```text\
NETWORK_TIMEOUT\
PROVIDER_TEMPORARY_FAILURE\
RATE_LIMITED\
PROVIDER_UNAVAILABLE\
```\
\
Usually not retryable:\
\
```text\
INVALID_DESTINATION\
INVALID_TEMPLATE\
UNSUBSCRIBED_MARKETING_CHANNEL\
PERMANENT_PROVIDER_REJECTION\
```\
\
Use exponential backoff:\
\
```text\
Attempt 1 → 30 seconds\
Attempt 2 → 2 minutes\
Attempt 3 → 10 minutes\
Attempt 4 → 30 minutes\
Attempt 5 → dead letter\
```\
\
Exact timing should be configurable.\
\
---\
\
# 27.28 — DEAD LETTER\
\
After retry exhaustion:\
\
```text id=\"ij68to\"\
FAILED\
  ↓\
DEAD_LETTER\
```\
\
Add:\
\
```text id=\"6gq5ir\"\
src/server/workers/dead-letter/\
```\
\
Operations staff should be able to inspect:\
\
```text\
notification\
provider\
attempts\
last error\
customer\
reference\
```\
\
but should not be able to casually resend sensitive security messages.\
\
---\
\
# 27.29 — SECURITY NOTIFICATIONS\
\
Security events deserve dedicated handling.\
\
Examples:\
\
```text id=\"g8uxxg\"\
New login\
New device\
Password changed\
MFA changed\
Beneficiary added\
Beneficiary modified\
Transfer initiated\
Suspicious activity\
Account locked\
```\
\
A security notification may use multiple channels:\
\
```text\
IN_APP\
+\
EMAIL\
+\
PUSH\
```\
\
depending on policy.\
\
---\
\
# 27.30 — LOGIN ALERT\
\
Example:\
\
```text id=\"7gk6gr\"\
New sign-in to your World Bank account\
\
Time:\
22 September 2026, 10:42 AM\
\
Device:\
iPhone\
\
Location:\
Approximate location only\
\
If this wasn't you, secure your account immediately.\
```\
\
Do not expose precise location unnecessarily.\
\
---\
\
# 27.31 — CARD ALERT\
\
Card transaction:\
\
```text id=\"6ct5yq\"\
World Bank card transaction\
\
Amount:\
₦25,000\
\
Merchant:\
Example Merchant\
\
Card:\
•••• 4821\
\
Date:\
22 September 2026\
\
Sign in to review if you don't recognize this transaction.\
```\
\
The system should not send raw PAN.\
\
---\
\
# 27.32 — TRANSFER ALERT\
\
```text id=\"n90fzi\"\
Transfer completed\
\
Amount:\
₦50,000\
\
Reference:\
WB-TRF-2026-000123\
\
Status:\
Completed\
\
Account:\
•••• 4821\
```\
\
Again, only intentionally permitted fields should be exposed.\
\
---\
\
# 27.33 — CASH DEPOSIT ALERT\
\
From 
