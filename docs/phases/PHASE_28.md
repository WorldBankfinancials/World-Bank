# PHASE 28 — CUSTOMER SUPPORT + CASE MANAGEMENT + COMPLAINTS + DISPUTES

PHASE 28 — CUSTOMER SUPPORT + CASE MANAGEMENT + COMPLAINTS + DISPUTES\
\
This phase turns the existing **support/live-chat system** into a formal banking-grade **case management, complaints, disputes, escalation, evidence, SLA, and resolution platform**.\
\
The important distinction is:\
\
```text\
LIVE CHAT\
    ↓\
Customer interaction\
    ↓\
CASE\
    ├── General Support\
    ├── Complaint\
    ├── Financial Dispute\
    ├── Fraud Case\
    ├── Card Dispute\
    ├── Transfer Dispute\
    ├── Payment Dispute\
    ├── Account Restriction Case\
    ├── KYC Case\
    └── Other Investigation\
```\
\
A chat is a communication channel.\
\
A **case is an operational/legal record of work that must be tracked to resolution**.\
\
---\
\
# 28.1 — PHASE OBJECTIVES\
\
The completed system should support:\
\
- customer support cases\
- complaints\
- financial disputes\
- card disputes\
- transfer disputes\
- payment disputes\
- fraud-related cases\
- account restriction cases\
- KYC-related cases\
- case assignment\
- departments\
- staff ownership\
- queues\
- priority\
- SLA timers\
- escalation\
- internal notes\
- customer-visible messages\
- evidence\
- documents\
- secure attachments\
- case events\
- investigation steps\
- resolution\
- rejection\
- reopening\
- appeals\
- refunds\
- reversals\
- compensation\
- audit trails\
- customer notifications\
- management reporting\
\
The architecture becomes:\
\
```text\
CUSTOMER\
   │\
   ├── Chat\
   ├── Email\
   ├── Phone\
   ├── Branch\
   ├── App\
   └── Web\
        │\
        ▼\
   SUPPORT INTERACTION\
        │\
        ▼\
   CASE CREATION\
        │\
        ├── CASE TYPE\
        ├── PRIORITY\
        ├── SLA\
        ├── CUSTOMER\
        ├── ACCOUNT\
        ├── TRANSACTION\
        └── RELATED OBJECT\
        │\
        ▼\
     CASE QUEUE\
        │\
        ▼\
     ASSIGNMENT\
        │\
        ▼\
    INVESTIGATION\
        │\
        ├── Evidence\
        ├── Internal notes\
        ├── Customer communication\
        ├── Provider inquiry\
        ├── Financial review\
        └── Compliance review\
        │\
        ▼\
      DECISION\
        │\
        ├── RESOLVED\
        ├── REJECTED\
        ├── REFUNDED\
        ├── REVERSED\
        ├── ESCALATED\
        └── APPEAL\
        │\
        ▼\
       AUDIT\
        │\
        ▼\
    CUSTOMER NOTIFICATION\
```\
\
---\
\
# 28.2 — FEATURE TREE\
\
Add:\
\
```text\
src/features/case-management/\
├── components/\
│   ├── case-list.tsx\
│   ├── case-details.tsx\
│   ├── case-timeline.tsx\
│   ├── case-status.tsx\
│   ├── case-priority.tsx\
│   ├── case-assignment.tsx\
│   ├── case-sla.tsx\
│   ├── case-notes.tsx\
│   ├── case-messages.tsx\
│   ├── case-evidence.tsx\
│   ├── case-resolution.tsx\
│   ├── case-escalation.tsx\
│   ├── case-related-transactions.tsx\
│   └── case-activity.tsx\
│\
├── actions/\
│   ├── create-case.ts\
│   ├── assign-case.ts\
│   ├── update-case.ts\
│   ├── escalate-case.ts\
│   ├── add-note.ts\
│   ├── add-evidence.ts\
│   ├── resolve-case.ts\
│   ├── reopen-case.ts\
│   ├── appeal-case.ts\
│   └── close-case.ts\
│\
├── queries/\
│   ├── get-case.ts\
│   ├── list-cases.ts\
│   ├── get-case-timeline.ts\
│   ├── get-case-evidence.ts\
│   └── get-case-sla.ts\
│\
├── services/\
│   ├── case-service.ts\
│   ├── case-assignment-service.ts\
│   ├── case-sla-service.ts\
│   ├── case-escalation-service.ts\
│   ├── case-resolution-service.ts\
│   └── case-notification-service.ts\
│\
├── repositories/\
│   ├── case-repository.ts\
│   ├── case-event-repository.ts\
│   └── case-evidence-repository.ts\
│\
├── schemas/\
│   ├── create-case.schema.ts\
│   ├── update-case.schema.ts\
│   ├── resolve-case.schema.ts\
│   └── escalation.schema.ts\
│\
├── workflows/\
│   ├── create-case.workflow.ts\
│   ├── investigate-case.workflow.ts\
│   ├── resolve-case.workflow.ts\
│   └── appeal-case.workflow.ts\
│\
├── types/\
│   └── case.ts\
│\
└── index.ts\
```\
\
Then specialize the business areas:\
\
```text\
src/features/complaints/\
src/features/disputes/\
src/features/fraud-cases/\
src/features/card-disputes/\
src/features/transaction-disputes/\
```\
\
These should use the underlying case-management infrastructure rather than creating completely independent case systems.\
\
---\
\
# 28.3 — CASE DOMAIN MODEL\
\
Create:\
\
```text\
src/domain/cases/\
├── case.ts\
├── case-status.ts\
├── case-type.ts\
├── case-priority.ts\
├── case-source.ts\
├── case-resolution.ts\
├── case-event.ts\
├── case-sla.ts\
├── case-assignment.ts\
└── case-state-machine.ts\
```\
\
## Case types\
\
```ts\
export type CaseType =\
  | \"GENERAL_SUPPORT\"\
  | \"COMPLAINT\"\
  | \"FINANCIAL_DISPUTE\"\
  | \"CARD_DISPUTE\"\
  | \"TRANSFER_DISPUTE\"\
  | \"PAYMENT_DISPUTE\"\
  | \"ATM_DISPUTE\"\
  | \"CASH_DISPUTE\"\
  | \"FRAUD\"\
  | \"ACCOUNT_RESTRICTION\"\
  | \"KYC\"\
  | \"AML\"\
  | \"BENEFICIARY\"\
  | \"LOAN\"\
  | \"INVESTMENT\"\
  | \"CHARGEBACK\"\
  | \"PROVIDER_FAILURE\"\
  | \"OTHER\";\
```\
\
---\
\
# 28.4 — CASE STATUS MACHINE\
\
Use explicit state transitions.\
\
```ts\
export type CaseStatus =\
  | \"OPEN\"\
  | \"ASSIGNED\"\
  | \"IN_PROGRESS\"\
  | \"WAITING_CUSTOMER\"\
  | \"WAITING_PROVIDER\"\
  | \"WAITING_INTERNAL\"\
  | \"ESCALATED\"\
  | \"RESOLUTION_PENDING\"\
  | \"RESOLVED\"\
  | \"REJECTED\"\
  | \"CLOSED\"\
  | \"REOPENED\"\
  | \"APPEALED\";\
```\
\
Example:\
\
```text\
OPEN\
 ↓\
ASSIGNED\
 ↓\
IN_PROGRESS\
 ├── WAITING_CUSTOMER\
 │       ↓\
 │   IN_PROGRESS\
 │\
 ├── WAITING_PROVIDER\
 │       ↓\
 │   IN_PROGRESS\
 │\
 └── ESCALATED\
         ↓\
    IN_PROGRESS\
         ↓\
 RESOLUTION_PENDING\
      ├── RESOLVED\
      └── REJECTED\
           ↓\
         CLOSED\
```\
\
Reopening:\
\
```text\
CLOSED\
  ↓\
REOPENED\
  ↓\
IN_PROGRESS\
```\
\
Appeal:\
\
```text\
RESOLVED\
   ↓\
APPEALED\
   ↓\
SECONDARY_REVIEW\
   ↓\
RESOLVED / REJECTED\
```\
\
Do not allow arbitrary status changes from the UI.\
\
---\
\
# 28.5 — CASE PRIORITY\
\
```ts\
export type CasePriority =\
  | \"LOW\"\
  | \"NORMAL\"\
  | \"HIGH\"\
  | \"URGENT\"\
  | \"CRITICAL\";\
```\
\
Priority should be based on documented rules.\
\
For example:\
\
```text\
LOW\
General informational request\
\
NORMAL\
Ordinary account problem\
\
HIGH\
Financial transaction issue\
\
URGENT\
Potential fraud / significant financial impact\
\
CRITICAL\
Major financial/security incident\
```\
\
The system should not let an ordinary customer-facing component arbitrarily assign `CRITICAL`.\
\
---\
\
# 28.6 — CASE NUMBER\
\
Customers should receive a human-readable reference.\
\
Example:\
\
```text\
WB-CASE-2026-00001842\
```\
\
Database:\
\
```sql\
create sequence if not exists case_number_sequence;\
```\
\
Generate the external identifier transactionally.\
\
Do not use the database UUID as the customer-facing case number.\
\
Keep both:\
\
```text\
id\
----------------\
UUID\
\
case_number\
----------------\
WB-CASE-2026-00001842\
```\
\
---\
\
# 28.7 — CASES TABLE\
\
Create:\
\
```text\
supabase/migrations/077_cases.sql\
```\
\
Example structure:\
\
```sql\
create table public.cases (\
  id uuid primary key default gen_random_uuid(),\
\
  case_number text not null unique,\
\
  customer_id uuid references public.customers(id),\
\
  case_type text not null,\
  status text not null default 'OPEN',\
  priority text not null default 'NORMAL',\
\
  source text not null,\
\
  subject text not null,\
  description text,\
\
  department_id uuid,\
  assigned_staff_id uuid,\
\
  account_id uuid,\
  transaction_id uuid,\
  transfer_id uuid,\
  payment_id uuid,\
  card_id uuid,\
\
  parent_case_id uuid references public.cases(id),\
\
  opened_at timestamptz not null default now(),\
  assigned_at timestamptz,\
  first_response_at timestamptz,\
\
  resolved_at timestamptz,\
  closed_at timestamptz,\
\
  created_by uuid,\
  updated_by uuid,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now(),\
  updated_at timestamptz not null default now()\
);\
```\
\
Important:\
\
Do not put every possible business relationship into JSON.\
\
For frequently queried relationships, use proper columns.\
\
---\
\
# 28.8 — CASE EVENTS\
\
Every important case change needs an event.\
\
```text\
supabase/migrations/078_case_events.sql\
```\
\
```sql\
create table public.case_events (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  event_type text not null,\
\
  actor_type text not null,\
  actor_id uuid,\
\
  previous_status text,\
  new_status text,\
\
  previous_priority text,\
  new_priority text,\
\
  description text,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Events:\
\
```text\
CASE_CREATED\
CASE_ASSIGNED\
CASE_REASSIGNED\
CASE_STATUS_CHANGED\
CASE_PRIORITY_CHANGED\
CASE_ESCALATED\
CASE_DE_ESCALATED\
CASE_NOTE_ADDED\
CASE_MESSAGE_SENT\
CASE_EVIDENCE_ADDED\
CASE_CUSTOMER_CONTACTED\
CASE_PROVIDER_CONTACTED\
CASE_RESOLUTION_PROPOSED\
CASE_RESOLVED\
CASE_REJECTED\
CASE_REOPENED\
CASE_APPEALED\
CASE_CLOSED\
```\
\
This becomes the case timeline.\
\
---\
\
# 28.9 — ASSIGNMENTS\
\
Do not only store `assigned_staff_id`.\
\
You also need assignment history.\
\
```text\
supabase/migrations/079_case_assignments.sql\
```\
\
```sql\
create table public.case_assignments (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  staff_id uuid,\
\
  department_id uuid,\
\
  assigned_by uuid,\
\
  assignment_reason text,\
\
  assigned_at timestamptz not null default now(),\
  ended_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
This answers:\
\
\u003e Who handled this case?\
\
and:\
\
\u003e When was it transferred?\
\
---\
\
# 28.10 — DEPARTMENTS\
\
Use existing staff infrastructure if available.\
\
Typical departments:\
\
```text\
CUSTOMER_SUPPORT\
COMPLAINTS\
CARDS\
PAYMENTS\
TRANSFERS\
FRAUD\
KYC\
AML\
LOANS\
INVESTMENTS\
OPERATIONS\
FINANCE\
TECHNICAL_SUPPORT\
SECURITY\
```\
\
A case can move between departments.\
\
Example:\
\
```text\
Customer Support\
      ↓\
Card Operations\
      ↓\
Fraud\
      ↓\
Customer Support\
```\
\
Each movement should generate an event.\
\
---\
\
# 28.11 — CASE NOTES\
\
Separate internal notes from customer-visible messages.\
\
```text\
supabase/migrations/080_case_notes.sql\
```\
\
```sql\
create table public.case_notes (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  author_staff_id uuid not null,\
\
  note_type text not null,\
\
  content text not null,\
\
  is_internal boolean not null default true,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Types:\
\
```text\
INVESTIGATION\
INTERNAL\
COMPLIANCE\
FINANCE\
FRAUD\
CUSTOMER_CONTACT\
PROVIDER_CONTACT\
RESOLUTION\
SYSTEM\
```\
\
Internal notes must **never** accidentally appear in the customer portal.\
\
---\
\
# 28.12 — CUSTOMER COMMUNICATION\
\
Use the existing messaging/notification architecture.\
\
A case message can be:\
\
```ts\
export type CaseMessageChannel =\
  | \"IN_APP\"\
  | \"EMAIL\"\
  | \"SMS\"\
  | \"PHONE\"\
  | \"CHAT\"\
  | \"BRANCH\";\
```\
\
And:\
\
```ts\
export type CaseMessageVisibility =\
  | \"CUSTOMER_VISIBLE\"\
  | \"INTERNAL\";\
```\
\
Never mix the two.\
\
---\
\
# 28.13 — CASE SLA\
\
This is one of the most important parts.\
\
Create:\
\
```text\
supabase/migrations/081_case_slas.sql\
```\
\
```sql\
create table public.case_slas (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  policy_code text not null,\
\
  first_response_due_at timestamptz,\
  resolution_due_at timestamptz,\
\
  first_response_at timestamptz,\
  resolved_at timestamptz,\
\
  first_response_breached boolean not null default false,\
  resolution_breached boolean not null default false,\
\
  paused_at timestamptz,\
  paused_seconds bigint not null default 0,\
\
  created_at timestamptz not null default now(),\
  updated_at timestamptz not null default now()\
);\
```\
\
SLA is not just:\
\
```text\
created_at + 24 hours\
```\
\
because cases can enter waiting states.\
\
Example:\
\
```text\
OPEN\
 ↓\
IN_PROGRESS\
 ↓\
WAITING_CUSTOMER\
 ↓\
SLA CLOCK PAUSED\
 ↓\
CUSTOMER RESPONDS\
 ↓\
SLA CLOCK RESUMES\
```\
\
Whether a particular waiting state pauses an SLA must come from the policy.\
\
---\
\
# 28.14 — SLA POLICY\
\
Create:\
\
```text\
src/domain/cases/case-sla-policy.ts\
```\
\
```ts\
export interface CaseSlaPolicy {\
  code: string;\
\
  firstResponseMinutes: number;\
\
  resolutionMinutes: number;\
\
  pauseOn: CaseStatus[];\
\
  escalationThresholdMinutes?: number;\
}\
```\
\
Example:\
\
```ts\
export const complaintSlaPolicy: CaseSlaPolicy = {\
  code: \"COMPLAINT_STANDARD\",\
  firstResponseMinutes: 60,\
  resolutionMinutes: 72 * 60,\
  pauseOn: [\"WAITING_CUSTOMER\"],\
  escalationThresholdMinutes: 48 * 60,\
};\
```\
\
Actual production values should come from your applicable service policies and regulatory requirements rather than being hard-coded assumptions.\
\
---\
\
# 28.15 — ESCALATION\
\
Create:\
\
```text\
supabase/migrations/082_case_escalations.sql\
```\
\
```sql\
create table public.case_escalations (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  from_department_id uuid,\
  to_department_id uuid,\
\
  from_staff_id uuid,\
  to_staff_id uuid,\
\
  reason_code text not null,\
  reason text,\
\
  severity text,\
\
  escalated_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  resolved_at timestamptz\
);\
```\
\
Escalation reasons:\
\
```text\
SLA_RISK\
SLA_BREACH\
FINANCIAL_IMPACT\
FRAUD_INDICATOR\
CUSTOMER_VULNERABILITY\
PROVIDER_FAILURE\
COMPLIANCE\
MANAGEMENT_REQUEST\
REPEATED_CONTACT\
COMPLEXITY\
```\
\
---\
\
# 28.16 — EVIDENCE\
\
Cases often require evidence.\
\
Create:\
\
```text\
supabase/migrations/083_case_evidence.sql\
```\
\
```sql\
create table public.case_evidence (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  evidence_type text not null,\
\
  document_id uuid,\
\
  description text,\
\
  submitted_by_type text not null,\
  submitted_by_id uuid,\
\
  verification_status text not null default 'PENDING',\
\
  verified_by uuid,\
  verified_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Types:\
\
```text\
IDENTITY_DOCUMENT\
TRANSACTION_RECEIPT\
BANK_STATEMENT\
CARD_RECEIPT\
ATM_RECEIPT\
SCREENSHOT\
EMAIL\
CHAT_TRANSCRIPT\
PROVIDER_RESPONSE\
CUSTOMER_STATEMENT\
INTERNAL_RECORD\
OTHER\
```\
\
---\
\
# 28.17 — DOCUMENT SECURITY\
\
Case evidence may contain highly sensitive information.\
\
Therefore:\
\
```text\
Browser\
   ↓\
Authenticated upload endpoint\
   ↓\
Authorization\
   ↓\
File validation\
   ↓\
Private object storage\
   ↓\
Metadata database\
```\
\
Never:\
\
```text\
Browser\
   ↓\
public bucket\
```\
\
Files should have:\
\
- private storage\
- short-lived signed URLs\
- access logging\
- MIME validation\
- size limits\
- malware scanning where applicable\
- retention policy\
- deletion policy\
- authorization on every access\
\
---\
\
# 28.18 — FINANCIAL DISPUTES\
\
A dispute should reference the original financial object.\
\
For example:\
\
```text\
CASE\
  │\
  ├── transaction_id\
  ├── payment_id\
  ├── transfer_id\
  └── card_id\
```\
\
Never duplicate the financial transaction itself into the case.\
\
The case is an investigation layer.\
\
The ledger remains authoritative.\
\
---\
\
# 28.19 — DISPUTE DOMAIN\
\
Create:\
\
```text\
src/domain/disputes/\
├── dispute.ts\
├── dispute-type.ts\
├── dispute-status.ts\
├── dispute-reason.ts\
├── dispute-resolution.ts\
└── dispute-state-machine.ts\
```\
\
Statuses:\
\
```ts\
export type DisputeStatus =\
  | \"OPEN\"\
  | \"UNDER_REVIEW\"\
  | \"EVIDENCE_REQUIRED\"\
  | \"WAITING_PROVIDER\"\
  | \"DECISION_PENDING\"\
  | \"UPHELD\"\
  | \"REJECTED\"\
  | \"PARTIALLY_UPHELD\"\
  | \"REFUNDED\"\
  | \"REVERSED\"\
  | \"CLOSED\"\
  | \"APPEALED\";\
```\
\
---\
\
# 28.20 — DISPUTE TABLE\
\
```text\
supabase/migrations/084_disputes.sql\
```\
\
```sql\
create table public.disputes (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  customer_id uuid not null\
    references public.customers(id),\
\
  dispute_type text not null,\
  status text not null default 'OPEN',\
\
  transaction_id uuid,\
  payment_id uuid,\
  transfer_id uuid,\
  card_transaction_id uuid,\
\
  disputed_amount numeric(20,8),\
  currency char(3),\
\
  reason_code text not null,\
\
  customer_statement text,\
\
  decision_code text,\
  decision_reason text,\
\
  resolved_amount numeric(20,8),\
\
  opened_at timestamptz not null default now(),\
  decision_at timestamptz,\
  closed_at timestamptz,\
\
  created_at timestamptz not null default now(),\
  updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 28.21 — DISPUTE EXAMPLE\
\
Suppose a customer says:\
\
\u003e “I don't recognize this card transaction.”\
\
The flow is:\
\
```text\
Customer\
   ↓\
Create dispute\
   ↓\
CASE created\
   ↓\
CARD_DISPUTE\
   ↓\
Validate transaction\
   ↓\
Check card status\
   ↓\
Check authorization\
   ↓\
Check merchant data\
   ↓\
Check authentication\
   ↓\
Fraud analysis\
   ↓\
Provider/card network inquiry\
   ↓\
Evidence\
   ↓\
Decision\
```\
\
Possible outcomes:\
\
```text\
REJECTED\
UPHELD\
PARTIALLY_UPHELD\
REFUNDED\
REVERSED\
```\
\
The original card transaction remains unchanged.\
\
---\
\
# 28.22 — REFUND FROM A DISPUTE\
\
A case resolution should **not directly edit the payment**.\
\
Instead:\
\
```text\
CASE\
 ↓\
Decision: REFUND\
 ↓\
Refund service\
 ↓\
Atomic financial operation\
 ↓\
Ledger\
 ↓\
Transaction state\
 ↓\
Audit\
 ↓\
Outbox\
 ↓\
Customer notification\
```\
\
For example:\
\
```text\
Original:\
\
Debit Customer Deposit     100\
Credit Merchant Settlement 100\
\
Refund:\
\
Debit Merchant Settlement  100\
Credit Customer Deposit    100\
```\
\
The exact accounts depend on the settlement architecture.\
\
---\
\
# 28.23 — CASE RESOLUTION\
\
Create:\
\
```text\
src/domain/cases/case-resolution.ts\
```\
\
```ts\
export type CaseResolutionCode =\
  | \"INFORMATION_PROVIDED\"\
  | \"ISSUE_FIXED\"\
  | \"REFUND\"\
  | \"REVERSAL\"\
  | \"CHARGEBACK\"\
  | \"ACCOUNT_RESTORED\"\
  | \"ACCOUNT_RESTRICTED\"\
  | \"FRAUD_CONFIRMED\"\
  | \"FRAUD_NOT_CONFIRMED\"\
  | \"NO_ERROR_FOUND\"\
  | \"CUSTOMER_REQUESTED_CLOSURE\"\
  | \"DUPLICATE_CASE\"\
  | \"OUTSIDE_SCOPE\"\
  | \"OTHER\";\
```\
\
Resolution record:\
\
```text\
supabase/migrations/085_case_resolutions.sql\
```\
\
```sql\
create table public.case_resolutions (\
  id uuid primary key default gen_random_uuid(),\
\
  case_id uuid not null\
    references public.cases(id),\
\
  resolution_code text not null,\
\
  summary text not null,\
  customer_explanation text,\
\
  financial_action_type text,\
  financial_action_id uuid,\
\
  resolved_by uuid not null,\
\
  resolved_at timestamptz not null default now()\
);\
```\
\
---\
\
# 28.24 — RESOLUTION SAFETY\
\
A support employee should not be able to type:\
\
```text\
\"Refund customer ₦500,000\"\
```\
\
into a case and have money magically move.\
\
Instead:\
\
```text\
Case resolution\
      ↓\
Financial action requested\
      ↓\
Authorization\
      ↓\
Risk controls\
      ↓\
Limits\
      ↓\
Idempotency\
      ↓\
Financial service\
      ↓\
Ledger\
      ↓\
Audit\
```\
\
Support and finance must remain separated.\
\
---\
\
# 28.25 — DUAL CONTROL\
\
For high-value or sensitive actions:\
\
```text\
Agent\
 ↓\
Creates proposed resolution\
 ↓\
Supervisor / authorized officer\
 ↓\
Approves\
 ↓\
Financial service executes\
```\
\
Example:\
\
```text\
CASE-000123\
\
Requested:\
Refund ₦2,500,000\
\
Maker:\
Support Agent A\
\
Checker:\
Operations Manager B\
\
Status:\
PENDING_APPROVAL\
```\
\
The maker cannot approve their own action where policy requires separation.\
\
---\
\
# 28.26 — CASE API ROUTES\
\
Customer routes:\
\
```text\
src/app/api/cases/\
├── route.ts\
├── [caseId]/\
│   ├── route.ts\
│   ├── messages/\
│   │   └── route.ts\
│   ├── evidence/\
│   │   └── route.ts\
│   ├── timeline/\
│   │   └── route.ts\
│   ├── reopen/\
│   │   └── route.ts\
│   └── appeal/\
│       └── route.ts\
```\
\
Admin routes:\
\
```text\
src/app/api/admin/cases/\
├── route.ts\
├── [caseId]/\
│   ├── route.ts\
│   ├── assign/\
│   │   └── route.ts\
│   ├── escalate/\
│   │   └── route.ts\
│   ├── notes/\
│   │   └── route.ts\
│   ├── evidence/\
│   │   └── route.ts\
│   ├── resolve/\
│   │   └── route.ts\
│   ├── reject/\
│   │   └── route.ts\
│   ├── reopen/\
│   │   └── route.ts\
│   └── close/\
│       └── route.ts\
```\
\
Disputes:\
\
```text\
src/app/api/disputes/\
├── route.ts\
├── [disputeId]/\
│   ├── route.ts\
│   ├── evidence/\
│   ├── submit/\
│   ├── appeal/\
│   └── status/\
```\
\
---\
\
# 28.27 — CREATE CASE SERVICE\
\
```ts\
export interface CreateCaseInput {\
  customerId: string;\
  type: CaseType;\
  subject: string;\
  description?: string;\
  source: CaseSource;\
\
  accountId?: string;\
  transactionId?: string;\
  paymentId?: string;\
  transferId?: string;\
  cardId?: string;\
}\
```\
\
Service:\
\
```ts\
export async function createCase(\
  input: CreateCaseInput,\
  actor: CaseActor\
) {\
  // 1. authenticate actor\
  // 2. authorize\
  // 3. validate customer ownership\
  // 4. validate referenced financial object\
  // 5. determine priority\
  // 6. determine department\
  // 7. create case\
  // 8. create SLA\
  // 9. create CASE_CREATED event\
  // 10. create outbox event\
  // 11. return case\
}\
```\
\
---\
\
# 28.28 — CUSTOMER OWNERSHIP\
\
Critical rule:\
\
A customer must never be able to submit a case referencing another customer's transaction.\
\
Bad:\
\
```ts\
POST /api/cases\
\
{\
  \"transactionId\": \"someone-elses-id\"\
}\
```\
\
The server must verify:\
\
```text\
authenticated customer\
        ↓\
customer_id\
        ↓\
transaction ownership\
        ↓\
account ownership\
        ↓\
case creation\
```\
\
Never trust:\
\
```text\
customerId\
```\
\
from the browser.\
\
Use the authenticated identity.\
\
---\
\
# 28.29 — CASE REPOSITORY\
\
```ts\
export interface CaseRepository {\
  create(input: CreateCaseRecord): Promise\u003cCaseRecord\u003e;\
\
  findById(id: string): Promise\u003cCaseRecord | null\u003e;\
\
  findByCaseNumber(\
    caseNumber: string\
  ): Promise\u003cCaseRecord | null\u003e;\
\
  updateStatus(\
    id: string,\
    status: CaseStatus\
  ): Promise\u003cvoid\u003e;\
\
  assign(\
    id: string,\
    staffId: string\
  ): Promise\u003cvoid\u003e;\
\
  list(\
    filter: CaseListFilter\
  ): Promise\u003cCaseRecord[]\u003e;\
}\
```\
\
The domain/application layer should not know that the implementation uses Supabase.\
\
---\
\
# 28.30 — CASE STATE MACHINE\
\
Create:\
\
```text\
src/domain/cases/case-state-machine.ts\
```\
\
```ts\
const transitions: Record\u003c\
  CaseStatus,\
  CaseStatus[]\
\u003e = {\
  OPEN: [\
    \"ASSIGNED\",\
    \"IN_PROGRESS\",\
    \"CLOSED\"\
  ],\
\
  ASSIGNED: [\
    \"IN_PROGRESS\",\
    \"ESCALATED\"\
  ],\
\
  IN_PROGRESS: [\
    \"WAITING_CUSTOMER\",\
    \"WAITING_PROVIDER\",\
    \"WAITING_INTERNAL\",\
    \"ESCALATED\",\
    \"RESOLUTION_PENDING\"\
  ],\
\
  WAITING_CUSTOMER: [\
    \"IN_PROGRESS\",\
    \"CLOSED\"\
  ],\
\
  WAITING_PROVIDER: [\
    \"IN_PROGRESS\",\
    \"ESCALATED\"\
  ],\
\
  WAITING_INTERNAL: [\
    \"IN_PROGRESS\",\
    \"ESCALATED\"\
  ],\
\
  ESCALATED: [\
    \"IN_PROGRESS\",\
    \"RESOLUTION_PENDING\"\
  ],\
\
  RESOLUTION_PENDING: [\
    \"RESOLVED\",\
    \"REJECTED\"\
  ],\
\
  RESOLVED: [\
    \"CLOSED\",\
    \"REOPENED\",\
    \"APPEALED\"\
  ],\
\
  REJECTED: [\
    \"CLOSED\",\
    \"APPEALED\"\
  ],\
\
  REOPENED: [\
    \"IN_PROGRESS\"\
  ],\
\
  APPEALED: [\
    \"IN_PROGRESS\",\
    \"RESOLVED\",\
    \"REJECTED\"\
  ],\
\
  CLOSED: [\
    \"REOPENED\"\
  ]\
};\
```\
\
Do not let the frontend manipulate this object directly.\
\
The server/domain layer owns the transition rules.\
\
---\
\
# 28.31 — COMPLAINTS\
\
Complaints deserve their own business classification.\
\
A complaint can originate from:\
\
```text\
CHAT\
EMAIL\
PHONE\
BRANCH\
WEB\
APP\
SOCIAL\
LETTER\
STAFF\
AUTOMATED\
```\
\
Complaint record:\
\
```text\
case_type = COMPLAINT\
```\
\
Additional fields:\
\
```text\
complaint_category\
complaint_subcategory\
customer_expected_resolution\
regulatory_category\
root_cause\
service_failure\
resolution\
```\
\
---\
\
# 28.32 — COMPLAINT CATEGORIES\
\
Examples:\
\
```text\
ACCOUNT\
CARD\
PAYMENT\
TRANSFER\
ATM\
CASH\
FEES\
INTEREST\
LOAN\
INVESTMENT\
KYC\
SECURITY\
FRAUD\
PRIVACY\
SERVICE_QUALITY\
TECHNICAL\
STAFF_CONDUCT\
OTHER\
```\
\
Keep categories configurable where possible.\
\
---\
\
# 28.33 — COMPLAINT ROOT CAUSE\
\
When resolved, operations should be able to identify:\
\
```text\
CUSTOMER_ERROR\
STAFF_ERROR\
SYSTEM_ERROR\
PROVIDER_ERROR\
PROCESS_FAILURE\
POLICY\
FRAUD\
NO_ERROR_FOUND\
DUPLICATE\
OTHER\
```\
\
This is extremely valuable for operational analytics.\
\
For example:\
\
```text\
1,000 complaints\
        ↓\
300 payment failures\
250 transfer delays\
200 card issues\
150 KYC\
100 other\
```\
\
Then:\
\
```text\
payment failures\
        ↓\
provider timeout\
        ↓\
provider health investigation\
```\
\
Cases become a feedback loop into the banking platform.\
\
---\
\
# 28.34 — CUSTOMER CASE PORTAL\
\
Dashboard:\
\
```text\
/dashboard/support\
```\
\
Display:\
\
```text\
My Cases\
\
WB-CASE-2026-00001842\
Card transaction dispute\
Status: Under review\
\
WB-CASE-2026-00001851\
Transfer issue\
Status: Waiting for information\
```\
\
Case details:\
\
```text\
Case #WB-CASE-2026-00001842\
\
Subject\
Card transaction I don't recognize\
\
Status\
Under review\
\
Opened\
22 September 2026\
\
Messages\
Evidence\
Timeline\
Resolution\
```\
\
Do not expose internal:\
\
- staff notes\
- fraud scores\
- internal risk decisions\
- security rules\
- internal provider credentials\
- investigation-only information\
\
---\
\
# 28.35 — ADMIN CASE DASHBOARD\
\
Create:\
\
```text\
src/app/admin/cases/\
├── page.tsx\
├── queues/\
├── [caseId]/\
├── escalated/\
├── sla/\
├── complaints/\
├── disputes/\
└── reports/\
```\
\
Case list filters:\
\
```text\
Status\
Priority\
Department\
Assigned Staff\
Case Type\
Customer\
Account\
Transaction\
Created Date\
SLA Status\
Escalation\
```\
\
---\
\
# 28.36 — CASE DETAIL PAGE\
\
The admin case page should resemble:\
\
```text\
┌──────────────────────────────────────────────┐\
│ WB-CASE-2026-00001842                        │\
│ Card transaction dispute                     │\
│                                              │\
│ HIGH       IN PROGRESS                       │\
├──────────────────────────────────────────────┤\
│ Customer                                     │\
│ John Doe                                     │\
│                                              │\
│ Related Transaction                          │\
│ TXN-20260922-000124                          │\
├──────────────────────────────────────────────┤\
│ SLA                                          │\
│ First response: Completed                    │\
│ Resolution: 17h 42m remaining                │\
├──────────────────────────────────────────────┤\
│ Timeline                                     │\
│                                              │\
│ 09:20 Case opened                            │\
│ 09:25 Assigned to Card Operations            │\
│ 09:41 Evidence uploaded                      │\
│ 10:10 Provider inquiry submitted             │\
│                                              │\
├──────────────────────────────────────────────┤\
│ Evidence                                     │\
│ [receipt.pdf]                                │\
│ [customer-statement.pdf]                     │\
├──────────────────────────────────────────────┤\
│ Internal Notes                               │\
│ ...                                          │\
├──────────────────────────────────────────────┤\
│ Customer Messages                            │\
│ ...                                          │\
└──────────────────────────────────────────────┘\
```\
\
---\
\
# 28.37 — CASE SEARCH\
\
Do not search only by UUID.\
\
Support:\
\
```text\
case number\
customer name\
customer ID\
email\
phone\
transaction reference\
payment reference\
transfer reference\
card last four\
provider reference\
```\
\
Sensitive searches should be permission-controlled and audited.\
\
---\
\
# 28.38 — AUDIT EVENTS\
\
Add:\
\
```text\
CASE_CREATED\
CASE_VIEWED\
CASE_ASSIGNED\
CASE_REASSIGNED\
CASE_STATUS_CHANGED\
CASE_PRIORITY_CHANGED\
CASE_ESCALATED\
CASE_NOTE_CREATED\
CASE_MESSAGE_SENT\
CASE_EVIDENCE_UPLOADED\
CASE_EVIDENCE_VIEWED\
CASE_EVIDENCE_DOWNLOADED\
CASE_RESOLUTION_CREATED\
CASE_RESOLVED\
CASE_REJECTED\
CASE_REOPENED\
CASE_APPEALED\
CASE_CLOSED\
DISPUTE_CREATED\
DISPUTE_DECISION_MADE\
REFUND_REQUESTED_FROM_CASE\
```\
\
Viewing sensitive evidence should itself be auditable.\
\
---\
\
# 28.39 — RLS\
\
Customer:\
\
```text\
Can read:\
  own cases\
\
Can create:\
  own cases\
\
Can read:\
  own customer-visible messages\
\
Can upload:\
  own evidence\
\
Can reopen:\
  own eligible cases\
\
Cannot:\
  read internal notes\
  read fraud investigation details\
  read other customers' cases\
  change financial records\
  assign staff\
  modify SLA\
  alter case audit events\
```\
\
Staff:\
\
```text\
Can access cases\
only according to:\
\
role\
+\
permission\
+\
department\
+\
case assignment\
+\
data sensitivity\
```\
\
Auditors:\
\
```text\
read-only\
```\
\
---\
\
# 28.40 — IMPORTANT RLS PATTERN\
\
Do not write policies like:\
\
```sql\
using (true)\
```\
\
for cases.\
\
A customer policy should effectively constrain:\
\
```text\
case.customer_id = authenticated_customer_id()\
```\
\
Staff access should be carefully separated from customer access.\
\
For highly privileged operations, use server-side authorization in addition to RLS.\
\
---\
\
# 28.41 — CASE NOTIFICATIONS\
\
Integrate 
