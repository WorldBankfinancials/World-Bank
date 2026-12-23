# PHASE 61 — MASTER PERMISSIONS / RBAC MATRIX

PHASE 61 — MASTER PERMISSIONS / RBAC MATRIX\
\
## STATUS: ARCHITECTURE IN PROGRESS\
\
The central authorization principle is:\
\
\u003e **Authentication establishes who the actor is. Authorization determines what that actor may do, on which resource, within which scope, under which conditions.**\
\
The World Bank authorization model therefore becomes:\
\
```text\
ACTOR\
 ↓\
IDENTITY\
 ↓\
ROLE\
 ↓\
PERMISSION\
 ↓\
RESOURCE\
 ↓\
SCOPE\
 ↓\
CONDITIONS\
 ↓\
POLICY\
 ↓\
ALLOW / DENY\
 ↓\
AUDIT\
```\
\
---\
\
# 61.1 — Authorization architecture\
\
```text\
                    ACTOR\
                      │\
        ┌─────────────┴─────────────┐\
        ▼                           ▼\
     CUSTOMER                     STAFF\
        │                           │\
        │                    ┌──────┴──────┐\
        │                    ▼             ▼\
        │                  ROLE         ATTRIBUTES\
        │                    │             │\
        └──────────┬─────────┴─────────────┘\
                   ▼\
              PERMISSIONS\
                   │\
                   ▼\
              RESOURCE\
                   │\
                   ▼\
                SCOPE\
                   │\
                   ▼\
              CONDITIONS\
                   │\
                   ▼\
             AUTHORIZATION\
                   │\
             ┌─────┴─────┐\
             ▼           ▼\
           ALLOW        DENY\
             │\
             ▼\
           AUDIT\
```\
\
---\
\
# 61.2 — Authorization layers\
\
World Bank uses multiple authorization layers rather than relying on one role check.\
\
```text\
1. Authentication\
2. Role authorization\
3. Permission authorization\
4. Resource ownership\
5. Organization scope\
6. Attribute-based policy\
7. State validation\
8. Separation of duties\
9. Risk/step-up controls\
10. Database RLS\
```\
\
Example:\
\
A staff member may possess:\
\
```text\
transfers.approve\
```\
\
but that does not automatically allow approval of:\
\
- every transfer,\
- transfers outside their organization,\
- their own transfer,\
- a transfer exceeding their approval limit,\
- a transfer already approved,\
- a transfer requiring two-person approval.\
\
---\
\
# 61.3 — Customer roles\
\
Customer authorization is primarily resource- and ownership-based.\
\
```text\
CUSTOMER\
BUSINESS_CUSTOMER\
JOINT_ACCOUNT_MEMBER\
ACCOUNT_DELEGATE\
AUTHORIZED_SIGNATORY\
```\
\
A customer should not receive broad administrative permissions merely because they own an account.\
\
Instead:\
\
```text\
customer identity\
+\
resource ownership\
+\
product entitlement\
+\
account relationship\
```\
\
determine access.\
\
---\
\
# 61.4 — Staff roles\
\
Core staff roles:\
\
```text\
SUPER_ADMIN\
BANK_ADMIN\
OPERATIONS_ADMIN\
FINANCE_ADMIN\
COMPLIANCE_OFFICER\
KYC_OFFICER\
FRAUD_ANALYST\
TRANSACTION_REVIEWER\
CUSTOMER_SUPPORT\
AUDITOR\
READ_ONLY\
```\
\
Specialized roles:\
\
```text\
TREASURY_OFFICER\
ACCOUNTING_OFFICER\
SETTLEMENT_OFFICER\
RECONCILIATION_OFFICER\
AML_ANALYST\
MODEL_OWNER\
MODEL_VALIDATOR\
MODEL_RISK_REVIEWER\
MODEL_APPROVER\
DEPLOYMENT_OPERATOR\
SECURITY_OPERATOR\
SOC_ANALYST\
DR_OPERATOR\
RELEASE_MANAGER\
```\
\
---\
\
# 61.5 — Permission naming convention\
\
Canonical format:\
\
```text\
resource.action\
```\
\
Examples:\
\
```text\
customers.read\
customers.update\
\
accounts.read\
accounts.create\
accounts.freeze\
accounts.close\
\
transactions.read\
transactions.create\
transactions.reverse\
\
transfers.read\
transfers.create\
transfers.approve\
transfers.cancel\
\
audit.read\
audit.export\
```\
\
For complex operations:\
\
```text\
model-governance.deploy\
model-governance.rollback\
disaster-recovery.failover\
production-launch.approve\
```\
\
---\
\
# 61.6 — Customer permissions\
\
Core customer permissions:\
\
```text\
customers.read_self\
customers.update_self\
\
accounts.read_self\
accounts.create_self\
accounts.freeze_self\
accounts.close_self\
\
wallets.read_self\
wallets.create_self\
wallets.fund_self\
wallets.withdraw_self\
\
transactions.read_self\
\
transfers.read_self\
transfers.create_self\
transfers.cancel_self\
\
payments.read_self\
payments.create_self\
payments.cancel_self\
payments.refund_self\
\
beneficiaries.read_self\
beneficiaries.create_self\
beneficiaries.update_self\
beneficiaries.delete_self\
\
cards.read_self\
cards.activate_self\
cards.freeze_self\
cards.unfreeze_self\
cards.replace_self\
\
statements.read_self\
documents.read_self\
\
notifications.read_self\
communications.read_self\
communications.preferences_self\
\
profile.read_self\
profile.update_self\
\
security.read_self\
security.update_self\
devices.read_self\
devices.revoke_self\
```\
\
The `_self` distinction is important.\
\
It prevents accidental interpretation of:\
\
```text\
customers.read\
```\
\
as permission to read another customer's record.\
\
---\
\
# 61.7 — Customer resource scope\
\
Customer authorization uses:\
\
```text\
SELF\
OWNED_RESOURCE\
AUTHORIZED_RESOURCE\
```\
\
For example:\
\
```text\
GET /accounts/:id\
```\
\
requires:\
\
```text\
authenticated customer\
+\
account belongs to customer\
```\
\
A valid account ID alone is never authorization.\
\
---\
\
# 61.8 — Business banking roles\
\
Business roles:\
\
```text\
OWNER\
ADMIN\
FINANCE_MANAGER\
ACCOUNTANT\
PAYMENT_MAKER\
PAYMENT_CHECKER\
PAYROLL_MANAGER\
VIEWER\
AUDITOR\
```\
\
Their capabilities differ.\
\
### OWNER\
\
Can manage:\
\
```text\
organization\
members\
roles\
accounts\
financial controls\
approvals\
```\
\
subject to bank-level controls.\
\
### ADMIN\
\
Can manage:\
\
```text\
members\
organization settings\
roles\
non-financial configuration\
```\
\
but does not automatically gain unrestricted financial execution.\
\
### PAYMENT_MAKER\
\
Can:\
\
```text\
create payment\
submit payment\
view payment status\
```\
\
but may be prohibited from approving their own payment.\
\
### PAYMENT_CHECKER\
\
Can:\
\
```text\
review payment\
approve payment\
reject payment\
```\
\
subject to approval limits.\
\
---\
\
# 61.9 — Maker-checker\
\
Critical corporate operations follow:\
\
```text\
MAKER\
 ↓\
SUBMIT\
 ↓\
POLICY CHECK\
 ↓\
CHECKER\
 ↓\
APPROVAL\
 ↓\
EXECUTION\
```\
\
The system must enforce:\
\
```text\
maker != checker\
```\
\
when separation of duties is required.\
\
---\
\
# 61.10 — Approval limits\
\
Permissions can be conditional.\
\
Example:\
\
```ts id=\"x6p4m2\"\
type ApprovalPolicy = {\
  permission: \"transfers.approve\";\
  currency: string;\
  maximumAmount: string;\
  requiresSecondApprovalAbove?: string;\
};\
```\
\
Therefore:\
\
```text\
₦100,000 transfer\
```\
\
may require one checker while:\
\
```text\
₦50,000,000 transfer\
```\
\
requires multiple approvals.\
\
The exact thresholds belong in configuration/policy data, not hard-coded UI logic.\
\
---\
\
# 61.11 — Core account permissions\
\
```text\
accounts.read\
accounts.create\
accounts.update\
accounts.freeze\
accounts.unfreeze\
accounts.restrict\
accounts.unrestrict\
accounts.close\
accounts.reopen\
accounts.view-sensitive\
```\
\
High-risk permissions:\
\
```text\
accounts.close\
accounts.reopen\
accounts.view-sensitive\
```\
\
require stronger controls.\
\
---\
\
# 61.12 — Wallet permissions\
\
```text\
wallets.read\
wallets.create\
wallets.update\
wallets.freeze\
wallets.unfreeze\
wallets.withdraw\
wallets.adjust\
```\
\
`wallets.adjust` is privileged and should never mean arbitrary balance editing.\
\
Any legitimate financial adjustment must create an appropriate financial record and ledger entry.\
\
---\
\
# 61.13 — Transaction permissions\
\
```text\
transactions.read\
transactions.create\
transactions.view-sensitive\
transactions.reverse\
transactions.export\
transactions.reconcile\
```\
\
Critical:\
\
```text\
transactions.reverse\
```\
\
must not mean:\
\
```text\
UPDATE transactions SET amount = ...\
```\
\
It means:\
\
```text\
authorized reversal workflow\
        ↓\
new transaction\
        ↓\
new balancing journal\
```\
\
---\
\
# 61.14 — Transfer permissions\
\
```text\
transfers.read\
transfers.create\
transfers.update\
transfers.cancel\
transfers.approve\
transfers.execute\
transfers.return\
transfers.recall\
transfers.reverse\
transfers.reconcile\
transfers.export\
```\
\
These should be independently assignable.\
\
Someone who can inspect transfers does not automatically gain execution capability.\
\
---\
\
# 61.15 — Payment permissions\
\
```text\
payments.read\
payments.create\
payments.authorize\
payments.capture\
payments.cancel\
payments.refund\
payments.reverse\
payments.reconcile\
```\
\
Refunds and reversals are distinct permissions.\
\
---\
\
# 61.16 — Card permissions\
\
```text\
cards.read\
cards.issue\
cards.activate\
cards.freeze\
cards.unfreeze\
cards.block\
cards.replace\
cards.update-controls\
cards.update-limits\
cards.view-sensitive\
cards.reconcile\
```\
\
`cards.view-sensitive` should remain extremely restricted.\
\
---\
\
# 61.17 — KYC/KYB permissions\
\
KYC:\
\
```text\
kyc.read\
kyc.create\
kyc.submit\
kyc.review\
kyc.request-information\
kyc.approve\
kyc.reject\
kyc.suspend\
kyc.reverify\
kyc.export\
```\
\
KYB:\
\
```text\
kyb.read\
kyb.create\
kyb.review\
kyb.request-information\
kyb.approve\
kyb.reject\
kyb.suspend\
```\
\
Decision permissions should be separate from ordinary viewing.\
\
---\
\
# 61.18 — AML permissions\
\
```text\
aml.read\
aml.search\
aml.create-case\
aml.assign\
aml.investigate\
aml.request-information\
aml.escalate\
aml.resolve\
aml.approve\
aml.export\
```\
\
Access to sensitive AML information must be limited.\
\
Customer-service employees must not automatically receive AML investigation details.\
\
---\
\
# 61.19 — Fraud permissions\
\
```text\
fraud.read\
fraud.search\
fraud.create-case\
fraud.assign\
fraud.investigate\
fraud.hold\
fraud.release-hold\
fraud.block\
fraud.unblock\
fraud.resolve\
fraud.escalate\
fraud.export\
```\
\
Fraud analysts may see information that ordinary support agents cannot.\
\
---\
\
# 61.20 — Risk permissions\
\
```text\
risk.read\
risk.evaluate\
risk.review\
risk.override\
risk.configure\
risk.export\
```\
\
`risk.override` requires strong controls because it can affect financial decisioning.\
\
---\
\
# 61.21 — Model governance permissions\
\
```text\
model-governance.models.read\
model-governance.models.create\
model-governance.versions.create\
model-governance.validate\
model-governance.approve\
model-governance.deploy\
model-governance.rollback\
model-governance.monitor\
model-governance.override\
model-governance.audit\
```\
\
Separation:\
\
```text\
MODEL_DEVELOPER\
        ≠\
MODEL_VALIDATOR\
        ≠\
MODEL_APPROVER\
        ≠\
DEPLOYMENT_OPERATOR\
```\
\
where organizational policy requires separation.\
\
---\
\
# 61.22 — Customer-service permissions\
\
```text\
customer-service.customers.search\
customer-service.customer360.read\
customer-service.cases.read\
customer-service.cases.create\
customer-service.cases.update\
customer-service.cases.assign\
customer-service.cases.escalate\
customer-service.cases.resolve\
customer-service.notes.create\
customer-service.internal-notes.read\
customer-service.chat.read\
customer-service.chat.respond\
customer-service.callbacks.create\
```\
\
Support access to customer data should be:\
\
```text\
purpose-limited\
scope-limited\
audited\
redacted\
```\
\
---\
\
# 61.23 — CRM permissions\
\
```text\
crm.profiles.read\
crm.profiles.update\
crm.interactions.read\
crm.interactions.create\
crm.relationships.read\
crm.relationships.update\
crm.segmentation.read\
crm.tasks.create\
crm.tasks.assign\
crm.notes.read\
crm.notes.create\
```\
\
CRM permissions do not automatically authorize financial changes.\
\
---\
\
# 61.24 — Communications permissions\
\
```text\
communications.read\
communications.preferences.read\
communications.preferences.update\
\
communications.templates.read\
communications.templates.create\
communications.templates.update\
communications.templates.approve\
communications.templates.archive\
\
communications.deliveries.read\
communications.retry\
\
communications.campaigns.read\
communications.campaigns.create\
communications.campaigns.approve\
communications.campaigns.pause\
```\
\
Marketing campaign permissions remain separate from mandatory transactional communications.\
\
---\
\
# 61.25 — Document permissions\
\
```text\
documents.read\
documents.create\
documents.update\
documents.archive\
documents.download\
documents.export\
documents.delete\
```\
\
Deletion is heavily restricted by retention/legal-hold requirements.\
\
---\
\
# 61.26 — Statement permissions\
\
```text\
statements.read\
statements.generate\
statements.export\
statements.reissue\
statements.admin-view\
```\
\
Statements are generated from authoritative financial records.\
\
---\
\
# 61.27 — Reporting permissions\
\
```text\
reporting.read\
reporting.create\
reporting.run\
reporting.export\
reporting.schedule\
reporting.approve\
reporting.regulatory-submit\
```\
\
Regulatory submission requires specialized authorization.\
\
---\
\
# 61.28 — Reconciliation permissions\
\
```text\
reconciliation.read\
reconciliation.run\
reconciliation.investigate\
reconciliation.resolve\
reconciliation.approve\
reconciliation.export\
```\
\
A reconciliation officer should not automatically gain unrestricted ledger-editing capabilities.\
\
---\
\
# 61.29 — Settlement permissions\
\
```text\
settlement.read\
settlement.create\
settlement.process\
settlement.approve\
settlement.reconcile\
settlement.reverse\
```\
\
Settlement execution is high-risk.\
\
---\
\
# 61.30 — Treasury permissions\
\
```text\
treasury.read\
treasury.positions.read\
treasury.liquidity.read\
treasury.cash.read\
treasury.funding.create\
treasury.funding.approve\
treasury.stress.run\
treasury.export\
```\
\
Treasury permissions should be isolated from ordinary customer-support roles.\
\
---\
\
# 61.31 — Accounting permissions\
\
```text\
accounting.read\
accounting.journal.read\
accounting.adjustment.create\
accounting.adjustment.submit\
accounting.adjustment.approve\
accounting.period.close\
accounting.period.lock\
accounting.period.reopen\
accounting.statement.approve\
```\
\
`accounting.period.reopen` is particularly sensitive.\
\
It should require elevated authorization and a reason.\
\
---\
\
# 61.32 — Data-platform permissions\
\
```text\
data.read\
data.source.read\
data.ingestion.read\
data.quality.read\
data.lineage.read\
\
data.export\
data.export-sensitive\
data.masked-read\
data.unmasked-read\
\
analytics.dashboard.read\
analytics.dashboard.manage\
metrics.read\
metrics.manage\
```\
\
PII-sensitive analytics require additional authorization.\
\
---\
\
# 61.33 — Disaster-recovery permissions\
\
```text\
dr.read\
dr.backups.read\
dr.restore.request\
dr.restore.approve\
dr.restore.execute\
dr.failover.request\
dr.failover.approve\
dr.failover.execute\
dr.failback.request\
dr.failback.approve\
dr.failback.execute\
dr.exercise.create\
dr.exercise.execute\
```\
\
A person who can request failover should not necessarily be able to execute it.\
\
---\
\
# 61.34 — Security operations permissions\
\
```text\
security.events.read\
security.alerts.read\
security.alerts.acknowledge\
security.incidents.create\
security.incidents.investigate\
security.incidents.contain\
security.incidents.resolve\
security.forensics.read\
security.threat-intelligence.manage\
security.rules.manage\
security.break-glass.approve\
```\
\
---\
\
# 61.35 — Testing permissions\
\
```text\
testing.suites.read\
testing.suites.manage\
testing.runs.create\
testing.results.read\
testing.release-gates.read\
testing.release-gates.override\
testing.quarantine\
testing.approve\
```\
\
Release-gate override is heavily restricted.\
\
---\
\
# 61.36 — Performance permissions\
\
```text\
performance.read\
performance.profile.create\
performance.run\
performance.results.read\
performance.thresholds.manage\
performance.capacity.manage\
```\
\
---\
\
# 61.37 — Production-launch permissions\
\
```text\
production-launch.read\
production-launch.create\
production-launch.preflight\
production-launch.approve\
production-launch.deploy\
production-launch.verify\
production-launch.rollback\
```\
\
Critical separation:\
\
```text\
developer\
   ≠\
release approver\
   ≠\
production operator\
```\
\
where required by the control model.\
\
---\
\
# 61.38 — Role-to-permission model\
\
Conceptually:\
\
```text\
roles\
  ↓\
role_permissions\
  ↓\
permissions\
```\
\
Database entities:\
\
```sql id=\"9z5y2x\"\
roles\
permissions\
role_permissions\
user_roles\
```\
\
Business banking adds:\
\
```text\
organization_roles\
organization_members\
organization_role_permissions\
```\
\
---\
\
# 61.39 — Scope model\
\
Permissions can be scoped:\
\
```text\
GLOBAL\
CUSTOMER\
ACCOUNT\
ORGANIZATION\
BRANCH\
REGION\
DEPARTMENT\
QUEUE\
CASE\
TRANSACTION\
```\
\
Example:\
\
```text\
transfers.approve\
```\
\
may be:\
\
```text\
organization = ACME LTD\
maximum = ₦5,000,000\
```\
\
rather than globally unlimited.\
\
---\
\
# 61.40 — Attribute-based authorization\
\
RBAC alone is insufficient.\
\
ABAC conditions can include:\
\
```text\
actor role\
actor department\
organization\
resource owner\
resource state\
transaction amount\
currency\
risk level\
geography\
time\
approval count\
device trust\
MFA status\
break-glass status\
```\
\
Example:\
\
```text\
ALLOW transfers.approve\
IF\
  role = PAYMENT_CHECKER\
  AND organization_id = resource.organization_id\
  AND actor_id != resource.created_by\
  AND amount \u003c= approval_limit\
  AND resource.status = PENDING_APPROVAL\
```\
\
---\
\
# 61.41 — RLS alignment\
\
Application authorization and database authorization must reinforce each other.\
\
```text\
REQUEST\
 ↓\
APPLICATION AUTHORIZATION\
 ↓\
DATABASE RLS\
```\
\
If application code contains a bug, RLS should still prevent unauthorized data access wherever practical.\
\
RLS is not a replacement for application authorization.\
\
---\
\
# 61.42 — Separation of duties\
\
High-risk combinations should be explicitly controlled.\
\
Examples:\
\
```text\
MODEL_DEVELOPER\
≠ MODEL_APPROVER\
\
PAYMENT_MAKER\
≠ PAYMENT_CHECKER\
\
TRANSFER_CREATOR\
≠ TRANSFER_APPROVER\
\
DR_REQUESTER\
≠ DR_APPROVER\
\
PRODUCTION_DEPLOYER\
≠ PRODUCTION_APPROVER\
\
RECONCILIATION_OPERATOR\
≠ RECONCILIATION_APPROVER\
```\
\
Exceptions require an explicit break-glass or emergency process.\
\
---\
\
# 61.43 — Break-glass access\
\
Break-glass access requires:\
\
```text\
request\
 ↓\
reason\
 ↓\
authorization\
 ↓\
time-limited access\
 ↓\
activity monitoring\
 ↓\
audit\
 ↓\
automatic expiry\
 ↓\
post-event review\
```\
\
It must never become a permanent administrative shortcut.\
\
---\
\
# 61.44 — Authorization decision object\
\
A centralized policy engine can return:\
\
```ts id=\"q5n2v8\"\
export interface AuthorizationDecision {\
  allowed: boolean;\
\
  actorId: string;\
  permission: string;\
\
  resourceType?: string;\
  resourceId?: string;\
\
  scope?: string;\
\
  reasons: string[];\
\
  requiresStepUp?: boolean;\
  requiresApproval?: boolean;\
\
  policyVersion: string;\
}\
```\
\
This makes authorization explainable internally without exposing confidential policy details to customers.\
\
---\
\
# 61.45 — Authorization service\
\
Canonical interface:\
\
```ts id=\"m8x4q2\"\
export interface AuthorizationService {\
  can(\
    actor: AuthorizationActor,\
    permission: string,\
    resource?: AuthorizationResource\
  ): Promise\u003cAuthorizationDecision\u003e;\
\
  require(\
    actor: AuthorizationActor,\
    permission: string,\
    resource?: AuthorizationResource\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Application services use this rather than scattering role checks everywhere.\
\
---\
\
# 61.46 — Avoid scattered authorization\
\
Bad:\
\
```ts id=\"2r8m5k\"\
if (user.role === \"admin\") {\
  // allow\
}\
```\
\
Better:\
\
```ts id=\"x7p3n9\"\
await authorization.require(\
  actor,\
  \"transfers.approve\",\
  transfer\
);\
```\
\
Then policy evaluation handles:\
\
```text\
role\
permission\
scope\
ownership\
state\
amount\
SoD\
risk\
MFA\
```\
\
---\
\
# 61.47 — Permission matrix example\
\
| Capability | Customer | Support | Fraud | Finance | Compliance | Super Admin |\
|---|---:|---:|---:|---:|---:|---:|\
| View own account | ✓ | — | — | — | — | controlled |\
| View assigned customer | — | ✓ | ✓ | ✓ | ✓ | ✓ |\
| Create transfer | ✓ | — | — | ✓ | — | ✓ |\
| Approve transfer | — | — | — | ✓ | — | ✓ |\
| Reverse transaction | — | — | restricted | ✓ | restricted | ✓ |\
| Review KYC | — | limited | — | — | ✓ | ✓ |\
| Review fraud case | — | — | ✓ | — | ✓ | ✓ |\
| Export audit | — | — | restricted | restricted | ✓ | ✓ |\
| Failover production | — | — | — | — | — | tightly controlled |\
\
This matrix is illustrative; the canonical permission registry, not a role label, determines actual access.\
\
---\
\
# 61.48 — Permission inheritance\
\
Avoid uncontrolled role inheritance.\
\
If inheritance is used:\
\
```text\
READ_ONLY\
   ↓\
AUDITOR\
```\
\
must be explicit.\
\
A role should never unexpectedly inherit:\
\
```text\
financial.execute\
```\
\
simply because it inherited:\
\
```text\
financial.read\
```\
\
Read and write permissions remain independently defined.\
\
---\
\
# 61.49 — Deny rules\
\
The authorization system should support explicit denial for sensitive circumstances.\
\
Examples:\
\
```text\
account restricted\
customer suspended\
employee suspended\
organization suspended\
device untrusted\
MFA missing\
case restricted\
legal hold\
transaction locked\
period closed\
```\
\
The evaluation becomes:\
\
```text\
BASE PERMISSION\
        ↓\
RESOURCE POLICY\
        ↓\
STATE POLICY\
        ↓\
SECURITY POLICY\
        ↓\
DENY OVERRIDE\
        ↓\
FINAL DECISION\
```\
\
---\
\
# 61.50 — Authorization audit\
\
Sensitive authorization decisions should produce audit information such as:\
\
```text\
AUTHORIZATION_GRANTED\
AUTHORIZATION_DENIED\
PERMISSION_ASSIGNED\
PERMISSION_REVOKED\
ROLE_ASSIGNED\
ROLE_REVOKED\
SCOPE_CHANGED\
BREAK_GLASS_REQUESTED\
BREAK_GLASS_APPROVED\
BREAK_GLASS_EXPIRED\
PRIVILEGED_ACCESS_USED\
```\
\
For high-volume ordinary reads, logging strategy can be optimized while retaining sufficient security/audit coverage.\
\
---\
\
# 61.51 — Permission changes\
\
Changing permissions is itself privileged.\
\
Workflow:\
\
```text\
REQUEST\
 ↓\
VALIDATE\
 ↓\
APPROVAL\
 ↓\
ASSIGN\
 ↓\
AUDIT\
 ↓\
CACHE INVALIDATION\
 ↓\
EFFECTIVE\
```\
\
Authorization caches must be invalidated promptly when permissions change.\
\
---\
\
# 61.52 — Revocation\
\
When a privileged employee loses access:\
\
```text\
ROLE REVOKED\
 ↓\
PERMISSION CACHE INVALIDATED\
 ↓\
ACTIVE SESSION RE-EVALUATED\
 ↓\
TOKENS/SESSIONS REVOKED WHERE REQUIRED\
 ↓\
AUDIT\
```\
\
Access revocation must not depend solely on the user logging out voluntarily.\
\
---\
\
# 61.53 — Service-to-service authorization\
\
Internal services do not receive unrestricted access.\
\
Use service identities:\
\
```text\
ledger-service\
payments-service\
risk-service\
communications-worker\
reconciliation-worker\
dr-service\
analytics-worker\
```\
\
Each receives only the permissions it requires.\
\
Example:\
\
```text\
communications-worker\
```\
\
should not have:\
\
```text\
ledger.write\
```\
\
---\
\
# 61.54 — System permissions\
\
System-level permissions include:\
\
```text\
jobs.execute\
outbox.process\
reconciliation.execute\
settlement.execute\
statement.generate\
data.ingest\
analytics.refresh\
model.evaluate\
communications.deliver\
dr.validate\
```\
\
Workers receive narrow permissions rather than a universal service role.\
\
---\
\
# 61.55 — Least privilege\
\
The final authorization rule is:\
\
```text\
ALLOW ONLY WHAT IS REQUIRED\
```\
\
Not:\
\
```text\
ALLOW EVERYTHING\
AND AUDIT LATER\
```\
\
Especially for:\
\
```text\
ledger\
customer data\
KYC\
AML\
fraud\
documents\
payments\
transfers\
DR\
production\
secrets\
```\
\
---\
\
# 61.56 — Master permission registry\
\
The canonical registry belongs conceptually under:\
\
```text id=\"k8p2v6\"\
src/security/authorization/\
├── permissions.ts\
├── roles.ts\
├── policies.ts\
├── scopes.ts\
├── conditions.ts\
├── authorization-service.ts\
├── role-service.ts\
├── permission-service.ts\
├── break-glass.ts\
├── cache.ts\
└── index.ts\
```\
\
Database:\
\
```text id=\"q4n7m1\"\
supabase/schemas/04_roles_permissions.sql\
```\
\
The database and TypeScript definitions must remain synchronized through validation/code generation where appropriate.\
\
---\
\
# 61.57 — Permission consistency checks\
\
CI should detect:\
\
```text\
permission used in code\
but not registered\
\
permission registered\
but never documented\
\
role references missing permission\
\
route references missing permission\
\
permission has no audit policy\
\
privileged permission has no SoD policy\
\
sensitive permission lacks MFA requirement\
```\
\
This prevents authorization drift.\
\
---\
\
# 61.58 — API authorization integration\
\
Every protected route follows:\
\
```ts id=\"m2v7x9\"\
const context = await authenticateRequest(request);\
\
await authorization.require(\
  context.actor,\
  \"transfers.create\"\
);\
\
const input = CreateTransferSchema.parse(\
  await request.json()\
);\
\
const result =\
  await transferApplication.create(\
    context,\
    input\
  );\
```\
\
The application service performs deeper resource/state checks.\
\
---\
\
# 61.59 — Database authorization integration\
\
The complete chain is:\
\
```text\
API\
 ↓\
Authorization Service\
 ↓\
Application Policy\
 ↓\
Repository\
 ↓\
Supabase RLS\
 ↓\
Postgres constraints\
```\
\
This provides defense in depth.\
\
---\
\
# 61.60 — Master authorization invariants\
\
```text\
1. Authentication never implies authorization.\
2. Role never implies unrestricted resource access.\
3. Permission never bypasses ownership.\
4. Ownership never bypasses state rules.\
5. Staff access is scope-limited.\
6. Business access is organization-limited.\
7. RLS protects database boundaries.\
8. High-risk operations require stronger controls.\
9. Maker cannot approve own transaction when SoD applies.\
10. Privileged access is audited.\
11. Break-glass access is temporary.\
12. Permission changes are audited.\
13. Revocation propagates promptly.\
14. Service accounts use least privilege.\
15. Workers receive narrow permissions.\
16. Sensitive data requires explicit access.\
17. Financial execution requires appropriate authorization.\
18. Authorization policies are versioned.\
19. Authorization decisions are testable.\
20. Authorization failures never leak sensitive information.\
```\
\
---\
\
# 61.61 — 
