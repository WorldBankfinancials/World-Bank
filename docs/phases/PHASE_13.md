# PHASE 13 — OPERATIONS CONTROL CENTER

PHASE 13 — OPERATIONS CONTROL CENTER\
\
This is the internal operating system for **World Bank**. The customer dashboard handles what customers see and initiate; the Operations Center handles what bank staff monitor, review, approve, investigate, reconcile, escalate, and resolve.\
\
---\
\
## 13.1 Operations feature\
\
```text id=\"8r3kz1\"\
src/features/operations/\
├── components/\
│   ├── operations-dashboard.tsx\
│   ├── operations-kpi-grid.tsx\
│   ├── operations-queue.tsx\
│   ├── queue-card.tsx\
│   ├── queue-filters.tsx\
│   ├── queue-search.tsx\
│   ├── queue-item-details.tsx\
│   ├── operational-timeline.tsx\
│   ├── exception-card.tsx\
│   ├── exception-details.tsx\
│   ├── approval-panel.tsx\
│   ├── escalation-panel.tsx\
│   ├── hold-management.tsx\
│   ├── restriction-panel.tsx\
│   ├── provider-health.tsx\
│   ├── job-health.tsx\
│   └── incident-summary.tsx\
│\
├── actions/\
│   ├── assign-queue-item.ts\
│   ├── claim-queue-item.ts\
│   ├── release-queue-item.ts\
│   ├── escalate-item.ts\
│   ├── resolve-item.ts\
│   ├── reject-item.ts\
│   ├── place-hold.ts\
│   ├── release-hold.ts\
│   ├── restrict-account.ts\
│   └── remove-restriction.ts\
│\
├── queries/\
│   ├── get-operations-dashboard.ts\
│   ├── get-queues.ts\
│   ├── get-queue-item.ts\
│   ├── get-exceptions.ts\
│   ├── get-escalations.ts\
│   ├── get-provider-health.ts\
│   └── get-job-health.ts\
│\
├── services/\
│   ├── operations-service.ts\
│   ├── queue-service.ts\
│   ├── exception-service.ts\
│   ├── escalation-service.ts\
│   ├── hold-service.ts\
│   ├── restriction-service.ts\
│   └── operations-audit-service.ts\
│\
├── repositories/\
│   ├── operations-repository.ts\
│   ├── queue-repository.ts\
│   ├── exception-repository.ts\
│   └── escalation-repository.ts\
│\
├── workflows/\
│   ├── transaction-review.ts\
│   ├── payment-review.ts\
│   ├── transfer-review.ts\
│   ├── fraud-review.ts\
│   ├── kyc-review.ts\
│   ├── aml-review.ts\
│   ├── reconciliation-review.ts\
│   └── settlement-review.ts\
│\
├── schemas/\
└── types/\
```\
\
---\
\
# 13.2 Operations routes\
\
Expand the admin application:\
\
```text id=\"q8k0md\"\
src/app/admin/operations/\
├── page.tsx\
├── layout.tsx\
├── loading.tsx\
├── error.tsx\
│\
├── dashboard/\
├── queues/\
│   ├── page.tsx\
│   ├── transactions/\
│   ├── transfers/\
│   ├── payments/\
│   ├── cards/\
│   ├── withdrawals/\
│   ├── deposits/\
│   ├── bulk-payments/\
│   ├── payroll/\
│   └── investments/\
│\
├── manual-review/\
│   ├── page.tsx\
│   ├── pending/\
│   ├── assigned/\
│   ├── escalated/\
│   └── completed/\
│\
├── approvals/\
│   ├── page.tsx\
│   ├── pending/\
│   ├── approved/\
│   └── rejected/\
│\
├── exceptions/\
│   ├── page.tsx\
│   ├── open/\
│   ├── investigating/\
│   ├── resolved/\
│   └── archived/\
│\
├── holds/\
│   ├── page.tsx\
│   ├── active/\
│   ├── expiring/\
│   └── released/\
│\
├── restrictions/\
│   ├── page.tsx\
│   ├── accounts/\
│   ├── customers/\
│   ├── beneficiaries/\
│   ├── cards/\
│   └── devices/\
│\
├── escalations/\
│   ├── page.tsx\
│   ├── urgent/\
│   ├── overdue/\
│   └── resolved/\
│\
├── providers/\
│   ├── page.tsx\
│   ├── health/\
│   ├── incidents/\
│   └── performance/\
│\
├── jobs/\
│   ├── page.tsx\
│   ├── pending/\
│   ├── running/\
│   ├── failed/\
│   ├── retrying/\
│   └── dead-letter/\
│\
└── incidents/\
    ├── page.tsx\
    ├── active/\
    ├── investigating/\
    ├── resolved/\
    └── postmortems/\
```\
\
---\
\
# 13.3 Operations database\
\
Add:\
\
```text id=\"3j6tqv\"\
supabase/schemas/\
├── 410_operations.sql\
├── 411_operation_queues.sql\
├── 412_operation_queue_items.sql\
├── 413_operation_assignments.sql\
├── 414_operation_exceptions.sql\
├── 415_operation_escalations.sql\
├── 416_operation_holds.sql\
├── 417_operation_restrictions.sql\
├── 418_operation_incidents.sql\
└── 419_operation_notes.sql\
```\
\
Core tables:\
\
```text id=\"0g9n4s\"\
operation_queues\
operation_queue_items\
operation_assignments\
operation_exceptions\
operation_exception_events\
operation_escalations\
operation_holds\
operation_restrictions\
operation_notes\
operation_incidents\
operation_incident_events\
```\
\
---\
\
# 13.4 Queue architecture\
\
Every operational queue should have a standard model.\
\
```text id=\"l5k0g3\"\
operation_queues\
────────────────────────────\
id\
queue_code\
name\
department\
priority\
status\
sla_minutes\
created_at\
updated_at\
```\
\
Queue item:\
\
```text id=\"b6f4g1\"\
operation_queue_items\
────────────────────────────\
id\
queue_id\
resource_type\
resource_id\
priority\
status\
assigned_to\
created_at\
claimed_at\
due_at\
completed_at\
```\
\
Possible states:\
\
```text id=\"2yl2cp\"\
PENDING\
ASSIGNED\
IN_PROGRESS\
WAITING\
ESCALATED\
COMPLETED\
REJECTED\
CANCELLED\
```\
\
---\
\
# 13.5 Automatic queue routing\
\
Do not make staff manually search every operation.\
\
The system should route work automatically.\
\
Example:\
\
```text id=\"o5xx9u\"\
Transaction\
↓\
Risk Engine\
↓\
Risk decision = REVIEW\
↓\
Create operation queue item\
↓\
Determine department\
↓\
Determine priority\
↓\
Determine SLA\
↓\
Assign queue\
```\
\
Example routing:\
\
```text id=\"i0t3fa\"\
KYC issue\
→ KYC Queue\
\
Suspicious transaction\
→ Fraud Queue\
\
Sanctions match\
→ Compliance Queue\
\
Payment provider failure\
→ Payments Operations\
\
Ledger mismatch\
→ Finance/Reconciliation\
\
Customer complaint\
→ Complaints Queue\
```\
\
---\
\
# 13.6 Priority system\
\
Use explicit priority values:\
\
```text id=\"h0m7ws\"\
LOW\
NORMAL\
HIGH\
URGENT\
CRITICAL\
```\
\
Do not let the UI alone determine priority.\
\
A server-side policy can calculate it from:\
\
```text id=\"7xv8r4\"\
Customer impact\
Amount\
Risk\
Regulatory deadline\
SLA\
Provider outage\
Fraud severity\
Age of case\
```\
\
---\
\
# 13.7 SLA management\
\
Every queue can have an SLA.\
\
Example:\
\
```text id=\"8c2a5m\"\
KYC review\
→ 24 hours\
\
Fraud alert\
→ 30 minutes\
\
Critical payment failure\
→ 15 minutes\
\
Customer complaint\
→ configured regulatory/service deadline\
```\
\
Store:\
\
```text id=\"o8lyb7\"\
created_at\
due_at\
first_response_at\
resolved_at\
sla_status\
```\
\
SLA states:\
\
```text id=\"4v9c4n\"\
ON_TRACK\
WARNING\
BREACHED\
RESOLVED\
```\
\
---\
\
# 13.8 Assignment system\
\
Staff should be able to:\
\
```text id=\"6mmf7b\"\
Claim\
Assign\
Reassign\
Release\
Escalate\
Resolve\
```\
\
But every action becomes an audit event.\
\
Example:\
\
```text id=\"x2a0ra\"\
Staff A\
↓\
Claims case\
↓\
Audit event\
↓\
Staff A investigates\
↓\
Transfers case to Staff B\
↓\
Audit event\
```\
\
Never silently change:\
\
```text\
assigned_to\
```\
\
without history.\
\
---\
\
# 13.9 Exception Management\
\
Financial systems inevitably encounter exceptions.\
\
Examples:\
\
```text id=\"1tqk1h\"\
Provider accepted payment\
but callback missing\
\
Ledger posted\
but settlement missing\
\
Settlement received\
but transaction unmatched\
\
Customer debited\
but provider rejected\
\
Provider says completed\
but internal status says pending\
\
Duplicate webhook\
\
Duplicate payment attempt\
\
Currency mismatch\
\
Balance mismatch\
\
Failed scheduled payment\
```\
\
Create:\
\
```text id=\"j4v2dn\"\
src/features/exceptions/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── workflows/\
└── types/\
```\
\
---\
\
# 13.10 Exception lifecycle\
\
```text id=\"f1w7kk\"\
DETECTED\
↓\
OPEN\
↓\
ASSIGNED\
↓\
INVESTIGATING\
↓\
WAITING_EXTERNAL\
↓\
RESOLUTION_PENDING\
↓\
RESOLVED\
↓\
VERIFIED\
↓\
CLOSED\
```\
\
An exception should contain:\
\
```text id=\"r0l9z4\"\
exception_type\
severity\
resource_type\
resource_id\
detected_at\
assigned_to\
root_cause\
resolution\
resolved_at\
verified_by\
```\
\
---\
\
# 13.11 Manual financial adjustments\
\
This needs particularly strong controls.\
\
Never allow:\
\
```text id=\"0k5g8e\"\
Admin clicks:\
\"Set balance to ₦5,000,000\"\
```\
\
Instead:\
\
```text id=\"e8w6t3\"\
Adjustment Request\
↓\
Reason required\
↓\
Evidence required\
↓\
Permission check\
↓\
Amount validation\
↓\
Approval\
↓\
Ledger adjustment journal\
↓\
Audit\
↓\
Reconciliation\
```\
\
The balance changes because of a valid ledger event, not because someone directly edits a balance column.\
\
---\
\
# 13.12 Hold management\
\
Operations staff may need to place or release holds.\
\
Examples:\
\
```text id=\"s8u9s7\"\
Fraud investigation\
Legal requirement\
Pending settlement\
Dispute\
Chargeback\
Loan security\
Operational correction\
```\
\
Create:\
\
```text id=\"p0n2xa\"\
operation_holds\
────────────────────────\
id\
account_id\
amount\
currency\
hold_type\
reason\
status\
created_by\
approved_by\
expires_at\
released_at\
```\
\
Lifecycle:\
\
```text id=\"a6v6w7\"\
REQUESTED\
↓\
APPROVED\
↓\
ACTIVE\
↓\
PARTIALLY_RELEASED\
↓\
RELEASED\
```\
\
---\
\
# 13.13 Account Restrictions\
\
Separate restrictions from holds.\
\
A hold affects funds.\
\
A restriction affects what an account/customer can do.\
\
Examples:\
\
```text id=\"r0q2l7\"\
NO_WITHDRAWALS\
NO_TRANSFERS\
NO_CARD_TRANSACTIONS\
NO_BENEFICIARY_ADDITIONS\
NO_INTERNATIONAL_PAYMENTS\
NO_CREDIT\
FULL_RESTRICTION\
```\
\
Database:\
\
```text id=\"3d6v0m\"\
operation_restrictions\
────────────────────────\
id\
subject_type\
subject_id\
restriction_type\
reason\
severity\
status\
created_by\
approved_by\
expires_at\
released_at\
```\
\
---\
\
# 13.14 Provider Health\
\
World Bank will eventually depend on multiple external systems:\
\
```text id=\"8k3n4s\"\
Payment Provider\
Transfer Provider\
Card Processor\
SMS Provider\
Email Provider\
KYC Provider\
Sanctions Provider\
Investment Provider\
FX Provider\
Open Banking Provider\
```\
\
Create:\
\
```text id=\"4e7t0z\"\
src/features/provider-health/\
├── components/\
├── queries/\
├── services/\
├── repositories/\
└── types/\
```\
\
Monitor:\
\
```text id=\"3j0f3z\"\
availability\
latency\
error_rate\
timeout_rate\
success_rate\
last_success\
last_failure\
```\
\
---\
\
# 13.15 Provider circuit breaker\
\
For unstable external providers:\
\
```text id=\"g2h1v9\"\
NORMAL\
↓\
Failure threshold reached\
↓\
OPEN\
↓\
Stop sending new requests\
↓\
Wait\
↓\
HALF_OPEN\
↓\
Test request\
↓\
Success\
→ CLOSED\
\
Failure\
→ OPEN\
```\
\
This prevents an external outage from cascading through World Bank.\
\
---\
\
# 13.16 Job Control Center\
\
We already created:\
\
```text\
job_queue\
job_attempts\
job_failures\
job_locks\
dead_letter_events\
retry_records\
```\
\
Now expose operational controls:\
\
```text id=\"f8w0pm\"\
admin/operations/jobs/\
├── page.tsx\
├── pending/\
├── running/\
├── failed/\
├── retrying/\
├── dead-letter/\
└── [jobId]/\
```\
\
Staff should see:\
\
```text id=\"j7kq6s\"\
Job\
Status\
Attempts\
Last Error\
Created\
Started\
Completed\
Next Retry\
Worker\
```\
\
---\
\
# 13.17 Retry policy\
\
Not every failure should be retried.\
\
Example:\
\
```text id=\"5q4y9h\"\
NETWORK_TIMEOUT\
→ retry\
\
TEMPORARY_PROVIDER_ERROR\
→ retry\
\
RATE_LIMITED\
→ delayed retry\
\
VALIDATION_ERROR\
→ do not retry\
\
INSUFFICIENT_FUNDS\
→ normally do not retry automatically\
\
ACCOUNT_BLOCKED\
→ do not retry\
\
INVALID_BENEFICIARY\
→ do not retry\
```\
\
Use explicit retry classification.\
\
---\
\
# 13.18 Dead Letter Queue\
\
After maximum retries:\
\
```text id=\"u5z1ke\"\
JOB\
↓\
ATTEMPT 1\
↓\
FAIL\
↓\
ATTEMPT 2\
↓\
FAIL\
↓\
ATTEMPT 3\
↓\
FAIL\
↓\
DEAD LETTER\
```\
\
Dead-letter items require investigation rather than silently disappearing.\
\
---\
\
# 13.19 Incident Management\
\
Now add:\
\
```text id=\"w7h4s2\"\
src/features/incidents/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── workflows/\
└── types/\
```\
\
Database:\
\
```text id=\"m3x8wp\"\
operation_incidents\
operation_incident_events\
operation_incident_services\
operation_incident_updates\
operation_incident_resolutions\
```\
\
Incident states:\
\
```text id=\"e4v2zn\"\
DETECTED\
↓\
ACKNOWLEDGED\
↓\
INVESTIGATING\
↓\
MITIGATING\
↓\
MONITORING\
↓\
RESOLVED\
↓\
CLOSED\
```\
\
Severity:\
\
```text id=\"g6w9tq\"\
SEV_1\
SEV_2\
SEV_3\
SEV_4\
```\
\
Examples:\
\
```text id=\"w8h5x2\"\
SEV_1\
Major payment outage\
\
SEV_2\
Major provider degradation\
\
SEV_3\
Limited feature outage\
\
SEV_4\
Minor operational issue\
```\
\
---\
\
# 13.20 Incident dashboard\
\
```text id=\"0q3v7n\"\
admin/operations/incidents/\
├── page.tsx\
├── active/\
├── investigating/\
├── monitoring/\
├── resolved/\
├── postmortems/\
└── [incidentId]/\
    ├── page.tsx\
    ├── timeline/\
    ├── services/\
    ├── updates/\
    ├── actions/\
    └── postmortem/\
```\
\
---\
\
# 13.21 Operational dashboard\
\
The main dashboard can now show:\
\
```text id=\"7u9h4e\"\
┌───────────────────────────────────────────────────────┐\
│ WORLD BANK OPERATIONS CENTER                           │\
├───────────────────────────────────────────────────────┤\
│ Transactions today       184,291                      │\
│ Payments today            92,441                      │\
│ Transfers today           38,201                      │\
│ Pending reviews               184                     │\
│ Open exceptions                27                     │\
│ Active incidents                1                     │\
│ Failed jobs                    12                     │\
│ SLA breaches                    4                     │\
├───────────────────────────────────────────────────────┤\
│ QUEUES                                                │\
│ Fraud Review                 18                       │\
│ KYC Review                   42                       │\
│ AML Review                    7                       │\
│ Payment Operations            9                       │\
│ Reconciliation                5                       │\
│ Complaints                   13                       │\
├───────────────────────────────────────────────────────┤\
│ PROVIDER HEALTH                                       │\
│ Payments                     Operational              │\
│ Transfers                    Operational              │\
│ Cards                        Operational              │\
│ KYC                          Degraded                 │\
└───────────────────────────────────────────────────────┘\
```\
\
---\
\
# 13.22 Unified operational timeline\
\
One of the most useful features should be the ability to open any financial object and see its entire history.\
\
For example:\
\
```text id=\"j7n8f2\"\
TRANSFER #TRX-982731\
────────────────────────────\
\
10:02:11\
Transfer created\
\
10:02:12\
Authentication completed\
\
10:02:12\
Risk assessment → ALLOW\
\
10:02:13\
Ledger journal created\
\
10:02:13\
Provider request submitted\
\
10:02:15\
Provider accepted\
\
10:02:16\
Transfer completed\
\
10:02:17\
Customer notification sent\
\
10:02:19\
Settlement recorded\
```\
\
This should combine:\
\
```text\
transaction events\
ledger events\
risk events\
provider events\
audit events\
notification events\
settlement events\
```\
\
without modifying the underlying source records.\
\
---\
\
# 13.23 Global Case Number\
\
For operational support, introduce a universal case/reference system.\
\
Example:\
\
```text id=\"m2f4k6\"\
WB-CASE-2026-00001842\
```\
\
This can point to:\
\
```text\
Support Case\
Fraud Case\
AML Case\
KYC Case\
Complaint\
Dispute\
Operational Exception\
Incident\
```\
\
Database:\
\
```text id=\"p6d9sw\"\
case_references\
────────────────────\
id\
reference_number\
case_type\
case_id\
created_at\
```\
\
This gives staff and customers a consistent reference number.\
\
---\
\
# 13.24 Operational notes\
\
Staff need internal notes.\
\
```text id=\"4x6r2h\"\
operation_notes\
────────────────────\
id\
resource_type\
resource_id\
author_id\
note\
visibility\
created_at\
```\
\
Visibility:\
\
```text\
INTERNAL\
RESTRICTED\
COMPLIANCE_ONLY\
FRAUD_ONLY\
```\
\
These must **never accidentally appear in the customer dashboard or customer chat**.\
\
---\
\
# 13.25 Operational permissions\
\
Add:\
\
```text id=\"j1p4d6\"\
operations.dashboard.read\
\
operations.queue.read\
operations.queue.claim\
operations.queue.assign\
operations.queue.reassign\
\
operations.review.read\
operations.review.approve\
operations.review.reject\
\
operations.exception.read\
operations.exception.update\
operations.exception.resolve\
\
operations.hold.read\
operations.hold.create\
operations.hold.release\
\
operations.restriction.read\
operations.restriction.create\
operations.restriction.release\
\
operations.provider.read\
operations.provider.manage\
\
operations.jobs.read\
operations.jobs.retry\
\
operations.incident.read\
operations.incident.create\
operations.incident.update\
operations.incident.resolve\
```\
\
High-risk permissions should be separately controlled.\
\
---\
\
# 13.26 Updated architecture\
\
We now have:\
\
```text id=\"8p2c6r\"\
                    WORLD BANK\
                       │\
        ┌──────────────┴──────────────┐\
        │                             │\
   CUSTOMER SIDE                 BANK SIDE\
        │                             │\
        ▼                             ▼\
 Personal Banking              Operations Center\
 Business Banking              Risk Operations\
 Payments                       KYC Operations\
 Transfers                      AML Operations\
 Cards                          Fraud Operations\
 Loans                          Finance Operations\
 Investments                    Reconciliation\
 Support                        Settlement\
 Open Banking                   Compliance\
        │                             │\
        └──────────────┬──────────────┘\
                       ▼\
                 CORE BANKING\
                       │\
          ┌────────────┼────────────┐\
          ▼            ▼            ▼\
       Ledger       Database      Events\
          │            │            │\
          └────────────┼────────────┘\
                       ▼\
                External Providers\
```\
\
---\
\
# 
