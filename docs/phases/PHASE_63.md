# PHASE 63 — MASTER AUDIT-EVENT CATALOG

PHASE 63 — MASTER AUDIT-EVENT CATALOG\
\
## STATUS: ARCHITECTURE COMPLETE\
\
The central rule for World Bank audit architecture is:\
\
\u003e **An event records that something happened; an audit record establishes who or what performed, authorized, attempted, or caused an action, against which resource, under which security context, with what result.**\
\
Therefore:\
\
```text id=\"6x6b6m\"\
DOMAIN EVENT\
    │\
    │ \"What happened?\"\
    ▼\
BUSINESS EVENT\
    │\
    ▼\
AUDIT EVENT\
    │\
    ├── WHO\
    ├── WHAT\
    ├── WHEN\
    ├── WHERE\
    ├── AGAINST WHAT\
    ├── UNDER WHICH AUTHORIZATION\
    ├── WITH WHICH CONTEXT\
    ├── WHAT RESULT\
    └── WHAT EVIDENCE\
```\
\
The audit system is **not** the source of financial truth.\
\
```text id=\"xqj4o5\"\
Financial truth → Ledger\
Business state   → Domain aggregates\
Audit truth      → Audit system\
Analytics        → Data platform\
Recovery state   → DR system\
```\
\
---\
\
# 63.1 — Audit architecture\
\
The complete audit flow:\
\
```text id=\"v5m3jq\"\
ACTOR\
  ↓\
AUTHENTICATION\
  ↓\
AUTHORIZATION\
  ↓\
ACTION\
  ↓\
RESOURCE\
  ↓\
APPLICATION USE CASE\
  ↓\
DOMAIN CHANGE / ATTEMPT\
  ↓\
AUDIT RECORD\
  ↓\
IMMUTABLE AUDIT STORE\
  ↓\
AUDIT INDEX / SEARCH\
  ↓\
SECURITY MONITORING\
  ↓\
REPORTING / INVESTIGATION\
```\
\
For critical financial operations:\
\
```text id=\"8jjz8f\"\
DATABASE TRANSACTION\
 ├── FINANCIAL CHANGE\
 ├── AUDIT RECORD\
 └── OUTBOX EVENT\
```\
\
The audit record must be durable with the relevant business transaction whenever the audit event describes that committed transaction.\
\
---\
\
# 63.2 — Audit categories\
\
The master categories are:\
\
```text id=\"y1f6ps\"\
AUTHENTICATION\
AUTHORIZATION\
SESSION\
CUSTOMER\
STAFF\
ACCOUNT\
WALLET\
TRANSACTION\
LEDGER\
TRANSFER\
PAYMENT\
CARD\
CASH\
DEPOSIT\
WITHDRAWAL\
SAVINGS\
FIXED_DEPOSIT\
LOAN\
COLLECTION\
INVESTMENT\
FX\
INSURANCE\
KYC\
KYB\
AML\
FRAUD\
RISK\
MODEL_GOVERNANCE\
BUSINESS_BANKING\
PAYROLL\
BULK_PAYMENT\
INVOICE\
STANDING_ORDER\
DIRECT_DEBIT\
PAYMENT_LINK\
QR\
MERCHANT\
OPEN_BANKING\
ACCOUNT_AGGREGATION\
CUSTOMER_SERVICE\
CRM\
COMMUNICATION\
DOCUMENT\
STATEMENT\
ACCOUNTING\
TREASURY\
RECONCILIATION\
SETTLEMENT\
REPORTING\
DATA_PLATFORM\
SECURITY\
PRIVILEGED_ACCESS\
BREAK_GLASS\
CONFIGURATION\
INTEGRATION\
WEBHOOK\
JOB\
QUEUE\
DISASTER_RECOVERY\
BACKUP\
DEPLOYMENT\
RELEASE\
TESTING\
PRODUCTION\
```\
\
---\
\
# 63.3 — Audit event naming\
\
Canonical format:\
\
```text id=\"1gdgqh\"\
\u003cdomain\u003e.\u003caction\u003e\
```\
\
Examples:\
\
```text\
auth.login.success\
auth.login.failed\
\
authorization.allowed\
authorization.denied\
\
account.viewed\
account.created\
account.frozen\
\
transfer.created\
transfer.approved\
transfer.completed\
transfer.reversed\
\
ledger.journal.posted\
\
card.frozen\
\
kyc.reviewed\
kyc.approved\
\
break-glass.requested\
break-glass.approved\
```\
\
Audit names describe the audited action or security result.\
\
---\
\
# 63.4 — Audit event envelope\
\
```ts id=\"7t9r2x\"\
export interface AuditEvent {\
  auditEventId: string;\
\
  eventType: string;\
  eventVersion: number;\
\
  occurredAt: string;\
\
  actor: {\
    type: \"CUSTOMER\" | \"STAFF\" | \"SYSTEM\" | \"PROVIDER\" | \"ANONYMOUS\";\
    id?: string;\
    roleIds?: string[];\
    organizationId?: string;\
  };\
\
  action: string;\
\
  resource: {\
    type: string;\
    id?: string;\
  };\
\
  result:\
    | \"SUCCESS\"\
    | \"FAILURE\"\
    | \"DENIED\"\
    | \"PARTIAL\"\
    | \"ATTEMPTED\";\
\
  authorization?: {\
    decision: \"ALLOW\" | \"DENY\";\
    policyId?: string;\
    permission?: string;\
    scope?: string;\
  };\
\
  request?: {\
    requestId?: string;\
    correlationId?: string;\
    causationId?: string;\
    idempotencyKeyHash?: string;\
  };\
\
  source?: {\
    ipHash?: string;\
    userAgentHash?: string;\
    deviceId?: string;\
    sessionId?: string;\
    application?: string;\
  };\
\
  changes?: {\
    before?: unknown;\
    after?: unknown;\
  };\
\
  reason?: string;\
\
  securityClassification:\
    | \"INTERNAL\"\
    | \"CONFIDENTIAL\"\
    | \"RESTRICTED\";\
\
  metadata?: Record\u003cstring, unknown\u003e;\
}\
```\
\
---\
\
# 63.5 — Never store secrets in audit logs\
\
The audit system must never record:\
\
```text id=\"9a3g8f\"\
password\
OTP\
CVV\
PIN\
MFA seed\
private key\
service-role key\
access token\
refresh token\
session token\
full PAN\
API secret\
encryption key\
```\
\
Instead:\
\
```text id=\"9i0s7x\"\
credential_type: PASSWORD\
result: FAILURE\
```\
\
rather than the credential itself.\
\
---\
\
# 63.6 — Actor types\
\
Audit records distinguish:\
\
```text id=\"z5ypgj\"\
CUSTOMER\
STAFF\
SYSTEM\
PROVIDER\
ANONYMOUS\
```\
\
Examples:\
\
```text\
CUSTOMER → creates transfer\
\
STAFF → reviews KYC\
\
SYSTEM → runs EOD\
\
PROVIDER → sends webhook\
\
ANONYMOUS → failed login attempt\
```\
\
---\
\
# 63.7 — Actor identity\
\
For authenticated actors:\
\
```text id=\"q9a4me\"\
actor_id\
actor_type\
role_snapshot\
organization_id\
```\
\
The role information should represent the authorization context relevant to the action.\
\
Historical audit records must remain interpretable even if the actor's role later changes.\
\
---\
\
# 63.8 — Request correlation\
\
Audit records support:\
\
```text id=\"9gqg7f\"\
request_id\
correlation_id\
causation_id\
```\
\
Example:\
\
```text\
Customer initiates transfer\
       ↓\
request_id\
       ↓\
transfer.created\
       ↓\
risk evaluation\
       ↓\
transfer.completed\
       ↓\
notification\
```\
\
Investigators can follow the entire workflow.\
\
---\
\
# 63.9 — Audit vs application logs\
\
They are different.\
\
### Application log\
\
```text id=\"h3f2z4\"\
\"Transfer service timeout\"\
```\
\
### Audit record\
\
```text id=\"d2uj3s\"\
Staff member attempted to approve transfer\
authorization decision = DENIED\
permission = transfers.approve\
reason = maker/checker separation\
```\
\
Application logs assist engineering.\
\
Audit records establish accountability.\
\
---\
\
# 63.10 — Authentication audit catalog\
\
```text id=\"yixs83\"\
auth.login.attempted\
auth.login.success\
auth.login.failed\
auth.login.rate-limited\
auth.logout\
auth.session.created\
auth.session.revoked\
auth.session.expired\
\
auth.password.change-requested\
auth.password.changed\
auth.password.reset-requested\
auth.password.reset-completed\
\
auth.mfa.setup-started\
auth.mfa.enabled\
auth.mfa.disabled\
auth.mfa.challenge-created\
auth.mfa.challenge-succeeded\
auth.mfa.challenge-failed\
\
auth.device.registered\
auth.device.verified\
auth.device.revoked\
auth.device.trusted\
auth.device.untrusted\
```\
\
---\
\
# 63.11 — Failed authentication\
\
A failed login is still auditable.\
\
```text id=\"e8z2bb\"\
actor = ANONYMOUS\
action = auth.login.failed\
result = FAILURE\
```\
\
Possible metadata:\
\
```text\
failure_code\
authentication_method\
risk_signal\
rate_limit_state\
```\
\
Never record the password supplied.\
\
---\
\
# 63.12 — Authorization audit\
\
Every important authorization decision can produce:\
\
```text id=\"3omj9j\"\
authorization.allowed\
authorization.denied\
authorization.step-up-required\
authorization.break-glass-required\
```\
\
Example:\
\
```text\
permission:\
transfers.approve\
\
resource:\
transfer:TRX-123\
\
scope:\
CUSTOMER\
\
decision:\
DENY\
```\
\
---\
\
# 63.13 — Resource access auditing\
\
Sensitive reads should be auditable.\
\
Examples:\
\
```text id=\"g0t6x1\"\
customer.profile.viewed\
customer.documents.viewed\
customer.transactions.viewed\
customer.statement.downloaded\
customer.identity.viewed\
customer.risk-profile.viewed\
customer.fraud-case.viewed\
```\
\
This is particularly important for privileged staff access.\
\
---\
\
# 63.14 — Customer audit catalog\
\
```text id=\"o6w2b9\"\
customer.created\
customer.profile.viewed\
customer.profile.updated\
customer.contact.updated\
customer.address.updated\
customer.preferences.updated\
customer.status.changed\
customer.restricted\
customer.unrestricted\
customer.suspended\
customer.unsuspended\
customer.deleted-requested\
```\
\
---\
\
# 63.15 — Staff audit catalog\
\
```text id=\"n9a3b7\"\
staff.created\
staff.viewed\
staff.updated\
staff.suspended\
staff.unsuspended\
staff.deactivated\
staff.role.assigned\
staff.role.revoked\
staff.permission.granted\
staff.permission.revoked\
staff.department.changed\
staff.branch.changed\
```\
\
---\
\
# 63.16 — Role and permission audit\
\
Every privilege modification is auditable.\
\
```text id=\"4q7h2e\"\
role.created\
role.updated\
role.deleted\
role.assigned\
role.revoked\
\
permission.created\
permission.updated\
permission.granted\
permission.revoked\
\
role-permission.added\
role-permission.removed\
```\
\
Audit metadata:\
\
```text\
target_actor\
old_roles\
new_roles\
approver\
reason\
```\
\
---\
\
# 63.17 — Account audit\
\
```text id=\"0mxqf3\"\
account.created\
account.viewed\
account.updated\
account.activated\
account.restricted\
account.unrestricted\
account.frozen\
account.unfrozen\
account.closed\
account.reopened\
account.owner-changed\
account.product-changed\
account.limit-changed\
```\
\
---\
\
# 63.18 — Wallet audit\
\
```text id=\"l8w1mx\"\
wallet.created\
wallet.viewed\
wallet.funded\
wallet.withdrawal.requested\
wallet.withdrawal.completed\
wallet.frozen\
wallet.unfrozen\
wallet.restricted\
wallet.unrestricted\
```\
\
---\
\
# 63.19 — Transaction audit\
\
```text id=\"d1g7pe\"\
transaction.created\
transaction.viewed\
transaction.authorized\
transaction.approved\
transaction.rejected\
transaction.processing\
transaction.completed\
transaction.failed\
transaction.cancelled\
transaction.reversed\
transaction.refunded\
```\
\
For staff operations:\
\
```text\
actor\
permission\
approval\
reason\
transaction\
amount\
currency\
result\
```\
\
---\
\
# 63.20 — Ledger audit\
\
Ledger auditing is especially strict.\
\
```text id=\"x6i8qh\"\
ledger.journal.created\
ledger.journal.posted\
ledger.journal.viewed\
ledger.journal.reversal.created\
ledger.period.opened\
ledger.period.locked\
ledger.integrity-check.started\
ledger.integrity-check.failed\
ledger.integrity-check.passed\
```\
\
A posted journal must not be silently edited.\
\
---\
\
# 63.21 — Ledger audit invariant\
\
```text id=\"8n5vsl\"\
POSTED JOURNAL\
      ↓\
IMMUTABLE\
      ↓\
CORRECTION\
      ↓\
NEW JOURNAL / REVERSAL\
```\
\
Audit history itself must not be rewritten merely to make the correction appear as though the original action never happened.\
\
---\
\
# 63.22 — Transfer audit catalog\
\
```text id=\"5zjdr2\"\
transfer.created\
transfer.viewed\
transfer.updated\
transfer.authorized\
transfer.approved\
transfer.rejected\
transfer.submitted\
transfer.cancelled\
transfer.recalled\
transfer.returned\
transfer.completed\
transfer.failed\
transfer.reversed\
```\
\
Sensitive actions such as changing a beneficiary or transfer destination should have additional security context.\
\
---\
\
# 63.23 — Payment audit catalog\
\
```text id=\"0a8a3s\"\
payment.created\
payment.viewed\
payment.authorized\
payment.approved\
payment.captured\
payment.cancelled\
payment.refunded\
payment.reversed\
payment.disputed\
```\
\
---\
\
# 63.24 — Card audit catalog\
\
```text id=\"zzqv1r\"\
card.ordered\
card.issued\
card.delivered\
card.activated\
card.viewed\
card.frozen\
card.unfrozen\
card.blocked\
card.replaced\
card.closed\
\
card.control.changed\
card.limit.changed\
card.token.provisioned\
card.token.revoked\
\
card.authorization.approved\
card.authorization.declined\
card.authorization.reversed\
```\
\
Do not log:\
\
```text\
PAN\
CVV\
PIN\
PIN block\
track data\
```\
\
---\
\
# 63.25 — Cash/ATM audit\
\
```text id=\"7m6qz8\"\
cash.withdrawal.requested\
cash.withdrawal.authorized\
cash.withdrawal.dispensed\
cash.withdrawal.failed\
cash.withdrawal.completed\
cash.withdrawal.reversed\
\
atm.configuration.changed\
atm.limit.changed\
atm.status.changed\
```\
\
---\
\
# 63.26 — Loan audit\
\
```text id=\"s8tqj1\"\
loan.application.created\
loan.application.viewed\
loan.application.submitted\
loan.application.approved\
loan.application.declined\
loan.offer.created\
loan.offer.accepted\
loan.disbursement.approved\
loan.disbursed\
loan.payment.recorded\
loan.restructured\
loan.defaulted\
loan.written-off\
loan.recovered\
loan.closed\
```\
\
---\
\
# 63.27 — Investment audit\
\
```text id=\"b5h2m8\"\
investment.order.created\
investment.order.viewed\
investment.order.submitted\
investment.order.approved\
investment.order.rejected\
investment.order.cancelled\
investment.order.filled\
investment.order.settled\
investment.position.viewed\
investment.position.adjusted\
```\
\
---\
\
# 63.28 — FX audit\
\
```text id=\"4x8c7q\"\
fx.quote.created\
fx.quote.viewed\
fx.quote.accepted\
fx.quote.cancelled\
fx.quote.expired\
fx.order.created\
fx.order.approved\
fx.order.executed\
fx.order.reversed\
```\
\
---\
\
# 63.29 — Insurance audit\
\
```text id=\"7e2z9j\"\
insurance.quote.created\
insurance.application.created\
insurance.application.submitted\
insurance.application.approved\
insurance.application.declined\
insurance.policy.created\
insurance.policy.activated\
insurance.policy.suspended\
insurance.policy.cancelled\
insurance.claim.created\
insurance.claim.viewed\
insurance.claim.approved\
insurance.claim.rejected\
insurance.claim.paid\
insurance.claim.closed\
insurance.reserve.changed\
```\
\
---\
\
# 63.30 — KYC audit\
\
KYC access is highly sensitive.\
\
```text id=\"4i9q7n\"\
kyc.case.created\
kyc.case.viewed\
kyc.document.viewed\
kyc.document.uploaded\
kyc.document.verified\
kyc.review.started\
kyc.information.requested\
kyc.decision.approved\
kyc.decision.rejected\
kyc.suspended\
kyc.reverification.required\
```\
\
The audit trail should identify the reviewer and authorization context.\
\
---\
\
# 63.31 — KYB audit\
\
```text id=\"0l5c8w\"\
kyb.case.created\
kyb.case.viewed\
kyb.document.viewed\
kyb.review.started\
kyb.information.requested\
kyb.decision.approved\
kyb.decision.rejected\
kyb.suspended\
```\
\
---\
\
# 63.32 — AML audit\
\
```text id=\"z0b4d6\"\
aml.alert.viewed\
aml.alert.assigned\
aml.investigation.started\
aml.investigation.updated\
aml.case.created\
aml.case.viewed\
aml.case.escalated\
aml.case.resolved\
aml.case.closed\
aml.report.created\
aml.report.approved\
aml.report.submitted\
```\
\
---\
\
# 63.33 — Fraud audit\
\
```text id=\"qf8s3a\"\
fraud.signal.viewed\
fraud.alert.created\
fraud.alert.viewed\
fraud.case.created\
fraud.case.assigned\
fraud.investigation.started\
fraud.hold.created\
fraud.hold.released\
fraud.transaction.blocked\
fraud.transaction.released\
fraud.case.resolved\
fraud.case.closed\
```\
\
---\
\
# 63.34 — Risk audit\
\
```text id=\"1m4y7p\"\
risk.evaluation.created\
risk.evaluation.viewed\
risk.evaluation.completed\
risk.decision.created\
risk.decision.overridden\
risk.step-up.requested\
risk.block.applied\
risk.block.removed\
```\
\
Overrides require:\
\
```text id=\"m7z8x4\"\
actor\
permission\
reason\
approval\
original decision\
new decision\
timestamp\
```\
\
---\
\
# 63.35 — Model-governance audit\
\
```text id=\"2v8h5k\"\
model.created\
model.version.created\
model.artifact.uploaded\
model.validation.started\
model.validation.completed\
model.approved\
model.rejected\
model.staged\
model.shadow.enabled\
model.production.deployed\
model.suspended\
model.rollback.requested\
model.rollback.approved\
model.rolled-back\
model.retired\
model.threshold.changed\
model.override.policy.changed\
```\
\
Model deployment must preserve:\
\
```text model_version\
artifact_digest\
validation_version\
approval_reference\
deployment_environment\
operator\
approver\
```\
\
---\
\
# 63.36 — Business banking audit\
\
```text id=\"j8f3c2\"\
organization.created\
organization.updated\
organization.member.added\
organization.member.removed\
organization.role.assigned\
organization.role.revoked\
\
business.payment.created\
business.payment.submitted\
business.payment.approved\
business.payment.rejected\
business.payment.executed\
\
approval.requested\
approval.approved\
approval.rejected\
```\
\
Maker/checker violations must be explicitly recorded.\
\
---\
\
# 63.37 — Payroll audit\
\
```text id=\"x2z5m9\"\
payroll.created\
payroll.employee.added\
payroll.file.uploaded\
payroll.validated\
payroll.validation.failed\
payroll.submitted\
payroll.approved\
payroll.rejected\
payroll.processing\
payroll.completed\
payroll.failed\
```\
\
---\
\
# 63.38 — Open Banking audit\
\
```text id=\"w7m2y4\"\
open-banking.consent.created\
open-banking.consent.viewed\
open-banking.consent.authorized\
open-banking.consent.denied\
open-banking.consent.revoked\
open-banking.consent.expired\
\
open-banking.account.accessed\
open-banking.balance.accessed\
open-banking.transactions.accessed\
\
open-banking.payment.created\
open-banking.payment.authorized\
open-banking.payment.completed\
open-banking.payment.failed\
```\
\
---\
\
# 63.39 — Customer-service audit\
\
Support staff access is not automatically authorized merely because they are support agents.\
\
Audit:\
\
```text id=\"k3n6z7\"\
customer.search\
customer.profile.viewed\
customer.case.viewed\
customer.note.created\
customer.note.updated\
customer.case.assigned\
customer.case.reassigned\
customer.case.escalated\
customer.case.resolved\
customer.case.closed\
customer.callback.created\
customer.callback.completed\
```\
\
Financial actions remain outside ordinary customer-service authority.\
\
---\
\
# 63.40 — CRM audit\
\
```text id=\"3h8xq5\"\
crm.profile.viewed\
crm.profile.updated\
crm.interaction.created\
crm.note.created\
crm.note.updated\
crm.relationship.created\
crm.relationship.updated\
crm.task.created\
crm.task.completed\
crm.segment.changed\
```\
\
---\
\
# 63.41 — Communications audit\
\
```text id=\"6w0kq3\"\
communication.created\
communication.previewed\
communication.approved\
communication.sent\
communication.failed\
communication.cancelled\
communication.template.created\
communication.template.updated\
communication.template.approved\
communication.template.published\
communication.preference.changed\
communication.suppression.created\
communication.suppression.removed\
```\
\
Marketing and transactional communication permissions should remain distinct.\
\
---\
\
# 63.42 — Document audit\
\
```text id=\"c9v2k5\"\
document.created\
document.uploaded\
document.viewed\
document.downloaded\
document.shared\
document.version.created\
document.archived\
document.deleted\
document.legal-hold.applied\
document.legal-hold.released\
```\
\
For highly sensitive documents:\
\
```text\
viewer\
purpose\
authorization\
resource\
timestamp\
```\
\
must be available.\
\
---\
\
# 63.43 — Statement audit\
\
```text id=\"v8s2l6\"\
statement.generated\
statement.viewed\
statement.downloaded\
statement.reissued\
statement.exported\
```\
\
Large or privileged exports require additional authorization.\
\
---\
\
# 63.44 — Reporting audit\
\
```text id=\"f6n4x1\"\
report.created\
report.viewed\
report.generated\
report.exported\
report.downloaded\
report.shared\
report.definition.changed\
report.version.published\
```\
\
---\
\
# 63.45 — Data-platform audit\
\
```text id=\"p7r1m9\"\
data-source.created\
data-source.updated\
data-source.disabled\
\
dataset.viewed\
dataset.exported\
dataset.masking.changed\
dataset.retention.changed\
\
data-lineage.viewed\
data-quality.rule.created\
data-quality.rule.updated\
data-quality.issue.resolved\
```\
\
---\
\
# 63.46 — Reconciliation audit\
\
```text id=\"s4j7c2\"\
reconciliation.started\
reconciliation.viewed\
reconciliation.mismatch.viewed\
reconciliation.exception.created\
reconciliation.exception.assigned\
reconciliation.exception.resolved\
reconciliation.adjustment.requested\
reconciliation.approved\
reconciliation.closed\
```\
\
No reconciliation user should be able to silently erase a mismatch.\
\
---\
\
# 63.47 — Settlement audit\
\
```text id=\"q8y5m1\"\
settlement.created\
settlement.viewed\
settlement.submitted\
settlement.approved\
settlement.completed\
settlement.failed\
settlement.reversed\
settlement.reconciled\
```\
\
---\
\
# 63.48 — Treasury audit\
\
```text id=\"m3c8x7\"\
treasury.position.viewed\
treasury.position.updated\
treasury.funding.requested\
treasury.funding.approved\
treasury.funding.executed\
treasury.liquidity.threshold.changed\
treasury.stress-test.created\
treasury.stress-test.executed\
```\
\
---\
\
# 63.49 — Accounting audit\
\
```text id=\"b6q1t8\"\
accounting.adjustment.created\
accounting.adjustment.submitted\
accounting.adjustment.approved\
accounting.adjustment.rejected\
accounting.adjustment.posted\
\
accounting.period.opened\
accounting.period.soft-closed\
accounting.period.hard-closed\
accounting.period.reopened\
```\
\
---\
\
# 63.50 — Configuration audit\
\
Configuration changes are privileged operations.\
\
```text id=\"e5r9v2\"\
configuration.created\
configuration.updated\
configuration.deleted\
configuration.enabled\
configuration.disabled\
configuration.published\
configuration.rolled-back\
```\
\
Examples:\
\
```text transfer limits\
card limits\
risk thresholds\
fee schedules\
interest rates\
communication policies\
model thresholds\
provider routing\
security policies\
```\
\
---\
\
# 63.51 — Provider audit\
\
```text id=\"u4h7p9\"\
provider.created\
provider.updated\
provider.enabled\
provider.disabled\
provider.routing.changed\
provider.credential.rotated\
provider.webhook.received\
provider.webhook.rejected\
provider.health.changed\
provider.circuit-opened\
provider.circuit-closed\
```\
\
Secrets themselves remain outside the audit record.\
\
---\
\
# 63.52 — Job audit\
\
```text id=\"z2k5n8\"\
job.created\
job.started\
job.completed\
job.failed\
job.cancelled\
job.retried\
job.dead-lettered\
job.replayed\
```\
\
Critical jobs:\
\
```text EOD\
interest accrual\
loan schedules\
settlement\
reconciliation\
statement generation\
backup\
DR\
```\
\
must be auditable.\
\
---\
\
# 63.53 — Queue audit\
\
```text id=\"r1v6q8\"\
queue.item.created\
queue.item.assigned\
queue.item.reassigned\
queue.item.started\
queue.item.completed\
queue.item.rejected\
queue.item.escalated\
queue.item.cancelled\
```\
\
---\
\
# 63.54 — Break-glass audit\
\
Break-glass access requires an unusually strong audit trail.\
\
```text id=\"k6w3x9\"\
break-glass.requested\
break-glass.approved\
break-glass.activated\
break-glass.action-performed\
break-glass.expired\
break-glass.revoked\
break-glass.reviewed\
```\
\
Required context:\
\
```text id=\"x8j1q4\"\
actor\
reason\
requested_at\
approved_by\
approved_at\
scope\
resource\
expiration\
actions_performed\
review_status\
```\
\
---\
\
# 63.55 — Privileged access audit\
\
```text id=\"n4c7y2\"\
privileged-access.requested\
privileged-access.approved\
privileged-access.activated\
privileged-access.used\
privileged-access.revoked\
privileged-access.expired\
```\
\
---\
\
# 63.56 — Database audit\
\
Sensitive database administration:\
\
```text id=\"s9v2m5\"\
database.configuration.changed\
database.extension.changed\
database.role.changed\
database.permission.changed\
database.migration.started\
database.migration.completed\
database.migration.failed\
database.restore.started\
database.restore.completed\
```\
\
Normal application queries do not need every SQL statement duplicated into the audit system.\
\
---\
\
# 63.57 — Disaster recovery audit\
\
```text id=\"w3q8k1\"\
dr.backup.started\
dr.backup.completed\
dr.backup.verified\
dr.restore.requested\
dr.restore.approved\
dr.restore.started\
dr.restore.completed\
dr.restore.validation.started\
dr.restore.validation.failed\
dr.restore.validation.passed\
\
dr.failover.requested\
dr.failover.approved\
dr.failover.started\
dr.failover.completed\
dr.failback.requested\
dr.failback.approved\
dr.failback.completed\
```\
\
---\
\
# 63.58 — Deployment audit\
\
```text id=\"y7m4p2\"\
deployment.requested\
deployment.approved\
deployment.started\
deployment.canary.started\
deployment.canary.completed\
deployment.completed\
deployment.failed\
deployment.rollback.started\
deployment.rollback.completed\
```\
\
Required metadata:\
\
```text release_id\
commit_sha\
artifact_digest\
environment\
operator\
approver\
migration_version\
```\
\
---\
\
# 63.59 — Production-launch audit\
\
```text id=\"f8c3n6\"\
release.created\
release.validated\
release.approved\
release.gate.passed\
release.gate.failed\
release.canary.started\
release.canary.completed\
release.production.started\
release.production.completed\
release.rollback.started\
release.rollback.completed\
```\
\
---\
\
# 63.60 — Audit search architecture\
\
Audit search supports:\
\
```text id=\"p6x2v8\"\
actor\
actor_type\
resource_type\
resource_id\
event_type\
result\
permission\
role\
organization\
branch\
department\
date_range\
correlation_id\
request_id\
severity\
security_classification\
```\
\
Search must itself be permission-controlled.\
\
---\
\
# 63.61 — Audit immutability\
\
The audit trail must be append-oriented.\
\
```text id=\"7m1q5x\"\
INSERT\
  ↓\
IMMUTABLE RECORD\
  ↓\
INDEX\
  ↓\
RETENTION\
```\
\
Avoid ordinary:\
\
```text id=\"c3x9k4\"\
UPDATE audit_event\
DELETE audit_event\
```\
\
for historical records.\
\
Corrections use a new audit event.\
\
---\
\
# 63.62 — Tamper evidence\
\
For stronger integrity, records can include:\
\
```text id=\"m8v4q2\"\
previous_hash\
event_hash\
```\
\
creating a chained integrity structure:\
\
```text\
AUDIT 1\
   ↓ hash\
AUDIT 2\
   ↓ hash\
AUDIT 3\
   ↓ hash\
AUDIT 4\
```\
\
This does not replace database security, access control, backups, or independent monitoring; it provides additional tamper-evidence.\
\
---\
\
# 63.63 — Audit retention\
\
Retention is policy-driven.\
\
Retention dimensions include:\
\
```text id=\"x1z7m4\"\
event category\
legal requirement\
regulatory requirement\
business requirement\
security requirement\
customer relationship\
legal hold\
investigation status\
```\
\
A legal hold must prevent eligible records from ordinary deletion.\
\
---\
\
# 63.64 — Audit export\
\
Export flow:\
\
```text id=\"p8c5y3\"\
EXPORT REQUEST\
      ↓\
AUTHORIZATION\
      ↓\
PURPOSE\
      ↓\
FILTER VALIDATION\
      ↓\
SENSITIVE-DATA CHECK\
      ↓\
APPROVAL IF REQUIRED\
      ↓\
EXPORT GENERATION\
      ↓\
PRIVATE STORAGE\
      ↓\
SHORT-LIVED ACCESS\
      ↓\
AUDIT\
```\
\
The export itself creates an audit record.\
\
---\
\
# 63.65 — Audit access control\
\
Example permissions:\
\
```text id=\"2v6q9m\"\
audit.read\
audit.read-sensitive\
audit.search\
audit.export\
audit.export-sensitive\
audit.retention.manage\
audit.integrity.verify\
audit.break-glass\
```\
\
Ordinary customer support should not automatically have unrestricted audit access.\
\
---\
\
# 63.66 — Audit monitoring\
\
Security monitoring consumes audit events.\
\
Example:\
\
```text id=\"n5x8q3\"\
50 customer profiles viewed\
by same staff actor\
in short period\
        ↓\
security monitoring\
        ↓\
anomaly\
        ↓\
alert\
        ↓\
investigation\
```\
\
The monitoring system should identify the activity without prematurely declaring wrongdoing.\
\
---\
\
# 63.67 — Audit and privacy\
\
Audit logging must balance accountability with data minimization.\
\
Do:\
\
```text id=\"m7q2c5\"\
customer_id\
resource_id\
action\
result\
timestamp\
authorization context\
```\
\
Avoid unnecessary copies of:\
\
```text id=\"x9v4n1\"\
identity documents\
full transaction payloads\
full card data\
credentials\
sensitive personal information\
```\
\
---\
\
# 63.68 — Audit and RLS\
\
Audit records themselves require database-level protection.\
\
Conceptually:\
\
```text id=\"f4y8s2\"\
Customer\
 ↓\
may access own permitted audit information\
\
Support\
 ↓\
limited customer/service audit\
\
Auditor\
 ↓\
broader read access\
\
Security\
 ↓\
security-sensitive audit\
\
Super Admin\
 ↓\
privileged access subject to audit\
```\
\
Even privileged access should be logged.\
\
---\
\
# 63.69 — Audit database structure\
\
Logical ownership:\
\
```text id=\"z7p3m6\"\
supabase/schemas/\
├── 95_audit_events.sql\
├── 96_audit_context.sql\
├── 97_audit_integrity.sql\
├── 98_audit_retention.sql\
├── 99_audit_exports.sql\
└── 100_audit_functions.sql\
```\
\
These are logical schema boundaries; previously applied production migrations remain immutable.\
\
---\
\
# 63.70 — Audit service architecture\
\
```text id=\"c8x2m5\"\
src/services/audit/\
├── audit-service.ts\
├── audit-writer.ts\
├── audit-context.ts\
├── audit-policy.ts\
├── audit-classification.ts\
├── audit-redaction.ts\
├── audit-integrity.ts\
├── audit-search.ts\
├── audit-export.ts\
├── audit-retention.ts\
├── audit-review.ts\
└── index.ts\
```\
\
---\
\
# 63.71 — Canonical audit writer\
\
Conceptually:\
\
```ts id=\"7r5v9c\"\
export interface AuditWriter {\
  record(event: AuditEvent): Promise\u003cvoid\u003e;\
\
  recordFinancialAction(\
    event: FinancialAuditEvent\
  ): Promise\u003cvoid\u003e;\
\
  recordAuthorization(\
    event: AuthorizationAuditEvent\
  ): Promise\u003cvoid\u003e;\
\
  recordSecurityAction(\
    event: SecurityAuditEvent\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
