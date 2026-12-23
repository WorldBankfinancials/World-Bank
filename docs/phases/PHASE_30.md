# Phase 30. This phase connects the identity/KYC/risk foundation to **real-time transaction monitoring, fraud detection, AML cases, rules, alerts, investigations, holds, and auditability**.

Phase 30. This phase connects the identity/KYC/risk foundation to **real-time transaction monitoring, fraud detection, AML cases, rules, alerts, investigations, holds, and auditability**.\
\
The key principle is:\
\
\u003e **A transaction can be technically valid and still require risk review.**\
\
---\
\
# 31.1 — COMPLETE RISK ARCHITECTURE\
\
The monitoring layer should sit **between transaction initiation and final financial completion where appropriate**, while also monitoring completed transactions asynchronously.\
\
```text\
                    CUSTOMER / BUSINESS\
                           │\
                           ▼\
                ┌─────────────────────┐\
                │ Authentication      │\
                │ Authorization       │\
                │ Device / Session    │\
                └──────────┬──────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ Transaction Request      │\
              └────────────┬────────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ Validation               │\
              │ Ownership                │\
              │ Limits                   │\
              │ Balance                  │\
              │ Beneficiary              │\
              └────────────┬────────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ RISK SIGNAL COLLECTION  │\
              ├─────────────────────────┤\
              │ Customer Risk            │\
              │ Device Risk               │\
              │ IP / Network              │\
              │ Geography                 │\
              │ Velocity                  │\
              │ Amount                    │\
              │ Behavioral Pattern        │\
              │ Beneficiary               │\
              │ Screening                 │\
              │ Historical Activity       │\
              └────────────┬────────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ FRAUD ENGINE             │\
              └────────────┬────────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ AML MONITORING ENGINE    │\
              └────────────┬────────────┘\
                           │\
                           ▼\
              ┌─────────────────────────┐\
              │ RISK DECISION            │\
              │                          │\
              │ ALLOW                    │\
              │ STEP_UP                  │\
              │ HOLD                     │\
              │ REVIEW                   │\
              │ BLOCK                    │\
              └────────────┬────────────┘\
                           │\
             ┌─────────────┼─────────────┐\
             ▼             ▼             ▼\
          ALLOW          REVIEW        BLOCK\
             │             │             │\
             ▼             ▼             ▼\
          Execute       Case           Reject\
          Financial     Creation       Transaction\
          Operation         │\
                            ▼\
                       Investigation\
                            │\
                            ▼\
                         Decision\
                            │\
                            ▼\
                     Audit / Reporting\
```\
\
---\
\
# 31.2 — FEATURE STRUCTURE\
\
Create:\
\
```text\
src/features/risk/\
├── components/\
│   ├── risk-score-card.tsx\
│   ├── risk-signal-list.tsx\
│   ├── risk-decision-badge.tsx\
│   ├── risk-profile-panel.tsx\
│   └── risk-history.tsx\
│\
├── actions/\
│   ├── assess-risk.ts\
│   ├── create-risk-case.ts\
│   ├── place-risk-hold.ts\
│   ├── release-risk-hold.ts\
│   └── update-risk-profile.ts\
│\
├── queries/\
│   ├── get-risk-profile.ts\
│   ├── get-risk-events.ts\
│   ├── get-risk-cases.ts\
│   └── get-risk-history.ts\
│\
├── services/\
│   ├── risk-engine.ts\
│   ├── risk-signal-service.ts\
│   ├── risk-decision-service.ts\
│   └── risk-scoring-service.ts\
│\
├── rules/\
│   ├── rule-engine.ts\
│   ├── rule-registry.ts\
│   ├── velocity-rules.ts\
│   ├── amount-rules.ts\
│   ├── geography-rules.ts\
│   ├── device-rules.ts\
│   ├── beneficiary-rules.ts\
│   └── behavioral-rules.ts\
│\
├── workflows/\
│   ├── transaction-risk-workflow.ts\
│   ├── fraud-review-workflow.ts\
│   └── aml-review-workflow.ts\
│\
├── schemas/\
│   ├── risk-assessment-schema.ts\
│   └── risk-review-schema.ts\
│\
├── types/\
│   ├── risk-level.ts\
│   ├── risk-decision.ts\
│   ├── risk-signal.ts\
│   └── risk-assessment.ts\
│\
└── index.ts\
```\
\
AML:\
\
```text\
src/features/aml/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── rules/\
├── workflows/\
├── cases/\
├── investigations/\
├── reporting/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
Fraud:\
\
```text\
src/features/fraud/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── rules/\
├── signals/\
├── models/\
├── workflows/\
├── cases/\
├── devices/\
├── networks/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
Transaction monitoring:\
\
```text\
src/features/transaction-monitoring/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── rules/\
├── scenarios/\
├── alerts/\
├── cases/\
├── workflows/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
---\
\
# 31.3 — DATABASE MIGRATIONS\
\
Continue after migration `131`.\
\
```text\
132_risk_signals.sql\
133_risk_assessments.sql\
134_risk_decisions.sql\
135_risk_events.sql\
136_risk_holds.sql\
137_fraud_rules.sql\
138_aml_rules.sql\
139_monitoring_scenarios.sql\
140_monitoring_alerts.sql\
141_monitoring_cases.sql\
142_case_assignments.sql\
143_case_actions.sql\
144_case_notes.sql\
145_case_evidence.sql\
146_fraud_devices.sql\
147_fraud_networks.sql\
148_velocity_counters.sql\
149_transaction_patterns.sql\
150_risk_rls.sql\
151_fraud_rls.sql\
152_aml_rls.sql\
153_monitoring_indexes.sql\
154_risk_functions.sql\
155_monitoring_functions.sql\
```\
\
---\
\
# 31.4 — RISK SIGNALS\
\
A risk signal is an individual piece of evidence.\
\
Examples:\
\
```text\
NEW_DEVICE\
NEW_IP_ADDRESS\
NEW_COUNTRY\
IMPOSSIBLE_TRAVEL\
HIGH_VALUE_TRANSACTION\
HIGH_VELOCITY\
NEW_BENEFICIARY\
RECENT_PASSWORD_CHANGE\
RECENT_PHONE_CHANGE\
RECENT_EMAIL_CHANGE\
MULTIPLE_FAILED_LOGINS\
MULTIPLE_FAILED_OTP\
UNUSUAL_TRANSACTION_TIME\
UNUSUAL_AMOUNT\
UNUSUAL_MERCHANT\
UNUSUAL_LOCATION\
UNUSUAL_DEVICE\
RAPID_FUNDS_MOVEMENT\
MULTIPLE_ACCOUNTS\
SANCTIONS_POTENTIAL_MATCH\
PEP_MATCH\
ADVERSE_MEDIA_MATCH\
HIGH_RISK_COUNTRY\
ACCOUNT_TAKEOVER_INDICATOR\
CARD_TESTING\
CASH_SPIKE\
STRUCTURING_PATTERN\
RAPID_IN_OUT\
```\
\
Create:\
\
```sql\
create table public.risk_signals (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid references public.customers(id),\
  organization_id uuid,\
\
  signal_type text not null,\
\
  source_type text not null,\
  source_id uuid,\
\
  severity text not null\
    check (severity in (\
      'LOW',\
      'MEDIUM',\
      'HIGH',\
      'CRITICAL'\
    )),\
\
  score numeric(10,4),\
\
  description text,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  occurred_at timestamptz not null default now(),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 31.5 — RISK ASSESSMENTS\
\
A risk assessment combines multiple signals.\
\
```sql\
create table public.risk_assessments (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid references public.customers(id),\
  organization_id uuid,\
\
  subject_type text not null,\
  subject_id uuid not null,\
\
  assessment_type text not null,\
\
  risk_level text not null\
    check (risk_level in (\
      'LOW',\
      'MEDIUM',\
      'HIGH',\
      'CRITICAL'\
    )),\
\
  risk_score numeric(10,4) not null,\
\
  methodology_version text not null,\
\
  decision text,\
\
  reason_codes text[] not null default '{}',\
\
  signals jsonb not null default '[]'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
The `methodology_version` is important.\
\
Never simply overwrite:\
\
```text\
risk_score = 78\
```\
\
without knowing **how score 78 was calculated**.\
\
Instead:\
\
```text\
methodology_version = \"2026.09\"\
risk_score = 78\
```\
\
This makes historical decisions explainable.\
\
---\
\
# 31.6 — RISK DECISIONS\
\
```sql\
create table public.risk_decisions (\
  id uuid primary key default gen_random_uuid(),\
\
  assessment_id uuid not null\
    references public.risk_assessments(id),\
\
  decision text not null\
    check (decision in (\
      'ALLOW',\
      'STEP_UP',\
      'HOLD',\
      'REVIEW',\
      'BLOCK'\
    )),\
\
  reason_codes text[] not null default '{}',\
\
  expires_at timestamptz,\
\
  decided_by_type text not null\
    check (decided_by_type in (\
      'SYSTEM',\
      'STAFF'\
    )),\
\
  decided_by uuid,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 31.7 — RISK ENGINE TYPESCRIPT TYPES\
\
```ts\
export type RiskDecision =\
  | \"ALLOW\"\
  | \"STEP_UP\"\
  | \"HOLD\"\
  | \"REVIEW\"\
  | \"BLOCK\";\
\
export type RiskLevel =\
  | \"LOW\"\
  | \"MEDIUM\"\
  | \"HIGH\"\
  | \"CRITICAL\";\
\
export type RiskSignalSeverity =\
  | \"LOW\"\
  | \"MEDIUM\"\
  | \"HIGH\"\
  | \"CRITICAL\";\
\
export type RiskSignal = {\
  type: string;\
  severity: RiskSignalSeverity;\
  score?: number;\
  reason: string;\
  metadata?: Record\u003cstring, unknown\u003e;\
};\
\
export type RiskAssessmentRequest = {\
  subjectType:\
    | \"CUSTOMER\"\
    | \"ORGANIZATION\"\
    | \"TRANSACTION\"\
    | \"TRANSFER\"\
    | \"PAYMENT\"\
    | \"CARD_AUTHORIZATION\"\
    | \"CASH_OPERATION\";\
\
  subjectId: string;\
\
  customerId?: string;\
\
  organizationId?: string;\
\
  amount?: {\
    value: string;\
    currency: string;\
  };\
\
  country?: string;\
\
  deviceId?: string;\
\
  ipAddress?: string;\
\
  metadata?: Record\u003cstring, unknown\u003e;\
};\
\
export type RiskAssessmentResult = {\
  riskLevel: RiskLevel;\
\
  riskScore: number;\
\
  decision: RiskDecision;\
\
  signals: RiskSignal[];\
\
  reasonCodes: string[];\
\
  methodologyVersion: string;\
};\
```\
\
---\
\
# 31.8 — RULE ENGINE\
\
Do not hard-code every AML/fraud rule directly into transaction code.\
\
Use a rule abstraction.\
\
```ts\
export interface RiskRuleContext {\
  customerId?: string;\
  organizationId?: string;\
\
  subjectType: string;\
  subjectId: string;\
\
  amount?: bigint;\
  currency?: string;\
\
  country?: string;\
\
  deviceId?: string;\
  ipAddress?: string;\
\
  metadata: Record\u003cstring, unknown\u003e;\
}\
\
export interface RiskRuleResult {\
  triggered: boolean;\
\
  score?: number;\
\
  severity?: RiskSignalSeverity;\
\
  reasonCode?: string;\
\
  description?: string;\
\
  metadata?: Record\u003cstring, unknown\u003e;\
}\
\
export interface RiskRule {\
  id: string;\
\
  version: string;\
\
  name: string;\
\
  evaluate(\
    context: RiskRuleContext\
  ): Promise\u003cRiskRuleResult\u003e;\
}\
```\
\
---\
\
# 31.9 — EXAMPLE VELOCITY RULE\
\
Suppose a customer performs many transfers within a short period.\
\
The rule should not simply ask:\
\
```text\
\"Did they make many transactions?\"\
```\
\
It should consider:\
\
```text\
customer\
transaction type\
time window\
count\
aggregate amount\
currency\
beneficiary\
device\
geography\
historical baseline\
```\
\
Example:\
\
```ts\
export class TransferVelocityRule implements RiskRule {\
  id = \"TRANSFER_VELOCITY\";\
  version = \"1.0\";\
\
  name = \"Transfer velocity\";\
\
  async evaluate(\
    context: RiskRuleContext\
  ): Promise\u003cRiskRuleResult\u003e {\
\
    if (!context.customerId) {\
      return {\
        triggered: false,\
      };\
    }\
\
    const count = await getRecentTransferCount(\
      context.customerId,\
      15\
    );\
\
    if (count \u003e= 10) {\
      return {\
        triggered: true,\
        score: 35,\
        severity: \"HIGH\",\
        reasonCode: \"HIGH_TRANSFER_VELOCITY\",\
        description:\
          \"Transfer activity exceeded the configured velocity threshold.\",\
      };\
    }\
\
    return {\
      triggered: false,\
    };\
  }\
}\
```\
\
In production, don't perform an expensive database aggregation on every request if a properly maintained velocity projection can safely provide the required information.\
\
---\
\
# 31.10 — VELOCITY COUNTERS\
\
Create:\
\
```sql\
create table public.velocity_counters (\
  id uuid primary key default gen_random_uuid(),\
\
  subject_type text not null,\
  subject_id uuid not null,\
\
  counter_type text not null,\
\
  window_start timestamptz not null,\
  window_end timestamptz not null,\
\
  transaction_count bigint not null default 0,\
\
  total_amount numeric(38,18) not null default 0,\
\
  currency text,\
\
  updated_at timestamptz not null default now(),\
\
  unique (\
    subject_type,\
    subject_id,\
    counter_type,\
    window_start,\
    currency\
  )\
);\
```\
\
Possible counters:\
\
```text\
TRANSFERS_1M\
TRANSFERS_15M\
TRANSFERS_1H\
TRANSFERS_24H\
\
PAYMENTS_1H\
PAYMENTS_24H\
\
CASH_DEPOSITS_24H\
CASH_WITHDRAWALS_24H\
\
CARD_AUTHORIZATIONS_15M\
CARD_AUTHORIZATIONS_1H\
\
BENEFICIARY_ADDITIONS_24H\
```\
\
These are **risk projections**, not financial truth.\
\
The ledger remains authoritative for financial balances.\
\
---\
\
# 31.11 — AMOUNT RULES\
\
Rules can identify unusually large transactions relative to customer history.\
\
For example:\
\
```text\
Historical normal:\
₦20,000\
₦35,000\
₦50,000\
₦25,000\
\
Current:\
₦4,000,000\
```\
\
That does not automatically mean fraud.\
\
Instead it produces a signal:\
\
```text\
UNUSUAL_AMOUNT\
```\
\
which may combine with:\
\
```text\
NEW_DEVICE\
NEW_BENEFICIARY\
RECENT_PHONE_CHANGE\
HIGH_VELOCITY\
```\
\
to produce a stronger risk assessment.\
\
This distinction is important:\
\
\u003e **A risk signal is evidence, not a final accusation.**\
\
---\
\
# 31.12 — DEVICE RISK\
\
Create:\
\
```sql\
create table public.fraud_devices (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  device_fingerprint_hash text not null,\
\
  platform text,\
\
  first_seen_at timestamptz not null default now(),\
\
  last_seen_at timestamptz,\
\
  trusted boolean not null default false,\
\
  risk_level text not null default 'LOW',\
\
  failed_auth_count bigint not null default 0,\
\
  successful_auth_count bigint not null default 0,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Never store unnecessary raw device information.\
\
Prefer:\
\
```text\
hashed fingerprint\
device reference\
risk attributes\
provider reference\
```\
\
rather than collecting excessive personal/device data.\
\
---\
\
# 31.13 — DEVICE SIGNALS\
\
Examples:\
\
```text\
NEW_DEVICE\
KNOWN_DEVICE\
DEVICE_REINSTALLED\
DEVICE_CHANGED\
MULTIPLE_ACCOUNTS_SAME_DEVICE\
HIGH_RISK_DEVICE\
EMULATOR_INDICATOR\
ROOTED_DEVICE_INDICATOR\
JAILBROKEN_DEVICE_INDICATOR\
```\
\
These should be treated carefully because device signals can produce false positives.\
\
---\
\
# 31.14 — NETWORK AND GEO RISK\
\
Track relevant security information such as:\
\
```text\
IP reputation\
ASN\
country\
region\
VPN indicator\
proxy indicator\
Tor indicator\
datacenter indicator\
known-abuse indicator\
```\
\
Do not automatically block an entire country merely because an IP is associated with it.\
\
Instead:\
\
```text\
network signal\
+\
customer profile\
+\
historical behavior\
+\
transaction type\
+\
device\
+\
authentication\
```\
\
should contribute to the decision.\
\
---\
\
# 31.15 — IMPOSSIBLE TRAVEL\
\
Example:\
\
```text\
14:00\
Lagos\
\
14:20\
London\
```\
\
A geographic anomaly can be generated:\
\
```text\
IMPOSSIBLE_TRAVEL\
```\
\
But don't automatically assume fraud.\
\
Potential explanations include:\
\
```text\
VPN\
mobile carrier routing\
corporate network\
location inaccuracies\
roaming\
```\
\
Therefore:\
\
```text\
Signal\
   ↓\
Risk score\
   ↓\
Possibly STEP_UP\
```\
\
rather than:\
\
```text\
Signal → BLOCK\
```\
\
by default.\
\
---\
\
# 31.16 — BENEFICIARY RISK\
\
A newly added beneficiary can produce:\
\
```text\
NEW_BENEFICIARY\
```\
\
Additional signals:\
\
```text\
BENEFICIARY_ADDED_RECENTLY\
FIRST_TRANSFER_TO_BENEFICIARY\
HIGH_VALUE_FIRST_TRANSFER\
BENEFICIARY_COUNTRY_CHANGE\
BENEFICIARY_RISK_MATCH\
RAPID_BENEFICIARY_ADDITION\
```\
\
Possible policy:\
\
```text\
New beneficiary\
       ↓\
Step-up authentication\
       ↓\
Cooling-off period if required\
       ↓\
Transfer monitoring\
```\
\
The exact cooling-off requirements should be configurable according to the bank's jurisdiction, products, and risk policy.\
\
---\
\
# 31.17 — FRAUD CASES\
\
Create:\
\
```sql\
create table public.fraud_cases (\
  id uuid primary key default gen_random_uuid(),\
\
  case_number text not null unique,\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  source_type text not null,\
\
  source_id uuid,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'ASSIGNED',\
      'INVESTIGATING',\
      'WAITING_CUSTOMER',\
      'WAITING_PROVIDER',\
      'ESCALATED',\
      'RESOLVED',\
      'CLOSED'\
    )),\
\
  severity text not null\
    check (severity in (\
      'LOW',\
      'MEDIUM',\
      'HIGH',\
      'CRITICAL'\
    )),\
\
  fraud_type text,\
\
  summary text,\
\
  assigned_to uuid,\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now(),\
\
  resolved_at timestamptz\
);\
```\
\
---\
\
# 31.18 — AML CASES\
\
Keep AML cases distinct from generic fraud cases.\
\
```sql\
create table public.aml_cases (\
  id uuid primary key default gen_random_uuid(),\
\
  case_number text not null unique,\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  source_type text not null,\
\
  source_id uuid,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'ASSIGNED',\
      'INVESTIGATING',\
      'WAITING_INFORMATION',\
      'ESCALATED',\
      'DECISION_PENDING',\
      'RESOLVED',\
      'CLOSED'\
    )),\
\
  priority text not null\
    check (priority in (\
      'LOW',\
      'MEDIUM',\
      'HIGH',\
      'CRITICAL'\
    )),\
\
  risk_level text,\
\
  summary text,\
\
  assigned_to uuid,\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now(),\
\
  closed_at timestamptz\
);\
```\
\
---\
\
# 31.19 — TRANSACTION MONITORING ALERTS\
\
An alert is not necessarily a case.\
\
This distinction is valuable:\
\
```text\
Transaction\
    ↓\
Rule triggered\
    ↓\
Monitoring Alert\
    ↓\
Deduplication / aggregation\
    ↓\
Case\
```\
\
Create:\
\
```sql\
create table public.monitoring_alerts (\
  id uuid primary key default gen_random_uuid(),\
\
  alert_number text not null unique,\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  transaction_id uuid,\
\
  transfer_id uuid,\
\
  payment_id uuid,\
\
  card_authorization_id uuid,\
\
  rule_id text not null,\
\
  rule_version text not null,\
\
  alert_type text not null,\
\
  severity text not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'ACKNOWLEDGED',\
      'UNDER_REVIEW',\
      'ESCALATED',\
      'RESOLVED',\
      'DISMISSED'\
    )),\
\
  score numeric(10,4),\
\
  reason_codes text[] not null default '{}',\
\
  evidence jsonb not null default '{}'::jsonb,\
\
  created_at timestamptz not null default now(),\
\
  resolved_at timestamptz\
);\
```\
\
---\
\
# 31.20 — ALERT DEDUPLICATION\
\
Without deduplication, one event could produce:\
\
```text\
10 alerts\
→ 10 cases\
→ 10 investigations\
```\
\
Instead:\
\
```text\
Rule trigger\
     ↓\
Find active related alert\
     ↓\
Existing?\
 ┌───┴────┐\
YES       NO\
 │         │\
Update    Create\
 │         │\
 └────┬────┘\
      ↓\
Case aggregation\
```\
\
Possible correlation keys:\
\
```text\
customer_id\
organization_id\
rule_id\
transaction pattern\
time window\
beneficiary\
account\
```\
\
---\
\
# 31.21 — AML SCENARIOS\
\
Create configurable scenarios such as:\
\
```text\
LARGE_CASH_ACTIVITY\
RAPID_IN_OUT\
UNUSUAL_TRANSFER_ACTIVITY\
STRUCTURING\
MULTIPLE_SMALL_DEPOSITS\
HIGH_RISK_JURISDICTION\
UNUSUAL_CROSS_BORDER_ACTIVITY\
DORMANT_ACCOUNT_REACTIVATION\
ROUND_AMOUNT_PATTERN\
RAPID_BENEFICIARY_MOVEMENT\
THIRD_PARTY_FUNDING\
MULTIPLE_ACCOUNT_MOVEMENT\
```\
\
Again, these generate **alerts/signals**, not automatic conclusions.\
\
---\
\
# 31.22 — STRUCTURING DETECTION\
\
A simplistic rule:\
\
```text\
amount \u003c threshold\
```\
\
is insufficient.\
\
A better monitoring scenario examines:\
\
```text\
multiple transactions\
+\
same customer/account\
+\
defined time window\
+\
aggregate amount\
+\
transaction pattern\
+\
historical behavior\
```\
\
Example:\
\
```text\
₦900,000\
₦950,000\
₦980,000\
₦870,000\
₦920,000\
```\
\
within a defined window could generate a scenario alert if it meets the institution's configured monitoring criteria.\
\
The system should record **why** the alert triggered.\
\
---\
\
# 31.23 — RAPID IN/OUT MONITORING\
\
Example pattern:\
\
```text\
Incoming funds\
      ↓\
₦5,000,000\
      ↓\
30 minutes\
      ↓\
₦4,800,000 outgoing\
```\
\
Signals:\
\
```text\
RAPID_FUNDS_MOVEMENT\
HIGH_OUTFLOW_RATIO\
RECENT_LARGE_CREDIT\
```\
\
This can feed AML/fraud review.\
\
---\
\
# 31.24 — RISK ENGINE SERVICE\
\
```ts\
export class RiskEngine {\
  constructor(\
    private readonly rules: RiskRule[],\
    private readonly signalService: RiskSignalService,\
  ) {}\
\
  async assess(\
    context: RiskRuleContext\
  ): Promise\u003cRiskAssessmentResult\u003e {\
\
    const results = await Promise.all(\
      this.rules.map(rule =\u003e rule.evaluate(context))\
    );\
\
    const signals: RiskSignal[] = results\
      .filter(result =\u003e result.triggered)\
      .map(result =\u003e ({\
        type: result.reasonCode ?? \"UNKNOWN\",\
        severity: result.severity ?? \"LOW\",\
        score: result.score,\
        reason: result.description ?? \"\",\
        metadata: result.metadata,\
      }));\
\
    const score = calculateRiskScore(signals);\
\
    const riskLevel = determineRiskLevel(score);\
\
    const decision = determineRiskDecision({\
      riskLevel,\
      signals,\
    });\
\
    return {\
      riskLevel,\
      riskScore: score,\
      decision,\
      signals,\
      reasonCodes: signals\
        .map(signal =\u003e signal.type),\
      methodologyVersion: \"2026.09\",\
    };\
  }\
}\
```\
\
---\
\
# 31.25 — SCORE CALCULATION\
\
Avoid simply:\
\
```ts\
score += 10;\
```\
\
for every signal.\
\
Instead, define a documented methodology.\
\
For example:\
\
```ts\
type SignalWeight = {\
  type: string;\
  weight: number;\
};\
```\
\
Then:\
\
```ts\
const weights: SignalWeight[] = [\
  {\
    type: \"NEW_DEVICE\",\
    weight: 10,\
  },\
  {\
    type: \"NEW_BENEFICIARY\",\
    weight: 15,\
  },\
  {\
    type: \"HIGH_TRANSFER_VELOCITY\",\
    weight: 25,\
  },\
  {\
    type: \"IMPOSSIBLE_TRAVEL\",\
    weight: 20,\
  },\
];\
```\
\
But production scoring should be more sophisticated and version-controlled.\
\
---\
\
# 31.26 — DECISION ENGINE\
\
Risk score and decision should remain separate concepts.\
\
For example:\
\
```text\
Risk score = 72\
```\
\
does not inherently mean:\
\
```text\
BLOCK\
```\
\
The decision engine considers:\
\
```text\
risk score\
customer risk\
transaction type\
amount\
product\
authentication strength\
device\
rules\
regulatory policy\
account restrictions\
existing cases\
```\
\
Example:\
\
```ts\
function determineRiskDecision(input: {\
  riskLevel: RiskLevel;\
  signals: RiskSignal[];\
}): RiskDecision {\
\
  if (input.riskLevel === \"CRITICAL\") {\
    return \"BLOCK\";\
  }\
\
  if (\
    input.signals.some(\
      signal =\u003e\
        signal.type === \"ACCOUNT_TAKEOVER_INDICATOR\"\
    )\
  ) {\
    return \"STEP_UP\";\
  }\
\
  if (input.riskLevel === \"HIGH\") {\
    return \"REVIEW\";\
  }\
\
  return \"ALLOW\";\
}\
```\
\
In production, this decision matrix should be configurable and approved through appropriate governance rather than casually changed in application code.\
\
---\
\
# 31.27 — TRANSACTION RISK WORKFLOW\
\
```text\
Transaction Created\
        ↓\
Risk Context Created\
        ↓\
Load Customer Risk\
        ↓\
Load Account Restrictions\
        ↓\
Load Device\
        ↓\
Load Network\
        ↓\
Load Recent Activity\
        ↓\
Load Beneficiary Risk\
        ↓\
Run Fraud Rules\
        ↓\
Run AML Rules\
        ↓\
Run Velocity Rules\
        ↓\
Calculate Assessment\
        ↓\
Persist Risk Assessment\
        ↓\
Decision\
```\
\
Then:\
\
```text\
ALLOW\
 ↓\
Continue transaction\
\
STEP_UP\
 ↓\
MFA / authentication\
 ↓\
Reassess\
 ↓\
Continue or block\
\
HOLD\
 ↓\
Create financial/risk hold\
 ↓\
Operations review\
\
REVIEW\
 ↓\
Create monitoring alert\
 ↓\
Case\
\
BLOCK\
 ↓\
Reject transaction\
 ↓\
Audit event\
```\
\
---\
\
# 31.28 — CRITICAL FINANCIAL RULE\
\
Do **not** do this:\
\
```text\
Transaction\
→ debit account\
→ discover fraud\
→ try to undo transaction\
```\
\
when the transaction should have been prevented.\
\
Where the workflow supports pre-transaction review:\
\
```text\
Risk\
 ↓\
Decision\
 ↓\
Financial execution\
```\
\
For asynchronous monitoring after completion:\
\
```text\
Financial transaction\
 ↓\
Committed\
 ↓\
Monitoring\
 ↓\
Alert\
 ↓\
Case\
```\
\
If later action is necessary, use the bank's formal hold/restriction/reversal processes.\
\
Never silently rewrite the ledger.\
\
---\
\
# 31.29 — RISK HOLDS\
\
Create:\
\
```sql\
create table public.risk_holds (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  account_id uuid,\
\
  transaction_id uuid,\
\
  case_id uuid,\
\
  hold_type text not null,\
\
  status text not null\
    check (status in (\
      'REQUESTED',\
      'ACTIVE',\
      'RELEASED',\
      'CAPTURED',\
      'EXPIRED',\
      'CANCELLED'\
    )),\
\
  amount numeric(38,18),\
\
  currency text,\
\
  reason_code text not null,\
\
  reason text,\
\
  requested_by_type text not null,\
\
  requested_by uuid,\
\
  approved_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  activated_at timestamptz,\
\
  released_at timestamptz\
);\
```\
\
A risk hold must connect to the underlying reason.\
\
Never create unexplained financial holds.\
\
---\
\
# 31.30 — CASE MANAGEMENT\
\
Case structure:\
\
```text\
Alert\
  ↓\
Case\
  ├── Customer\
  ├── Transactions\
  ├── Risk signals\
  ├── Screening results\
  ├── Evidence\
  ├── Notes\
  ├── Assignments\
  ├── Actions\
  ├── Decisions\
  └── Audit trail\
```\
\
---\
\
# 31.31 — CASE EVIDENCE\
\
```sql\
create table public.case_evidence (\
  id uuid primary key default gen_random_uuid(),\
\
  case_type text not null,\
\
  case_id uuid not null,\
\
  evidence_type text not null,\
\
  document_id uuid,\
\
  transaction_id uuid,\
\
  source text,\
\
  description text,\
\
  metadata jsonb not null default '{}'::jsonb,\
\
  created_by uuid,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Evidence should be immutable or append-only where appropriate.\
\
---\
\
# 31.32 — INVESTIGATOR ACTIONS\
\
```text\
VIEW_CUSTOMER\
VIEW_TRANSACTIONS\
VIEW_DEVICE_HISTORY\
VIEW_CASE_HISTORY\
REQUEST_INFORMATION\
REQUEST_DOCUMENT\
ADD_NOTE\
ADD_EVIDENCE\
PLACE_HOLD\
RELEASE_HOLD\
RESTRICT_ACCOUNT\
REMOVE_RESTRICTION\
ESCALATE\
ASSIGN\
REASSIGN\
RESOLVE\
CLOSE\
```\
\
Sensitive actions require stronger permissions.\
\
---\
\
# 31.33 — AML INVESTIGATION WORKFLOW\
\
```text\
ALERT\
  ↓\
CASE CREATED\
  ↓\
ASSIGNED\
  ↓\
INVESTIGATION\
  │\
  ├── Customer profile\
  ├── KYC\
  ├── KYB\
  ├── Beneficial owners\
  ├── Screening\
  ├── Transaction history\
  ├── Counterparties\
  ├── Geography\
  ├── Devices\
  └── Previous cases\
  ↓\
INFORMATION REQUIRED?\
 ├── YES → REQUEST INFORMATION\
 │           ↓\
 │        CUSTOMER / INTERNAL RESPONSE\
 │           ↓\
 │        CONTINUE\
 │\
 └── NO\
      ↓\
   DECISION\
      ↓\
 ┌────┼─────────────┐\
 ↓    ↓             ↓\
CLEAR RESTRICT    ESCALATE\
 ↓      ↓             ↓\
CLOSE   ACTION       SPECIALIST\
```\
\
The exact regulatory reporting obligations depend on jurisdiction and institution type and must be implemented with the institution's compliance/legal requirements.\
\
---\
\
# 31.34 — FRAUD VS AML\
\
Do not merge everything into one generic \"fraud score.\"\
\
They overlap but are different domains.\
\
```text\
FRAUD\
├── Account takeover\
├── Card fraud\
├── Payment fraud\
├── Identity abuse\
├── Credential compromise\
├── Device compromise\
└── Unauthorized transaction\
\
AML\
├── Transaction monitoring\
├── Sanctions\
├── PEP\
├── Beneficial ownership\
├── Source of funds\
├── Source of wealth\
├── Suspicious patterns\
└── Regulatory reporting\
```\
\
One event can create signals in both systems.\
\
---\
\
# 31.35 — SCREENING INTEGRATION\
\
From 
