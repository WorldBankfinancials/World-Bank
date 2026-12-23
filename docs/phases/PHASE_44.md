# Phase 44 migration `542`:

Phase 44 migration `542`:\
\
```text\
543_business_organizations_advanced.sql\
544_business_organization_versions.sql\
545_business_legal_entities.sql\
546_business_legal_entity_relationships.sql\
547_business_subsidiaries.sql\
548_business_ownership_structures.sql\
549_business_directors.sql\
550_business_beneficial_owners.sql\
551_business_kyb_profiles.sql\
552_business_users.sql\
553_business_user_memberships.sql\
554_business_roles.sql\
555_business_role_permissions.sql\
556_business_entitlements.sql\
557_business_account_entitlements.sql\
558_business_account_groups.sql\
559_business_account_group_members.sql\
560_business_signing_mandates.sql\
561_business_signing_mandate_members.sql\
562_business_delegated_authority.sql\
563_business_approval_policies.sql\
564_business_approval_rules.sql\
565_business_approval_requests.sql\
566_business_approval_actions.sql\
567_business_transaction_policies.sql\
568_business_transaction_limits.sql\
569_business_beneficiary_controls.sql\
570_business_corporate_cards.sql\
571_business_cardholders.sql\
572_business_card_controls.sql\
573_business_expense_policies.sql\
574_business_expense_transactions.sql\
575_business_intercompany_accounts.sql\
576_business_intercompany_transfers.sql\
577_business_cash_management.sql\
578_business_service_users.sql\
579_business_api_access.sql\
580_business_security_events.sql\
581_business_audit_events.sql\
582_business_rls.sql\
583_business_indexes.sql\
584_business_functions.sql\
585_business_jobs.sql\
```\
\
---\
\
# 45.4 — ORGANIZATION VS LEGAL ENTITY\
\
This distinction is critical.\
\
An organization can represent the corporate banking relationship:\
\
```text\
Acme Group\
```\
\
while legal entities represent actual companies:\
\
```text\
Acme Holdings Ltd\
Acme Manufacturing Ltd\
Acme Services Ltd\
Acme Trading Ltd\
```\
\
Architecture:\
\
```text\
ORGANIZATION\
    │\
    ├── Legal Entity A\
    │      ├── Account 1\
    │      └── Account 2\
    │\
    ├── Legal Entity B\
    │      ├── Account 3\
    │      └── Account 4\
    │\
    └── Legal Entity C\
           └── Account 5\
```\
\
Access to Organization ≠ automatic access to every legal entity.\
\
---\
\
# 45.5 — LEGAL ENTITY STATUS\
\
```text\
PENDING\
ACTIVE\
RESTRICTED\
SUSPENDED\
DORMANT\
CLOSED\
```\
\
A closed legal entity cannot initiate new financial transactions.\
\
Historical records remain available according to retention rules.\
\
---\
\
# 45.6 — LEGAL ENTITY RELATIONSHIPS\
\
Support:\
\
```text\
PARENT\
SUBSIDIARY\
SISTER_COMPANY\
BRANCH\
JOINT_VENTURE\
ASSOCIATE\
OTHER\
```\
\
Store effective dates.\
\
Ownership structures can change over time.\
\
Never overwrite historical ownership.\
\
---\
\
# 45.7 — CORPORATE OWNERSHIP GRAPH\
\
```text\
                    HOLDING COMPANY\
                          │\
             ┌────────────┴────────────┐\
             ▼                         ▼\
        Company A                 Company B\
             │\
        ┌────┴─────┐\
        ▼          ▼\
      Owner A    Owner B\
```\
\
Beneficial ownership should be represented separately from ordinary account users.\
\
A payment maker does not become a beneficial owner merely because they have transaction access.\
\
---\
\
# 45.8 — CORPORATE USER\
\
A business user is linked through membership:\
\
```text\
User\
 ↓\
Organization Membership\
 ↓\
Legal Entity Access\
 ↓\
Account Entitlement\
 ↓\
Role\
 ↓\
Permissions\
```\
\
A user may belong to multiple organizations.\
\
---\
\
# 45.9 — MEMBERSHIP STATUS\
\
```text\
INVITED\
PENDING\
ACTIVE\
SUSPENDED\
EXPIRED\
REVOKED\
```\
\
Invitation acceptance should not automatically grant unrestricted financial authority.\
\
---\
\
# 45.10 — BUSINESS ROLES\
\
Existing roles remain:\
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
Add optional specialized roles:\
\
```text\
TREASURY_MANAGER\
CASH_MANAGER\
CARD_ADMIN\
EXPENSE_MANAGER\
REPORTING_MANAGER\
BENEFICIARY_ADMIN\
COMPLIANCE_ADMIN\
API_ADMIN\
SECURITY_ADMIN\
```\
\
Roles are permissions.\
\
They are not the same thing as signing authority.\
\
---\
\
# 45.11 — ENTITLEMENT MODEL\
\
A user may have:\
\
```text\
Role\
+\
Legal Entity\
+\
Account\
+\
Permission\
+\
Transaction Limit\
+\
Approval Authority\
```\
\
Example:\
\
```text\
Jane\
 ├── Legal Entity: Acme Manufacturing\
 ├── Account: USD Operating\
 ├── Permission: payments.create\
 ├── Limit: $50,000\
 └── Approval: NONE\
```\
\
Jane can prepare a payment but cannot approve it.\
\
---\
\
# 45.12 — ACCOUNT ENTITLEMENT\
\
Possible access levels:\
\
```text\
NONE\
VIEW\
TRANSACTION_CREATE\
TRANSACTION_APPROVE\
TRANSACTION_EXECUTE\
ADMIN\
```\
\
These must be independently controlled.\
\
---\
\
# 45.13 — ACCOUNT GROUPS\
\
Corporate customers often need logical account groupings:\
\
```text\
Operating Accounts\
Payroll Accounts\
Tax Accounts\
Client Money Accounts\
Subsidiary Accounts\
Investment Accounts\
```\
\
Example:\
\
```text\
Acme Group\
 ├── Group Accounts\
 │\
 ├── Payroll\
 │     ├── Account A\
 │     └── Account B\
 │\
 └── Operating\
       ├── Account C\
       └── Account D\
```\
\
---\
\
# 45.14 — ACCOUNT GROUP PERMISSIONS\
\
A user may receive access to:\
\
```text\
Payroll Accounts\
```\
\
without receiving access to:\
\
```text\
Investment Accounts\
```\
\
This reduces accidental over-privilege.\
\
---\
\
# 45.15 — SIGNING MANDATES\
\
A signing mandate defines who is legally authorized to approve or sign.\
\
Examples:\
\
```text\
ANY_ONE\
ANY_TWO\
ALL_REQUIRED\
ONE_FROM_GROUP_A_AND_ONE_FROM_GROUP_B\
```\
\
More complex rules should use structured policies rather than arbitrary code strings.\
\
---\
\
# 45.16 — SIGNING MANDATE EXAMPLE\
\
```text\
Payment ≤ $10,000\
→ Any one authorized signer\
\
Payment $10,001–$100,000\
→ Two authorized signers\
\
Payment \u003e $100,000\
→ CFO + Director\
```\
\
This is an approval policy, not simply a UI rule.\
\
The backend must enforce it.\
\
---\
\
# 45.17 — SIGNING MANDATE LIFECYCLE\
\
```text\
DRAFT\
 ↓\
PENDING_APPROVAL\
 ↓\
ACTIVE\
```\
\
Other states:\
\
```text\
SUSPENDED\
EXPIRED\
REVOKED\
```\
\
Every change is audited.\
\
---\
\
# 45.18 — DELEGATED AUTHORITY\
\
Executives may delegate specific authority temporarily.\
\
Example:\
\
```text\
CFO\
 ↓\
Delegates payment approval\
 ↓\
Finance Manager\
 ↓\
$50,000 maximum\
 ↓\
September 1–30\
```\
\
The delegation must contain:\
\
```text\
delegator\
delegate\
permission\
scope\
legal entity\
account scope\
maximum amount\
currency\
start date\
end date\
status\
```\
\
---\
\
# 45.19 — DELEGATION SAFETY\
\
Delegation cannot exceed the delegator's own authority.\
\
```text\
Delegator limit = $100,000\
\
Cannot delegate:\
$500,000\
```\
\
Likewise, a delegate cannot approve outside the delegated scope.\
\
---\
\
# 45.20 — SELF-APPROVAL\
\
Default corporate rule:\
\
```text\
MAKER ≠ CHECKER\
```\
\
If a transaction requires separation of duties:\
\
```text\
User creates payment\
      ↓\
Same user attempts approval\
      ↓\
DENIED\
```\
\
Exception handling must be explicitly configured and auditable where legally/business appropriate.\
\
---\
\
# 45.21 — APPROVAL POLICY\
\
```ts id=\"3x8m1q\"\
export type ApprovalPolicy = {\
  organizationId: string;\
  legalEntityId: string;\
  accountScope?: string[];\
  transactionType: string;\
  currency?: string;\
  minAmount?: string;\
  maxAmount?: string;\
  requiredApprovers: ApprovalRequirement[];\
  makerCheckerRequired: boolean;\
  version: number;\
  effectiveFrom: string;\
  effectiveTo?: string;\
};\
```\
\
Policies must be versioned.\
\
---\
\
# 45.22 — APPROVAL REQUIREMENT\
\
```ts id=\"7q5v9k\"\
export type ApprovalRequirement = {\
  requirementId: string;\
  group?: string;\
  role?: string;\
  permission?: string;\
  minimumApprovers: number;\
  sequence: number;\
};\
```\
\
Example:\
\
```text\
Sequence 1:\
Finance Manager — 1\
\
Sequence 2:\
Director — 1\
```\
\
---\
\
# 45.23 — APPROVAL REQUEST\
\
```text\
PAYMENT CREATED\
      ↓\
POLICY RESOLVED\
      ↓\
APPROVAL REQUEST\
      ↓\
APPROVER 1\
      ↓\
APPROVER 2\
      ↓\
ALL REQUIREMENTS SATISFIED\
      ↓\
READY FOR EXECUTION\
```\
\
---\
\
# 45.24 — APPROVAL REQUEST STATES\
\
```text\
PENDING\
PARTIALLY_APPROVED\
APPROVED\
REJECTED\
EXPIRED\
CANCELLED\
```\
\
An approved request should not be silently modified.\
\
If material payment details change:\
\
```text\
OLD APPROVAL\
     ↓\
INVALIDATED\
     ↓\
NEW APPROVAL REQUIRED\
```\
\
---\
\
# 45.25 — APPROVAL ACTIONS\
\
Record:\
\
```text\
request_id\
approver_user_id\
action\
timestamp\
authentication method\
comment\
IP/device metadata where appropriate\
```\
\
Actions:\
\
```text\
APPROVE\
REJECT\
REQUEST_CHANGES\
DELEGATE\
```\
\
---\
\
# 45.26 — APPROVAL POLICY RESOLUTION\
\
For every transaction:\
\
```text\
Legal Entity\
      ↓\
Account\
      ↓\
Transaction Type\
      ↓\
Currency\
      ↓\
Amount\
      ↓\
Policy Version\
      ↓\
Required Approvers\
      ↓\
Approval Request\
```\
\
Do not resolve policies from frontend configuration.\
\
---\
\
# 45.27 — TRANSACTION POLICY ENGINE\
\
Policies can control:\
\
```text\
Transfers\
Payments\
Bulk payments\
Payroll\
Beneficiary creation\
Corporate cards\
International payments\
FX\
Cash withdrawals\
```\
\
Example:\
\
```text\
International payment\
→ additional approval\
→ compliance review\
→ executive authorization\
```\
\
---\
\
# 45.28 — TRANSACTION LIMITS\
\
Support:\
\
```text\
Per transaction\
Daily\
Weekly\
Monthly\
Per user\
Per role\
Per account\
Per legal entity\
Per currency\
Per transaction type\
```\
\
---\
\
# 45.29 — LIMIT HIERARCHY\
\
Effective limit should respect the strictest applicable constraint.\
\
Conceptually:\
\
```text\
System Limit\
      ↓\
Product Limit\
      ↓\
Organization Limit\
      ↓\
Legal Entity Limit\
      ↓\
Account Limit\
      ↓\
User Limit\
      ↓\
Transaction Limit\
```\
\
The final permitted amount is the most restrictive applicable limit.\
\
---\
\
# 45.30 — LIMIT COUNTERS\
\
Counters should be concurrency-safe.\
\
Example:\
\
```text\
Daily limit = $100,000\
Used = $80,000\
New payment = $30,000\
```\
\
Result:\
\
```text\
DENIED\
```\
\
Two simultaneous $30,000 payments must not both observe `$20,000` remaining.\
\
Use transactional locking/atomic database operations.\
\
---\
\
# 45.31 — BENEFICIARY CONTROLS\
\
Corporate organizations need separate beneficiary permissions.\
\
Possible:\
\
```text\
beneficiaries.read\
beneficiaries.create\
beneficiaries.update\
beneficiaries.disable\
beneficiaries.approve\
```\
\
Adding a beneficiary may require:\
\
```text\
Step-up authentication\
Cooling-off period\
Second approver\
Risk review\
```\
\
depending on policy.\
\
---\
\
# 45.32 — NEW BENEFICIARY CONTROL\
\
Example:\
\
```text\
User creates beneficiary\
       ↓\
Verification\
       ↓\
Cooling period\
       ↓\
Risk check\
       ↓\
Optional second approval\
       ↓\
ACTIVE\
```\
\
Do not automatically make a newly created high-risk beneficiary immediately available for unrestricted high-value transfers.\
\
---\
\
# 45.33 — CORPORATE CARD ARCHITECTURE\
\
```text\
Organization\
      ↓\
Legal Entity\
      ↓\
Card Program\
      ↓\
Card Account\
      ↓\
Cardholder\
      ↓\
Physical / Virtual Card\
      ↓\
Controls\
      ↓\
Authorization\
      ↓\
Settlement\
      ↓\
Ledger\
```\
\
This reuses the existing card engine.\
\
---\
\
# 45.34 — CARDHOLDER\
\
A cardholder may be:\
\
```text\
Employee\
Director\
Contractor\
Executive\
Authorized agent\
```\
\
Cardholder identity does not itself grant account access.\
\
---\
\
# 45.35 — CORPORATE CARD CONTROLS\
\
Existing card controls can be extended with corporate policies:\
\
```text\
Merchant Category\
Country\
Online\
Contactless\
ATM\
International\
Daily limit\
Monthly limit\
Per-transaction limit\
Time-of-day\
Expense category\
```\
\
---\
\
# 45.36 — EXPENSE MANAGEMENT\
\
Corporate card transactions can enter:\
\
```text\
AUTHORIZED\
 ↓\
CAPTURED\
 ↓\
EXPENSE_REQUIRED\
 ↓\
SUBMITTED\
 ↓\
REVIEWED\
 ↓\
APPROVED\
 ↓\
RECONCILED\
```\
\
A card transaction remains financially valid even if its expense report is later rejected.\
\
---\
\
# 45.37 — EXPENSE POLICY\
\
Examples:\
\
```text\
Travel\
Meals\
Accommodation\
Fuel\
Office supplies\
Entertainment\
Professional services\
```\
\
Policies can define:\
\
```text\
maximum amount\
required receipt\
approver\
allowed merchant category\
allowed country\
```\
\
---\
\
# 45.38 — CORPORATE SERVICE USERS\
\
Support non-human integrations:\
\
```text\
ERP\
Accounting system\
Payroll system\
Treasury platform\
Corporate API\
```\
\
Service users should have narrowly scoped permissions.\
\
They should not receive interactive customer credentials.\
\
---\
\
# 45.39 — CORPORATE API ACCESS\
\
Reuse 