The writer is responsible for:\
\
```text\
classification\
redaction\
validation\
identity context\
authorization context\
persistence\
integrity metadata\
```\
\
---\
\
# 63.72 — Audit middleware\
\
HTTP/API actions can automatically establish:\
\
```text id=\"v4m8q1\"\
request_id\
correlation_id\
actor\
session\
device\
IP context\
user agent\
route\
```\
\
The domain layer then records the actual business action.\
\
This avoids relying on HTTP middleware alone for financial auditing.\
\
---\
\
# 63.73 — Financial audit example\
\
A customer sends ₦50,000.\
\
The resulting records conceptually include:\
\
```text id=\"x9m2v6\"\
AUDIT\
transfer.created\
\
AUDIT\
transfer.authorized\
\
AUDIT\
ledger.journal.posted\
\
AUDIT\
transfer.completed\
```\
\
and the business event stream contains:\
\
```text\
transfer.created\
transfer.authorized\
transfer.completed\
```\
\
The audit records answer:\
\
```text WHO?\
WHAT?\
WHEN?\
WHICH RESOURCE?\
WHICH AUTHORIZATION?\
WHAT RESULT?\
```\
\
The ledger answers:\
\
```text WHAT FINANCIAL VALUE MOVED?\
```\
\
---\
\
# 63.74 — Failed financial action\
\
Suppose a transfer is denied because the actor lacks permission.\
\
There should still be an audit event:\
\
```text id=\"k3y7p9\"\
transfer.approval.attempted\
result = DENIED\
permission = transfers.approve\
```\
\
No financial ledger entry is created.\
\
This distinction is essential:\
\
```text id=\"a5m8q2\"\
AUDIT OF ATTEMPT\
≠\
FINANCIAL TRANSACTION\
```\
\
---\
\
# 63.75 — State-change audit\
\
For controlled state changes:\
\
```text id=\"v2q7m5\"\
before:\
PENDING\
\
after:\
APPROVED\
```\
\
But the audit record must not become the authoritative state store.\
\
It documents the transition.\
\
The transaction aggregate remains authoritative.\
\
---\
\
# 63.76 — Sensitive staff access\
\
Example:\
\
```text id=\"f9x3m6\"\
STAFF\
 ↓\
opens customer KYC record\
 ↓\
authorization allowed\
 ↓\
audit:\
kyc.document.viewed\
```\
\
This allows later investigation of access patterns without storing the document itself in the audit row.\
\
---\
\
# 63.77 — Audit event severity\
\
Not all events have the same security significance.\
\
Suggested levels:\
\
```text id=\"k4m8v1\"\
INFO\
NOTICE\
WARNING\
HIGH\
CRITICAL\
```\
\
Examples:\
\
```text\
statement.downloaded → INFO\
\
authorization.denied → NOTICE\
\
break-glass.activated → HIGH\
\
audit.integrity.failed → CRITICAL\
```\
\
Severity is a classification for operational handling, not a judgment about the actor.\
\
---\
\
# 63.78 — Audit alerts\
\
Examples:\
\
```text id=\"q6x2m9\"\
Repeated authorization denials\
Mass customer-profile access\
Unexpected privileged access\
Break-glass activation\
Audit integrity failure\
Unexpected role escalation\
Large sensitive export\
Repeated failed administrative actions\
Unusual configuration changes\
Unexpected production deployment\
```\
\
These create security/operations alerts rather than automatically assigning intent.\
\
---\
\
# 63.79 — Audit correlation with events\
\
The relationship:\
\
```text id=\"s8m4q2\"\
BUSINESS EVENT\
event_id\
      │\
      └─────────────┐\
                    ▼\
AUDIT EVENT\
audit_event_id\
correlation_id\
causation_id\
```\
\
allows investigators to reconstruct the business workflow and the accountability trail separately.\
\
---\
\
# 63.80 — Audit testing\
\
Required tests:\
\
```text id=\"r4m7x2\"\
audit record created\
audit record immutable\
authorization denial audited\
financial action audited\
privileged action audited\
break-glass audited\
role change audited\
permission change audited\
sensitive read audited\
export audited\
retention policy enforced\
legal hold respected\
redaction enforced\
secret exclusion enforced\
RLS enforced\
audit search authorized\
audit export authorized\
integrity verification works\
duplicate audit handling\
transaction rollback behavior\
```\
\
---\
\
# 63.81 — Critical atomicity test\
\
For a financial action:\
\
```text id=\"q2m8v5\"\
BEGIN\
   financial state\
   ledger\
   audit\
   outbox\
COMMIT\
```\
\
If the transaction rolls back:\
\
```text id=\"h7x3n9\"\
financial change = absent\
ledger change = absent\
audit change = absent\
outbox event = absent\
```\
\
If the business action commits:\
\
```text id=\"d4m9q2\"\
financial change = present\
ledger = present\
audit = present\
outbox = present\
```\
\
This is one of the most important World Bank consistency guarantees.\
\
---\
\
# 63.82 — Audit lifecycle\
\
```text id=\"x5m2q8\"\
ACTION ATTEMPTED\
      ↓\
AUTHORIZATION\
      ↓\
ACTION EXECUTED\
      ↓\
RESULT\
      ↓\
AUDIT CREATED\
      ↓\
IMMUTABLE STORAGE\
      ↓\
INDEXED\
      ↓\
MONITORED\
      ↓\
RETAINED\
      ↓\
ARCHIVED / DISPOSED\
```\
\
Where a legal hold or investigation applies, disposal is blocked.\
\
---\
\
# 63.83 — Master audit invariants\
\
```text id=\"c7m4x9\"\
1. Audit records are append-oriented.\
2. Audit records are not financial source-of-truth.\
3. Financial actions create appropriate audit records.\
4. Failed privileged attempts can be audited.\
5. Authorization decisions are auditable.\
6. Break-glass access is always audited.\
7. Role changes are audited.\
8. Permission changes are audited.\
9. Sensitive data access is auditable.\
10. Audit records never contain credentials.\
11. Audit records never contain CVV/PIN/MFA secrets.\
12. Full PAN must not be stored.\
13. Audit payloads are minimized.\
14. Audit access is itself controlled.\
15. Audit exports are audited.\
16. Audit retention is policy-driven.\
17. Legal holds override ordinary disposal.\
18. Audit integrity can be independently verified.\
19. Audit events are correlated with business events.\
20. Audit events are correlated with requests.\
21. Financial audit records commit atomically with financial actions.\
22. Audit failures cannot silently erase accountability.\
23. Historical audit records are not rewritten to hide corrections.\
24. Privileged actions require stronger audit context.\
25. Audit monitoring feeds security operations.\
```\
\
---\
\
# 63.84 — Master audit architecture\
\
The complete World Bank accountability model is:\
\
```text id=\"h5q9m2\"\
                       ACTOR\
                         │\
                         ▼\
                  AUTHENTICATION\
                         │\
                         ▼\
                  AUTHORIZATION\
                         │\
                         ▼\
                       ACTION\
                         │\
              ┌──────────┴──────────┐\
              ▼                     ▼\
        BUSINESS STATE          AUDIT RECORD\
              │                     │\
              ▼                     ▼\
           LEDGER              IMMUTABLE LOG\
              │                     │\
              ▼                     ▼\
        DOMAIN EVENT           SECURITY MONITOR\
              │                     │\
              ▼                     ▼\
           OUTBOX              INVESTIGATION\
              │\
              ▼\
          CONSUMERS\
```\
\
### 
