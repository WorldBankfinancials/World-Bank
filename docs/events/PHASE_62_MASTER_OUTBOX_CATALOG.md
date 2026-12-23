PHASE 62 — MASTER EVENT / OUTBOX CATALOG\
\
## STATUS: ARCHITECTURE IN PROGRESS\
\
The central event architecture rule is:\
\
\u003e **A financial state change is committed first; its durable event record is committed atomically with that change; asynchronous consumers process the event afterward.**\
\
This gives World Bank:\
\
```text\
BUSINESS TRANSACTION\
       ↓\
DATABASE TRANSACTION\
       ├── STATE CHANGE\
       ├── LEDGER CHANGE\
       ├── AUDIT EVENT\
       └── OUTBOX EVENT\
                 ↓\
             COMMIT\
                 ↓\
          OUTBOX DISPATCHER\
                 ↓\
          EVENT BUS / QUEUE\
                 ↓\
        ┌────────┼─────────┐\
        ▼        ▼         ▼\
   NOTIFICATION  ANALYTICS  RECONCILIATION\
```\
\
A notification failure therefore cannot undo a completed transfer.\
\
---\
\
# 62.1 — Event categories\
\
Every World Bank event belongs to a controlled category:\
\
```text\
FINANCIAL\
ACCOUNT\
CUSTOMER\
AUTHENTICATION\
SECURITY\
KYC\
KYB\
AML\
FRAUD\
RISK\
PAYMENT\
TRANSFER\
CARD\
WALLET\
LOAN\
SAVINGS\
INVESTMENT\
FX\
INSURANCE\
BUSINESS\
PAYROLL\
OPEN_BANKING\
CUSTOMER_SERVICE\
COMMUNICATION\
DOCUMENT\
STATEMENT\
ACCOUNTING\
TREASURY\
RECONCILIATION\
SETTLEMENT\
OPERATIONS\
DATA_PLATFORM\
MODEL_GOVERNANCE\
DISASTER_RECOVERY\
TESTING\
PRODUCTION\
```\
\
---\
\
# 62.2 — Event naming convention\
\
Canonical event names use:\
\
```text\
\u003cdomain\u003e.\u003caggregate\u003e.\u003cpast-tense-action\u003e\
```\
\
Examples:\
\
```text\
account.created\
account.frozen\
\
transaction.created\
transaction.completed\
transaction.reversed\
\
transfer.created\
transfer.submitted\
transfer.completed\
transfer.failed\
\
payment.authorized\
payment.captured\
payment.refunded\
\
card.activated\
card.frozen\
\
loan.disbursed\
loan.repaid\
\
kyc.verified\
fraud.case-created\
```\
\
Event names represent **facts**, not commands.\
\
Correct:\
\
```text\
transfer.completed\
```\
\
Incorrect:\
\
```text\
transfer.complete\
```\
\
as a command disguised as an event.\
\
---\
\
# 62.3 — Commands vs events\
\
Commands:\
\
```text\
CreateTransfer\
ApproveTransfer\
FreezeCard\
ReverseTransaction\
```\
\
Events:\
\
```text\
transfer.created\
transfer.approved\
card.frozen\
transaction.reversed\
```\
\
The distinction is mandatory.\
\
```text\
COMMAND\
\"I want this action performed.\"\
\
EVENT\
\"This action has occurred.\"\
```\
\
---\
\
# 62.4 — Canonical event envelope\
\
Every event uses a common envelope.\
\
```ts\
export interface WellBankEvent\u003cTPayload = unknown\u003e {\
  eventId: string;\
  eventType: string;\
  eventVersion: number;\
\
  occurredAt: string;\
\
  producer: string;\
\
  aggregateType: string;\
  aggregateId: string;\
\
  correlationId: string;\
  causationId?: string;\
\
  actorType?: \"CUSTOMER\" | \"STAFF\" | \"SYSTEM\" | \"PROVIDER\";\
  actorId?: string;\
\
  tenantId?: string;\
  organizationId?: string;\
\
  idempotencyKey?: string;\
\
  payload: TPayload;\
\
  securityClassification:\
    | \"PUBLIC\"\
    | \"INTERNAL\"\
    | \"CONFIDENTIAL\"\
    | \"RESTRICTED\";\
\
  schemaVersion: string;\
}\
```\
\
---\
\
# 62.5 — Event identity\
\
Every event requires a globally unique:\
\
```text\
event_id\
```\
\
This is not the same as:\
\
```text\
transaction_id\
journal_id\
outbox_id\
provider_event_id\
idempotency_key\
```\
\
They serve different purposes.\
\
---\
\
# 62.6 — Event relationships\
\
For tracing:\
\
```text\
correlation_id\
```\
\
groups a business workflow.\
\
Example:\
\
```text\
Customer transfer\
   ↓\
correlation_id = CORR-123\
```\
\
Causation:\
\
```text\
transfer.created\
   ↓\
causation_id = event_id of request-triggering event\
```\
\
This allows reconstruction of:\
\
```text\
what happened\
because of what\
during which workflow\
```\
\
---\
\
# 62.7 — Outbox record\
\
Canonical outbox fields:\
\
```text\
id\
event_id\
event_type\
event_version\
aggregate_type\
aggregate_id\
payload\
occurred_at\
created_at\
status\
attempt_count\
available_at\
processed_at\
last_error\
correlation_id\
causation_id\
producer\
```\
\
Possible status:\
\
```text\
PENDING\
PROCESSING\
PUBLISHED\
FAILED\
DEAD_LETTER\
CANCELLED\
```\
\
---\
\
# 62.8 — Atomic outbox rule\
\
For financial operations:\
\
```text\
BEGIN\
  update transaction\
  post ledger\
  update balance projection\
  write audit\
  insert outbox event\
COMMIT\
```\
\
Never:\
\
```text\
COMMIT FINANCIAL TRANSACTION\
        ↓\
TRY TO CREATE EVENT\
```\
\
because an application crash between those operations could permanently lose the event.\
\
---\
\
# 62.9 — Event delivery model\
\
World Bank uses **at-least-once delivery**.\
\
Therefore consumers must be idempotent.\
\
```text\
EVENT\
 ↓\
DELIVERY\
 ↓\
CONSUMER\
 ↓\
PROCESS\
 ↓\
ACK\
```\
\
If the process crashes before acknowledgment:\
\
```text\
EVENT\
 ↓\
DELIVERY AGAIN\
```\
\
The second delivery must not create a second financial effect.\
\
---\
\
# 62.10 — Consumer idempotency\
\
Consumer records can use:\
\
```text\
consumer_name\
event_id\
processed_at\
result\
```\
\
with a uniqueness rule:\
\
```text\
UNIQUE(consumer_name, event_id)\
```\
\
Therefore:\
\
```text\
event X\
 ↓\
consumer A processes X\
 ↓\
retry X\
 ↓\
consumer A detects X already processed\
 ↓\
no duplicate effect\
```\
\
---\
\
# 62.11 — Financial event catalog\
\
## Accounts\
\
```text\
account.created\
account.activated\
account.restricted\
account.unrestricted\
account.frozen\
account.unfrozen\
account.closed\
account.reopened\
account.status-changed\
```\
\
Consumers may include:\
\
```text\
communications\
audit\
analytics\
risk\
customer-service\
reporting\
```\
\
---\
\
# 62.12 — Wallet events\
\
```text\
wallet.created\
wallet.activated\
wallet.funded\
wallet.withdrawal-requested\
wallet.withdrawal-completed\
wallet.frozen\
wallet.unfrozen\
wallet.restricted\
wallet.unrestricted\
```\
\
---\
\
# 62.13 — Transaction events\
\
```text\
transaction.created\
transaction.pending\
transaction.authorized\
transaction.processing\
transaction.completed\
transaction.failed\
transaction.cancelled\
transaction.reversed\
transaction.refunded\
```\
\
Important:\
\
```text\
transaction.reversed\
```\
\
means a separate balancing financial action has occurred.\
\
It does not mean the historical transaction row was rewritten.\
\
---\
\
# 62.14 — Ledger events\
\
Ledger events are particularly sensitive.\
\
```text\
ledger.journal-created\
ledger.journal-posted\
ledger.journal-reversed\
ledger.integrity-check-failed\
ledger.period-locked\
ledger.period-unlocked\
```\
\
Ledger events should never contain unnecessary customer secrets or raw credentials.\
\
---\
\
# 62.15 — Balance events\
\
```text\
balance.updated\
balance.hold-created\
balance.hold-released\
balance.hold-captured\
balance.hold-expired\
balance.rebuilt\
balance.integrity-failed\
```\
\
Balance projections remain derived data.\
\
---\
\
# 62.16 — Transfer events\
\
Complete transfer catalog:\
\
```text\
transfer.created\
transfer.validating\
transfer.authentication-required\
transfer.authorized\
transfer.compliance-review\
transfer.fx-pending\
transfer.routing\
transfer.ready-for-execution\
transfer.submitted\
transfer.processing\
transfer.settlement-pending\
transfer.completed\
transfer.failed\
transfer.cancelled\
transfer.rejected\
transfer.returned\
transfer.recalled\
transfer.reversed\
```\
\
---\
\
# 62.17 — Payment events\
\
```text\
payment.created\
payment.pending\
payment.authentication-required\
payment.authorized\
payment.processing\
payment.captured\
payment.completed\
payment.failed\
payment.cancelled\
payment.refunded\
payment.partially-refunded\
payment.reversed\
```\
\
---\
\
# 62.18 — Card events\
\
```text\
card.ordered\
card.issued\
card.delivered\
card.activated\
card.frozen\
card.unfrozen\
card.blocked\
card.expired\
card.replacement-requested\
card.replaced\
card.closed\
```\
\
Authorization events:\
\
```text\
card.authorization-requested\
card.authorization-approved\
card.authorization-declined\
card.authorization-reversed\
card.capture-created\
card.capture-completed\
```\
\
Token events:\
\
```text\
card.token-provisioned\
card.token-suspended\
card.token-resumed\
card.token-revoked\
```\
\
---\
\
# 62.19 — ATM/cash events\
\
```text\
cash.withdrawal-requested\
cash.withdrawal-authorized\
cash.withdrawal-dispensed\
cash.withdrawal-completed\
cash.withdrawal-failed\
cash.withdrawal-reversed\
```\
\
A failed cash dispense must not leave a permanent customer debit.\
\
---\
\
# 62.20 — Beneficiary events\
\
```text\
beneficiary.created\
beneficiary.updated\
beneficiary.verified\
beneficiary.restricted\
beneficiary.deleted\
beneficiary.security-review-required\
```\
\
Sensitive beneficiary creation should generate security notifications where configured.\
\
---\
\
# 62.21 — Savings events\
\
```text\
savings.account-created\
savings.funded\
savings.activated\
savings.interest-accrued\
savings.interest-posted\
savings.withdrawal-requested\
savings.withdrawal-completed\
savings.closed\
```\
\
---\
\
# 62.22 — Fixed-deposit events\
\
```text\
fixed-deposit.application-created\
fixed-deposit.funded\
fixed-deposit.activated\
fixed-deposit.interest-accrued\
fixed-deposit.maturity-pending\
fixed-deposit.matured\
fixed-deposit.paid-out\
fixed-deposit.cancelled\
```\
\
---\
\
# 62.23 — Loan events\
\
```text\
loan.application-created\
loan.application-submitted\
loan.application-approved\
loan.application-declined\
loan.offer-created\
loan.offer-accepted\
loan.disbursement-requested\
loan.disbursed\
loan.payment-due\
loan.payment-received\
loan.payment-allocated\
loan.past-due\
loan.delinquent\
loan.restructured\
loan.defaulted\
loan.written-off\
loan.recovered\
loan.paid-off\
loan.closed\
```\
\
---\
\
# 62.24 — Collections events\
\
```text\
collection.case-created\
collection.assigned\
collection.contact-attempted\
collection.promise-to-pay-created\
collection.promise-to-pay-broken\
collection.escalated\
collection.resolved\
collection.closed\
```\
\
---\
\
# 62.25 — Investment events\
\
```text\
investment.order-created\
investment.order-submitted\
investment.order-accepted\
investment.order-rejected\
investment.order-sent-to-market\
investment.order-partially-filled\
investment.order-filled\
investment.order-cancelled\
investment.order-settled\
investment.position-updated\
investment.corporate-action-applied\
```\
\
---\
\
# 62.26 — FX events\
\
```text\
fx.quote-created\
fx.quote-expired\
fx.quote-used\
fx.order-created\
fx.order-processing\
fx.order-executed\
fx.order-completed\
fx.order-failed\
fx.order-cancelled\
fx.order-reversed\
```\
\
---\
\
# 62.27 — Insurance events\
\
```text\
insurance.quote-created\
insurance.application-created\
insurance.application-submitted\
insurance.application-approved\
insurance.application-declined\
insurance.policy-created\
insurance.policy-activated\
insurance.policy-suspended\
insurance.policy-cancelled\
insurance.policy-expired\
insurance.claim-created\
insurance.claim-submitted\
insurance.claim-under-review\
insurance.claim-approved\
insurance.claim-rejected\
insurance.claim-paid\
insurance.claim-closed\
insurance.reserve-created\
insurance.reserve-updated\
insurance.commission-earned\
insurance.recovery-created\
insurance.recovery-received\
```\
\
---\
\
# 62.28 — Customer identity events\
\
```text\
customer.created\
customer.profile-updated\
customer.contact-updated\
customer.address-updated\
customer.identity-submitted\
customer.identity-verified\
customer.identity-reverification-required\
customer.suspended\
customer.unsuspended\
```\
\
---\
\
# 62.29 — Authentication events\
\
```text\
auth.login-success\
auth.login-failed\
auth.logout\
auth.password-changed\
auth.password-reset-requested\
auth.password-reset-completed\
auth.mfa-enabled\
auth.mfa-disabled\
auth.mfa-challenge-created\
auth.mfa-challenge-failed\
auth.mfa-challenge-succeeded\
auth.session-created\
auth.session-revoked\
auth.device-registered\
auth.device-revoked\
```\
\
---\
\
# 62.30 — Security events\
\
```text\
security.suspicious-login\
security.account-lockout\
security.rate-limit-triggered\
security.authorization-denied\
security.break-glass-requested\
security.break-glass-approved\
security.break-glass-expired\
security.credential-compromised\
security.incident-created\
security.incident-resolved\
```\
\
---\
\
# 62.31 — KYC events\
\
```text\
kyc.case-created\
kyc.submitted\
kyc.document-uploaded\
kyc.document-verified\
kyc.review-started\
kyc.additional-information-requested\
kyc.verified\
kyc.partially-verified\
kyc.rejected\
kyc.suspended\
kyc.reverification-required\
kyc.expired\
```\
\
---\
\
# 62.32 — KYB events\
\
```text\
kyb.case-created\
kyb.submitted\
kyb.review-started\
kyb.additional-information-requested\
kyb.verified\
kyb.rejected\
kyb.suspended\
kyb.reverification-required\
```\
\
---\
\
# 62.33 — AML events\
\
```text\
aml.alert-created\
aml.alert-assigned\
aml.alert-investigation-started\
aml.alert-escalated\
aml.case-created\
aml.case-updated\
aml.case-resolved\
aml.case-closed\
aml.report-required\
aml.report-submitted\
```\
\
---\
\
# 62.34 — Fraud events\
\
```text\
fraud.signal-created\
fraud.alert-created\
fraud.case-created\
fraud.case-assigned\
fraud.investigation-started\
fraud.hold-created\
fraud.hold-released\
fraud.transaction-blocked\
fraud.transaction-released\
fraud.case-resolved\
fraud.case-closed\
```\
\
---\
\
# 62.35 — Risk events\
\
```text\
risk.evaluation-created\
risk.evaluation-completed\
risk.step-up-required\
risk.review-required\
risk.blocked\
risk.override-created\
risk.override-approved\
```\
\
---\
\
# 62.36 — Model governance events\
\
```text\
model.created\
model.version-created\
model.validation-started\
model.validation-completed\
model.approved\
model.rejected\
model.staged\
model.shadow-enabled\
model.production-deployed\
model.suspended\
model.rollback-requested\
model.rolled-back\
model.retired\
model.drift-detected\
model.performance-degraded\
model.incident-created\
```\
\
---\
\
# 62.37 — Business banking events\
\
```text\
organization.created\
organization.updated\
organization.member-added\
organization.member-removed\
organization.role-assigned\
organization.role-revoked\
\
business.payment-created\
business.payment-submitted\
business.payment-approved\
business.payment-rejected\
business.payment-executed\
\
approval.requested\
approval.approved\
approval.rejected\
```\
\
---\
\
# 62.38 — Bulk payment events\
\
```text\
bulk-payment.batch-created\
bulk-payment.file-uploaded\
bulk-payment.validating\
bulk-payment.validated\
bulk-payment.validation-failed\
bulk-payment.pending-approval\
bulk-payment.approved\
bulk-payment.processing\
bulk-payment.partially-completed\
bulk-payment.completed\
bulk-payment.failed\
```\
\
---\
\
# 62.39 — Payroll events\
\
```text\
payroll.created\
payroll.employees-loaded\
payroll.validating\
payroll.validated\
payroll.pending-approval\
payroll.approved\
payroll.processing\
payroll.partially-completed\
payroll.completed\
payroll.failed\
```\
\
---\
\
# 62.40 — Invoice events\
\
```text\
invoice.created\
invoice.sent\
invoice.viewed\
invoice.partially-paid\
invoice.paid\
invoice.overdue\
invoice.cancelled\
invoice.refunded\
```\
\
---\
\
# 62.41 — Standing-order events\
\
```text\
standing-order.created\
standing-order.activated\
standing-order.execution-due\
standing-order.execution-started\
standing-order.execution-completed\
standing-order.execution-failed\
standing-order.paused\
standing-order.resumed\
standing-order.cancelled\
```\
\
---\
\
# 62.42 — Direct-debit events\
\
```text\
direct-debit.mandate-created\
direct-debit.mandate-authorized\
direct-debit.mandate-activated\
direct-debit.mandate-suspended\
direct-debit.mandate-cancelled\
direct-debit.collection-created\
direct-debit.collection-submitted\
direct-debit.collection-completed\
direct-debit.collection-failed\
direct-debit.collection-returned\
```\
\
---\
\
# 62.43 — Open Banking events\
\
```text\
open-banking.consent-requested\
open-banking.consent-authorized\
open-banking.consent-denied\
open-banking.consent-expired\
open-banking.consent-revoked\
\
open-banking.account-accessed\
open-banking.balance-accessed\
open-banking.transactions-accessed\
open-banking.payment-created\
open-banking.payment-authorized\
open-banking.payment-completed\
open-banking.payment-failed\
```\
\
---\
\
# 62.44 — Customer-service events\
\
```text\
case.created\
case.assigned\
case.reassigned\
case.started\
case.waiting\
case.escalated\
case.resolution-pending\
case.resolved\
case.closed\
case.reopened\
case.cancelled\
\
interaction.created\
interaction.completed\
\
callback.requested\
callback.scheduled\
callback.completed\
callback.failed\
```\
\
---\
\
# 62.45 — CRM events\
\
```text\
crm.profile-created\
crm.profile-updated\
crm.interaction-recorded\
crm.relationship-created\
crm.relationship-updated\
crm.task-created\
crm.task-completed\
crm.segment-changed\
```\
\
---\
\
# 62.46 — Communication events\
\
Communication events are deliberately separated from financial events.\
\
```text\
communication.requested\
communication.scheduled\
communication.rendered\
communication.queued\
communication.sent\
communication.delivered\
communication.failed\
communication.retry-scheduled\
communication.dead-lettered\
communication.suppressed\
communication.cancelled\
```\
\
Provider events:\
\
```text\
communication.provider-accepted\
communication.provider-rejected\
communication.bounced\
communication.complaint-received\
communication.unsubscribe-received\
```\
\
---\
\
# 62.47 — Document events\
\
```text\
document.created\
document.uploaded\
document.verified\
document.rejected\
document.version-created\
document.archived\
document.expired\
document.legal-hold-applied\
document.legal-hold-released\
document.downloaded\
```\
\
---\
\
# 62.48 — Statement events\
\
```text\
statement.generation-requested\
statement.generated\
statement.generation-failed\
statement.published\
statement.downloaded\
statement.reissued\
```\
\
---\
\
# 62.49 — Accounting events\
\
```text\
accounting.adjustment-created\
accounting.adjustment-submitted\
accounting.adjustment-approved\
accounting.adjustment-posted\
accounting.period-opened\
accounting.period-soft-closed\
accounting.period-hard-closed\
accounting.period-locked\
accounting.period-reopened\
```\
\
---\
\
# 62.50 — Treasury events\
\
```text\
treasury.position-created\
treasury.position-updated\
treasury.liquidity-alert-created\
treasury.funding-requested\
treasury.funding-approved\
treasury.funding-executed\
treasury.stress-test-completed\
```\
\
---\
\
# 62.51 — Reconciliation events\
\
```text\
reconciliation.started\
reconciliation.completed\
reconciliation.mismatch-detected\
reconciliation.exception-created\
reconciliation.exception-resolved\
reconciliation.approved\
```\
\
A reconciliation mismatch should create an operational signal, not silently modify financial records.\
\
---\
\
# 62.52 — Settlement events\
\
```text\
settlement.created\
settlement.submitted\
settlement.processing\
settlement.completed\
settlement.failed\
settlement.reversed\
settlement.reconciled\
```\
\
---\
\
# 62.53 — Operations events\
\
```text\
operation.queue-created\
operation.item-created\
operation.item-assigned\
operation.item-started\
operation.item-completed\
operation.item-rejected\
operation.exception-created\
operation.exception-resolved\
operation.escalated\
```\
\
---\
\
# 62.54 — Data-platform events\
\
```text\
data.ingestion-started\
data.ingestion-completed\
data.ingestion-failed\
\
data.batch-created\
data.batch-completed\
data.batch-quarantined\
\
data.quality-check-started\
data.quality-check-failed\
data.quality-issue-created\
data.quality-issue-resolved\
\
data.snapshot-created\
data.snapshot-published\
```\
\
---\
\
# 62.55 — Disaster-recovery events\
\
```text\
dr.backup-started\
dr.backup-completed\
dr.backup-failed\
dr.backup-verified\
\
dr.restore-requested\
dr.restore-approved\
dr.restore-started\
dr.restore-completed\
dr.restore-validation-failed\
\
dr.failover-requested\
dr.failover-approved\
dr.failover-started\
dr.failover-completed\
dr.failover-failed\
\
dr.failback-requested\
dr.failback-approved\
dr.failback-completed\
\
dr.exercise-started\
dr.exercise-completed\
dr.exercise-finding-created\
```\
\
---\
\
# 62.56 — Testing events\
\
```text\
test.run-created\
test.run-started\
test.run-completed\
test.run-failed\
\
test.release-gate-opened\
test.release-gate-passed\
test.release-gate-failed\
test.release-gate-overridden\
\
test.flaky-detected\
test.quarantine-created\
```\
\
---\
\
# 62.57 — Production-launch events\
\
```text\
release.created\
release.validated\
release.approved\
release.canary-started\
release.canary-completed\
release.deployment-started\
release.deployment-completed\
release.verification-started\
release.verification-completed\
release.rollback-started\
release.rollback-completed\
release.failed\
```\
\
---\
\
# 62.58 — Event payload rules\
\
Events must contain enough information for the consumer to perform its job without exposing unnecessary sensitive information.\
\
Avoid:\
\
```text\
password\
OTP\
MFA secret\
PIN\
CVV\
private key\
service-role key\
session token\
full PAN\
```\
\
Instead use:\
\
```text\
customerId\
accountId\
transactionId\
masked identifiers\
event metadata\
approved business fields\
```\
\
---\
\
# 62.59 — Event versioning\
\
Events are versioned.\
\
Example:\
\
```text\
transfer.completed\
version: 1\
```\
\
Later:\
\
```text\
transfer.completed\
version: 2\
```\
\
Consumers should explicitly declare supported versions.\
\
Never silently change the meaning of an existing event.\
\
---\
\
# 62.60 — Schema compatibility\
\
Preferred evolution:\
\
```text\
ADD OPTIONAL FIELD\
```\
\
rather than:\
\
```text\
RENAME REQUIRED FIELD\
REMOVE FIELD\
CHANGE SEMANTICS\
```\
\
Breaking changes require a new event version and migration strategy.\
\
---\
\
# 62.61 — Event consumers\
\
Each event must have documented consumers.\
\
Example:\
\
```text\
transfer.completed\
```\
\
Consumers:\
\
```text\
communications\
notifications\
analytics\
customer-service\
reconciliation\
reporting\
financial-monitoring\
```\
\
A consumer may subscribe without becoming authoritative over the transfer.\
\
---\
\
# 62.62 — Consumer ownership\
\
Every consumer has:\
\
```text\
consumer_name\
owner_team\
purpose\
input_events\
output_events\
retry_policy\
timeout\
idempotency_strategy\
failure_policy\
```\
\
This prevents “mystery consumers.”\
\
---\
\
# 62.63 — Retry policy\
\
Default pattern:\
\
```text\
ATTEMPT 1\
 ↓\
short delay\
 ↓\
ATTEMPT 2\
 ↓\
exponential backoff\
 ↓\
ATTEMPT 3\
 ↓\
...\
 ↓\
DEAD LETTER\
```\
\
Retryable failures:\
\
```text\
provider timeout\
temporary network failure\
temporary dependency outage\
rate limit\
```\
\
Non-retryable failures:\
\
```text\
invalid schema\
authorization failure\
permanent business rejection\
corrupt payload\
unsupported event version\
```\
\
---\
\
# 62.64 — Dead-letter queue\
\
Dead-letter record:\
\
```text\
event_id\
event_type\
consumer\
payload_reference\
attempt_count\
first_failed_at\
last_failed_at\
error_code\
error_message\
status\
resolution\
resolved_by\
resolved_at\
```\
\
DLQ processing must be audited.\
\
---\
\
# 62.65 — Event replay\
\
Replay is permitted for suitable events.\
\
```text\
stored event\
 ↓\
replay request\
 ↓\
authorization\
 ↓\
target consumer\
 ↓\
idempotency check\
 ↓\
reprocess\
 ↓\
audit\
```\
\
Financial events must never be replayed blindly into a consumer that creates a second financial transaction.\
\
---\
\
# 62.66 — Provider webhook integration\
\
External webhook:\
\
```text\
PROVIDER\
 ↓\
WEBHOOK\
 ↓\
SIGNATURE VALIDATION\
 ↓\
TIMESTAMP VALIDATION\
 ↓\
PROVIDER EVENT ID\
 ↓\
DUPLICATE CHECK\
 ↓\
PERSIST RAW EVENT\
 ↓\
NORMALIZE\
 ↓\
DOMAIN EVENT\
 ↓\
PROCESS\
```\
\
Provider event identity:\
\
```text\
(provider, provider_event_id)\
```\
\
must be unique.\
\
---\
\
# 62.67 — Event ordering\
\
Not every event stream requires global ordering.\
\
Ordering is normally scoped to an aggregate:\
\
```text\
account:123\
transfer:456\
card:789\
```\
\
For example:\
\
```text\
transfer.created\
transfer.submitted\
transfer.completed\
```\
\
must not be interpreted backward.\
\
Consumers must tolerate delayed or duplicate delivery where the architecture allows it.\
\
---\
\
# 62.68 — Financial state transition protection\
\
An event must not force an invalid state transition.\
\
Example:\
\
```text\
transfer.completed\
```\
\
received after:\
\
```text\
transfer.cancelled\
```\
\
must trigger state validation rather than blindly setting:\
\
```text\
status = COMPLETED\
```\
\
Unknown/conflicting provider states go to reconciliation.\
\
---\
\
# 62.69 — Outbox database structure\
\
Canonical schema:\
\
```text\
supabase/schemas/\
├── 90_outbox.sql\
├── 91_event_consumers.sql\
├── 92_event_delivery.sql\
├── 93_event_dead_letters.sql\
└── 94_event_functions.sql\
```\
\
The existing migration history should preserve the already established outbox/event migrations; these names represent the logical ownership structure, not permission to rewrite historical migrations.\
\
---\
\
# 62.70 — Event services\
\
Canonical service structure:\
\
```text\
src/services/events/\
├── event-bus.ts\
├── event-publisher.ts\
├── event-consumer.ts\
├── event-registry.ts\
├── event-schema.ts\
├── event-versioning.ts\
├── event-idempotency.ts\
├── event-replay.ts\
├── event-dlq.ts\
├── event-tracing.ts\
└── index.ts\
```\
\
Outbox:\
\
```text\
src/services/outbox/\
├── outbox-service.ts\
├── dispatcher.ts\
├── publisher.ts\
├── retry.ts\
├── dead-letter.ts\
├── replay.ts\
└── index.ts\
```\
\
---\
\
# 62.71 — Event registry\
\
A central registry prevents arbitrary event names.\
\
Conceptually:\
\
```ts\
export interface EventDefinition\u003cTPayload = unknown\u003e {\
  type: string;\
  version: number;\
  aggregate: string;\
  classification:\
    | \"PUBLIC\"\
    | \"INTERNAL\"\
    | \"CONFIDENTIAL\"\
    | \"RESTRICTED\";\
\
  schema: unknown;\
\
  producer: string;\
\
  consumers: string[];\
}\
```\
\
---\
\
# 62.72 — Event ownership\
\
Every event has exactly one canonical producer.\
\
Example:\
\
```text\
transfer.completed\
```\
\
is owned by:\
\
```text\
Transfer domain/application\
```\
\
not by:\
\
```text\
notifications\
CRM\
analytics\
```\
\
Those systems consume it.\
\
---\
\
# 62.73 — No event-driven financial duplication\
\
A critical rule:\
\
```text\
EVENT\
 ↓\
NOTIFICATION\
```\
\
is valid.\
\
But:\
\
```text\
transfer.completed\
 ↓\
notification\
 ↓\
create another ledger transaction\
```\
\
is not.\
\
Only the authorized financial workflow can create the financial effect.\
\
---\
\
# 62.74 — Analytics integration\
\
Financial event:\
\
```text\
transfer.completed\
```\
\
may feed:\
\
```text\
data ingestion\
 ↓\
warehouse\
 ↓\
financial mart\
```\
\
but the warehouse cannot become the source of truth for the transfer.\
\
---\
\
# 62.75 — Communications integration\
\
Example:\
\
```text\
transfer.completed\
        ↓\
communication policy\
        ↓\
customer preference\
        ↓\
template\
        ↓\
email/SMS/push/in-app\
```\
\
If communication fails:\
\
```text\
transfer remains COMPLETED\
```\
\
---\
\
# 62.76 — Audit integration\
\
Events and audit records are related but not identical.\
\
```text\
EVENT\
= business fact\
\
AUDIT\
= accountability/security record\
```\
\
Example:\
\
```text\
transfer.completed\
```\
\
may have an associated:\
\
```text\
TRANSFER_COMPLETED\
```\
\
audit event containing actor, authorization context, IP/device metadata where appropriate, and policy information.\
\
---\
\
# 62.77 — Event security\
\
Event access is permission-controlled.\
\
Sensitive event streams may require:\
\
```text\
events.read\
events.read-sensitive\
events.replay\
events.replay-financial\
events.dlq.manage\
```\
\
Financial and security event streams should not be exposed to ordinary application users.\
\
---\
\
# 62.78 — Event observability\
\
Metrics:\
\
```text\
events_published_total\
events_failed_total\
events_retried_total\
events_dead_lettered_total\
event_processing_latency\
event_queue_depth\
event_consumer_lag\
outbox_pending_count\
outbox_oldest_age\
```\
\
Critical alerts:\
\
```text\
outbox backlog growing\
consumer lag growing\
financial event DLQ\
duplicate event spike\
unknown event version\
provider webhook backlog\
```\
\
---\
\
# 62.79 — Event integrity\
\
Critical invariant:\
\
```text\
FINANCIAL COMMIT\
+\
OUTBOX COMMIT\
=\
ONE DATABASE TRANSACTION\
```\
\
Never:\
\
```text\
financial commit succeeds\
outbox write fails\
```\
\
without detection and recovery.\
\
---\
\
# 62.80 — Master event dependency example\
\
A completed transfer:\
\
```text\
transfer.completed\
       │\
       ├── audit\
       │\
       ├── communications\
       │\
       ├── notifications\
       │\
       ├── analytics\
       │\
       ├── reconciliation\
       │\
       ├── customer-service\
       │\
       └── reporting\
```\
\
Each consumer operates independently.\
\
If analytics is down:\
\
```text\
transfer remains completed\
```\
\
If SMS provider is down:\
\
```text\
transfer remains completed\
```\
\
If customer-service is down:\
\
```text\
transfer remains completed\
```\
\
---\
\
# 62.81 — Critical financial workflow\
\
The canonical financial transaction becomes:\
\
```text\
REQUEST\
 ↓\
AUTHENTICATION\
 ↓\
AUTHORIZATION\
 ↓\
VALIDATION\
 ↓\
IDEMPOTENCY\
 ↓\
RISK\
 ↓\
LIMITS\
 ↓\
BALANCE/HOLD\
 ↓\
DATABASE TRANSACTION\
 ├── FINANCIAL STATE\
 ├── LEDGER\
 ├── BALANCE PROJECTION\
 ├── AUDIT\
 └── OUTBOX\
 ↓\
COMMIT\
 ↓\
EVENT DISPATCH\
 ↓\
ASYNC CONSUMERS\
```\
\
This remains one of the most important architectural guarantees in World Bank.\
\
---\
\
# 62.82 — Event testing requirements\
\
Tests must verify:\
\
```text\
event schema validation\
event uniqueness\
event versioning\
outbox atomicity\
consumer idempotency\
duplicate delivery\
out-of-order delivery\
retry behavior\
dead-letter handling\
replay safety\
provider webhook deduplication\
authorization\
PII leakage\
financial state protection\
```\
\
Critical test:\
\
```text\
DATABASE COMMIT\
      +\
OUTBOX FAILURE SIMULATION\
```\
\
The test must prove the financial transaction cannot commit without its durable event record.\
\
---\
\
# 62.83 — Event catalog governance\
\
Every new event requires:\
\
```text\
event name\
owner\
aggregate\
version\
schema\
classification\
producer\
consumers\
retention\
PII assessment\
retry policy\
idempotency strategy\
failure policy\
audit requirement\
```\
\
No undocumented event should be introduced into production.\
\
---\
\
# 62.84 — Master event invariants\
\
```text\
1. Events represent facts.\
2. Commands represent requested actions.\
3. Financial state and outbox commit atomically.\
4. Events have globally unique IDs.\
5. Events are versioned.\
6. Consumers are idempotent.\
7. Delivery is assumed to be at least once.\
8. Duplicate events must be safe.\
9. Provider webhooks are deduplicated.\
10. Unknown states go to reconciliation.\
11. Event replay is controlled.\
12. Financial events cannot blindly recreate financial effects.\
13. Sensitive payloads are minimized.\
14. Every event has an owner.\
15. Every consumer has an owner.\
16. Retry policies are explicit.\
17. DLQ handling is audited.\
18. Event access is authorized.\
19. Event failures are observable.\
20. Analytics never becomes financial source of truth.\
21. Communications never becomes financial source of truth.\
22. Event consumers cannot bypass domain authorization.\
23. Schema changes are versioned.\
24. Historical event meaning is preserved.\
25. Outbox integrity is a production health requirement.\
```\
\
---\
\
# 62.85 — Final event architecture\
\
The complete World Bank event system is therefore:\
\
```text\
                    DOMAIN ACTION\
                         │\
                         ▼\
                  DATABASE TRANSACTION\
                         │\
          ┌──────────────┼──────────────┐\
          ▼              ▼              ▼\
       FINANCIAL       AUDIT         OUTBOX\
        STATE            │              │\
          │              │              ▼\
          │              │         EVENT DISPATCH\
          │              │              │\
          │              │      ┌───────┼────────┐\
          │              │      ▼       ▼        ▼\
          │              │   COMMS   ANALYTICS  OPS\
          │              │\
          └──────────────┴──────────────┐\
                                        ▼\
                                  RECONCILIATION\
```\
\
### Phase 62 status\
\
```text\
PHASE 62\
MASTER EVENT / OUTBOX CATALOG\
\
STATUS: ARCHITECTURE COMPLETE\
\
EVENT TAXONOMY: COMPLETE\
EVENT NAMING: COMPLETE\
EVENT ENVELOPE: COMPLETE\
OUTBOX MODEL: COMPLETE\
VERSIONING: COMPLETE\
CONSUMER MODEL: COMPLETE\
IDEMPOTENCY: COMPLETE\
RETRY/DLQ: COMPLETE\
WEBHOOK 