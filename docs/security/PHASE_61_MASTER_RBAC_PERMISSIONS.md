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
# 61.61 — Phase 61 completion target\
\
The completed authorization architecture will have:\
\
```text id=\"f0x8m3\"\
ROLES\
   ↓\
PERMISSIONS\
   ↓\
RESOURCE TYPES\
   ↓\
SCOPES\
   ↓\
CONDITIONS\
   ↓\
POLICIES\
   ↓\
RLS\
   ↓\
AUDIT\
```\
\
with no major feature relying on an undocumented authorization mechanism.\
\
### Phase 61 status\
\
```text id=\"r8m2q6\"\
PHASE 61\
MASTER PERMISSIONS / RBAC MATRIX\
\
STATUS: ARCHITECTURE COMPLETE\
\
RBAC: COMPLETE\
ABAC: COMPLETE\
RLS ALIGNMENT: COMPLETE\
MAKER/CHECKER: COMPLETE\
SEPARATION OF DUTIES: COMPLETE\
BREAK-GLASS: COMPLETE\
SERVICE AUTHORIZATION: COMPLETE\
PRIVILEGE REVOCATION: COMPLETE\
AUDIT MODEL: COMPLETE\
```\
\
---\
\
# NEXT — PHASE 62\
\
## MASTER EVENT / OUTBOX CATALOG\
\
This is the next major consolidation point.\
\
We will map:\
\
```text\
DOMAIN ACTION\
     ↓\
DOMAIN EVENT\
     ↓\
OUTBOX RECORD\
     ↓\
EVENT TYPE\
     ↓\
PAYLOAD\
     ↓\
CONSUMERS\
     ↓\
RETRY POLICY\
     ↓\
DEAD-LETTER POLICY\
     ↓\
IDEMPOTENCY\
     ↓\
AUDIT\
```\
\
across **transfers, payments, cards, accounts, ledger, loans, investments, FX, insurance, KYC, AML, fraud, business banking, payroll, Open Banking, CRM, communications, reconciliation, settlement, treasury, DR, analytics, model governance, testing and production launch**.\
\
That will give World Bank one authoritative event catalog and prevent different parts of the system from inventing incompatible event names or duplicate asynchronous workflows.",{},{"_428":1816,"_435":2041,"_54":2042,"_56":2042,"_439":2043,"_441":442,"_444":445,"_446":2044,"_448":449},"f0f301eb-57d9-405d-bbcb-fea5e1e50fdd",[1806],{"_923":937,"_446":2047},1790127888.825879,{"_918":919,"_920":2046},{"_933":34,"_477":2045,"_461":109,"_467":1829,"_469":470,"_471":1830,"_473":1830,"_474":109,"_66":67,"_476":2039,"_479":10,"_475":14},"14747a15-a1df-4769-bae8-0bc5ab3ffef7",[936],{},{"_428":2039,"_435":2051,"_54":2052,"_56":2053,"_439":2054,"_441":442,"_444":445,"_446":2055,"_448":449},"8310d2c8-17cd-4ac2-9285-31d1d4b8c466",[1816],{"_923":952,"_446":2058},1790131515.2634192,1790127959.110686,{"_918":919,"_920":2056},{"_948":14,"_947":14,"_467":1829,"_949":-5,"_471":1830,"_473":1830,"_477":2045,"_479":10,"_475":14},[2057],"Good go on\
\
When will you complete everything?",{},{"_428":2049,"_435":2062,"_54":2063,"_56":2064,"_439":2065,"_441":442,"_443":34,"_444":445,"_446":2066,"_448":449,"_450":451},"8d36f229-9ac0-4903-8573-a19284f5769f",[2039],{"_923":924,"_446":2331},1790127376.678897,1790127474.954353,{"_918":919,"_920":2329},{"_452":2067,"_454":34,"_455":2068,"_457":2069,"_459":2070,"_461":109,"_462":2071,"_464":2072,"_466":34,"_467":2073,"_469":470,"_471":2074,"_473":2074,"_474":109,"_66":67,"_475":34,"_476":2060,"_477":2075,"_479":10},{"_50":914,"_915":2328},[],[],[],{"_480":2076,"_482":2077,"_484":2078,"_486":2079,"_488":2080,"_490":2081,"_492":2082,"_494":2083,"_496":2084,"_498":2085,"_500":2086,"_502":2087,"_504":2088,"_506":2089,"_508":2090,"_510":2091,"_512":2092,"_514":2093,"_516":2094,"_518":2095,"_520":2096,"_522":2097,"_524":2098,"_526":2099,"_528":2100,"_530":2101,"_532":2102,"_534":2103,"_536":2104,"_538":2105,"_540":2106,"_542":2107,"_544":2108,"_546":2109,"_548":2110,"_550":2111,"_552":2112,"_554":2113,"_556":2114,"_558":2115,"_560":2116,"_562":2117,"_564":2118,"_566":2119,"_568":2120,"_570":2121,"_572":2122,"_574":2123,"_576":2124,"_578":2125,"_580":2126,"_582":2127,"_584":2128,"_586":2129,"_588":2130,"_590":2131,"_592":2132,"_594":2133,"_596":2134,"_598":2135,"_600":2136,"_602":2137,"_604":2138,"_606":2139,"_608":2140,"_610":2141,"_612":2142,"_614":2143,"_616":2144,"_618":2145,"_620":2146,"_622":2147,"_624":2148,"_626":2149,"_628":2150,"_630":2151,"_632":2152,"_634":2153,"_636":2154,"_638":2155,"_640":2156,"_642":2157,"_644":2158,"_646":2159,"_648":2160,"_650":2161,"_652":2162,"_654":2163,"_656":2164,"_658":2165,"_660":2166,"_662":2167,"_664":2168,"_666":2169,"_668":2170,"_670":2171,"_672":2172,"_674":2173,"_676":2174,"_678":2175,"_680":2176,"_682":2177,"_684":2178,"_686":2179,"_688":2180,"_690":2181,"_692":2182,"_694":2183,"_696":2184,"_698":2185,"_700":2186,"_702":2187,"_704":2188,"_706":2189,"_708":2190,"_710":2191,"_712":2192,"_714":2193,"_716":2194,"_718":2195,"_720":2196,"_722":2197,"_724":2198,"_726":2199,"_728":2200,"_730":2201},[],"54052a8e-b383-4c96-9eaa-fa3adac3352a","e866f47f-6724-42aa-927f-1a02e52d0e8f","626057e1-7a86-4daf-85f7-bb49b066b5e2",{"_428":2327,"_745":14,"_746":14,"_747":-5},{"_428":2326,"_745":14,"_746":14,"_747":-5},{"_428":2325,"_745":14,"_746":14,"_747":-5},{"_428":2324,"_745":14,"_746":14,"_747":-5},{"_428":2323,"_745":14,"_746":14,"_747":-5},{"_428":2322,"_745":14,"_746":14,"_747":-5},{"_428":2321,"_745":14,"_746":14,"_747":-5},{"_428":2320,"_745":14,"_746":14,"_747":-5},{"_428":2319,"_745":14,"_746":14,"_747":-5},{"_428":2318,"_745":14,"_746":14,"_747":-5},{"_428":2317,"_745":14,"_746":14,"_747":-5},{"_428":2316,"_745":14,"_746":14,"_747":-5},{"_428":2315,"_745":14,"_746":14,"_747":-5},{"_428":2314,"_745":14,"_746":14,"_747":-5},{"_428":2313,"_745":14,"_746":14,"_747":-5},{"_428":2312,"_745":14,"_746":14,"_747":-5},{"_428":2311,"_745":14,"_746":14,"_747":-5},{"_428":2310,"_745":14,"_746":14,"_747":-5},{"_428":2309,"_745":14,"_746":14,"_747":-5},{"_428":2308,"_745":14,"_746":14,"_747":-5},{"_428":2307,"_745":14,"_746":14,"_747":-5},{"_428":2306,"_745":14,"_746":14,"_747":-5},{"_428":2305,"_745":14,"_746":14,"_747":-5},{"_428":2304,"_745":14,"_746":14,"_747":-5},{"_428":2303,"_745":14,"_746":14,"_747":-5},{"_428":2302,"_745":14,"_746":14,"_747":-5},{"_428":2301,"_745":14,"_746":14,"_747":-5},{"_428":2300,"_745":14,"_746":14,"_747":-5},{"_428":2299,"_745":14,"_746":14,"_747":-5},{"_428":2298,"_745":14,"_746":14,"_747":-5},{"_428":2297,"_745":14,"_746":14,"_747":-5},{"_428":2296,"_745":14,"_746":14,"_747":-5},{"_428":2295,"_745":14,"_746":14,"_747":-5},{"_428":2294,"_745":14,"_746":14,"_747":-5},{"_428":2293,"_745":14,"_746":14,"_747":-5},{"_428":2292,"_745":14,"_746":