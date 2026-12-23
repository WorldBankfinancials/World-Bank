# Phase 49 is to create the **security operations layer** that observes, correlates, investigates, and responds to security events across the entire World Bank platform.

Phase 49 is to create the **security operations layer** that observes, correlates, investigates, and responds to security events across the entire World Bank platform.\
\
The fundamental separation is:\
\
```text\
SECURITY EVENT\
      ≠\
SECURITY ALERT\
      ≠\
SECURITY INCIDENT\
      ≠\
FRAUD CASE\
      ≠\
AML CASE\
```\
\
A security event may be harmless.  \
An alert is a signal requiring attention.  \
An incident is an operational security situation requiring response.\
\
---\
\
# 49.1 — MASTER SOC ARCHITECTURE\
\
```text\
APPLICATIONS\
   │\
   ├── Authentication\
   ├── Authorization\
   ├── API\
   ├── Database\
   ├── Admin\
   ├── Customer\
   ├── Cards\
   ├── Transfers\
   ├── Payments\
   ├── Open Banking\
   ├── Documents\
   └── Infrastructure\
            │\
            ▼\
       SECURITY EVENTS\
            │\
            ▼\
       EVENT COLLECTOR\
            │\
            ▼\
       NORMALIZATION\
            │\
            ▼\
       ENRICHMENT\
            │\
            ├── Identity\
            ├── Device\
            ├── IP\
            ├── Session\
            ├── Geography\
            ├── Application\
            └── Asset\
            │\
            ▼\
       CORRELATION ENGINE\
            │\
            ▼\
       DETECTION RULES\
            │\
            ▼\
       SECURITY SIGNAL\
            │\
            ▼\
       ALERT\
            │\
            ▼\
       TRIAGE\
            │\
            ▼\
       INCIDENT\
            │\
            ▼\
     INVESTIGATION\
            │\
            ▼\
       CONTAINMENT\
            │\
            ▼\
        RECOVERY\
            │\
            ▼\
     POST-INCIDENT REVIEW\
```\
\
---\
\
# 49.2 — FEATURE STRUCTURE\
\
Create:\
\
```text\
src/features/security-operations/\
├── events/\
├── ingestion/\
├── normalization/\
├── enrichment/\
├── correlation/\
├── detections/\
├── rules/\
├── signals/\
├── alerts/\
├── incidents/\
├── investigations/\
├── evidence/\
├── containment/\
├── response/\
├── threat-intelligence/\
├── indicators/\
├── identities/\
├── sessions/\
├── devices/\
├── privileged-access/\
├── api-security/\
├── database-security/\
├── application-security/\
├── infrastructure-security/\
├── insider-risk/\
├── anomaly-detection/\
├── security-cases/\
├── escalations/\
├── playbooks/\
├── automation/\
├── dashboards/\
├── reports/\
├── retention/\
├── exports/\
├── permissions/\
├── workflows/\
├── services/\
├── actions/\
├── queries/\
├── workers/\
├── schemas/\
├── types/\
└── index.ts\
```\
\
---\
\
# 49.3 — DOMAIN STRUCTURE\
\
```text\
src/domain/security/\
├── security-event.ts\
├── security-signal.ts\
├── security-alert.ts\
├── security-incident.ts\
├── security-asset.ts\
├── security-identity.ts\
├── security-session.ts\
├── device-risk.ts\
├── indicator.ts\
├── detection-rule.ts\
├── evidence.ts\
├── containment-action.ts\
├── security-severity.ts\
└── index.ts\
```\
\
---\
\
# 49.4 — MIGRATIONS\
\
Continue from migration `716`:\
\
```text\
717_security_events.sql\
718_security_event_sources.sql\
719_security_event_types.sql\
720_security_event_batches.sql\
721_security_event_enrichment.sql\
722_security_identities.sql\
723_security_sessions.sql\
724_security_devices.sql\
725_security_assets.sql\
726_security_indicators.sql\
727_security_detection_rules.sql\
728_security_detection_rule_versions.sql\
729_security_detection_matches.sql\
730_security_signals.sql\
731_security_alerts.sql\
732_security_alert_events.sql\
733_security_alert_assignments.sql\
734_security_alert_escalations.sql\
735_security_incidents.sql\
736_security_incident_events.sql\
737_security_incident_assignments.sql\
738_security_incident_escalations.sql\
739_security_incident_timeline.sql\
740_security_evidence.sql\
741_security_containment_actions.sql\
742_security_playbooks.sql\
743_security_playbook_executions.sql\
744_security_threat_intelligence.sql\
745_security_indicator_matches.sql\
746_security_security_cases.sql\
747_security_case_events.sql\
748_security_anomaly_features.sql\
749_security_risk_signals.sql\
750_security_exports.sql\
751_security_retention.sql\
752_security_rls.sql\
753_security_indexes.sql\
754_security_functions.sql\
755_security_jobs.sql\
```\
\
---\
\
# 49.5 — SECURITY EVENT\
\
Everything begins with a normalized security event.\
\
```ts\
export type SecurityEvent = {\
  id: string;\
\
  eventType: string;\
\
  source:\
    | \"APPLICATION\"\
    | \"AUTHENTICATION\"\
    | \"AUTHORIZATION\"\
    | \"DATABASE\"\
    | \"API\"\
    | \"INFRASTRUCTURE\"\
    | \"PROVIDER\"\
    | \"ADMIN\"\
    | \"DEVICE\";\
\
  actorId?: string;\
  customerId?: string;\
  staffId?: string;\
  organizationId?: string;\
\
  sessionId?: string;\
  deviceId?: string;\
\
  ipAddress?: string;\
  userAgent?: string;\
\
  resourceType?: string;\
  resourceId?: string;\
\
  occurredAt: string;\
\
  severity:\
    | \"INFO\"\
    | \"LOW\"\
    | \"MEDIUM\"\
    | \"HIGH\"\
    | \"CRITICAL\";\
\
  metadata: Record\u003cstring, unknown\u003e;\
};\
```\
\
---\
\
# 49.6 — SECURITY EVENT ≠ APPLICATION LOG\
\
Ordinary application logs are useful for debugging.\
\
Security events are designed for:\
\
```text\
detection\
correlation\
investigation\
audit\
incident response\
```\
\
A security event must therefore have a stable schema.\
\
---\
\
# 49.7 — SECURITY EVENT SOURCES\
\
Sources include:\
\
```text\
AUTHENTICATION\
AUTHORIZATION\
SESSION\
DEVICE\
API\
WEB\
MOBILE\
DATABASE\
ADMIN\
CUSTOMER_SERVICE\
CARDS\
TRANSFERS\
PAYMENTS\
OPEN_BANKING\
DOCUMENTS\
STORAGE\
PROVIDER\
INFRASTRUCTURE\
NETWORK\
CI/CD\
SECRETS\
```\
\
---\
\
# 49.8 — SECURITY EVENT CATEGORIES\
\
```text\
LOGIN\
LOGOUT\
LOGIN_FAILURE\
MFA\
PASSWORD\
SESSION\
DEVICE\
AUTHORIZATION\
PRIVILEGE\
API\
DATA_ACCESS\
DATA_EXPORT\
DOCUMENT_ACCESS\
CONFIGURATION\
ADMIN_ACTION\
DATABASE\
NETWORK\
PROVIDER\
SECURITY_CONTROL\
```\
\
---\
\
# 49.9 — AUTHENTICATION EVENTS\
\
Examples:\
\
```text\
LOGIN_SUCCESS\
LOGIN_FAILURE\
LOGIN_LOCKOUT\
MFA_CHALLENGE\
MFA_SUCCESS\
MFA_FAILURE\
PASSWORD_CHANGED\
PASSWORD_RESET\
RECOVERY_STARTED\
RECOVERY_COMPLETED\
NEW_DEVICE\
DEVICE_REMOVED\
SESSION_CREATED\
SESSION_REVOKED\
```\
\
---\
\
# 49.10 — AUTHORIZATION EVENTS\
\
Examples:\
\
```text\
ACCESS_GRANTED\
ACCESS_DENIED\
PERMISSION_CHANGED\
ROLE_ASSIGNED\
ROLE_REMOVED\
PRIVILEGE_ESCALATION\
BREAK_GLASS_STARTED\
BREAK_GLASS_EXPIRED\
```\
\
---\
\
# 49.11 — DATA ACCESS EVENTS\
\
```text\
CUSTOMER_RECORD_VIEWED\
CUSTOMER_RECORD_SEARCHED\
ACCOUNT_VIEWED\
TRANSACTION_VIEWED\
DOCUMENT_VIEWED\
DOCUMENT_DOWNLOADED\
STATEMENT_DOWNLOADED\
REPORT_EXPORTED\
BULK_DATA_ACCESS\
```\
\
These are especially important for staff monitoring.\
\
---\
\
# 49.12 — ADMIN EVENTS\
\
```text\
ADMIN_LOGIN\
ADMIN_CONFIGURATION_CHANGED\
ADMIN_ROLE_CHANGED\
ADMIN_PERMISSION_CHANGED\
ADMIN_USER_CREATED\
ADMIN_USER_DISABLED\
ADMIN_PROVIDER_CHANGED\
ADMIN_LIMIT_CHANGED\
ADMIN_TEMPLATE_PUBLISHED\
ADMIN_POLICY_PUBLISHED\
```\
\
---\
\
# 49.13 — PRIVILEGED ACCESS\
\
Create:\
\
```text\
src/features/security-operations/privileged-access/\
```\
\
Track:\
\
```text\
privileged user\
role\
permission\
resource\
action\
reason\
approval\
duration\
result\
```\
\
---\
\
# 49.14 — BREAK-GLASS\
\
Emergency access must be explicit.\
\
```text\
REQUEST\
 ↓\
REASON\
 ↓\
AUTHENTICATION\
 ↓\
APPROVAL\
 ↓\
TIME-LIMITED ACCESS\
 ↓\
AUDIT\
 ↓\
AUTOMATIC EXPIRATION\
 ↓\
POST-ACCESS REVIEW\
```\
\
---\
\
# 49.15 — BREAK-GLASS STATES\
\
```text\
REQUESTED\
APPROVED\
ACTIVE\
EXPIRED\
REVOKED\
REVIEW_REQUIRED\
REVIEWED\
```\
\
---\
\
# 49.16 — SECURITY IDENTITY\
\
The SOC needs to distinguish:\
\
```text\
CUSTOMER\
STAFF\
ADMIN\
SERVICE\
PROVIDER\
SYSTEM\
UNKNOWN\
```\
\
This allows rules such as:\
\
```text\
staff accessing many customer records\
```\
\
to be treated differently from:\
\
```text\
customer viewing their own records.\
```\
\
---\
\
# 49.17 — SECURITY SESSION\
\
Track:\
\
```text\
session_id\
identity_id\
customer_id\
staff_id\
device_id\
created_at\
last_activity_at\
expires_at\
revoked_at\
authentication_strength\
mfa_level\
ip_address\
user_agent\
```\
\
Never store raw session tokens.\
\
---\
\
# 49.18 — DEVICE INTELLIGENCE\
\
Device record:\
\
```text\
device_id\
customer_id\
platform\
app_version\
first_seen_at\
last_seen_at\
trusted\
revoked\
risk_level\
```\
\
Do not attempt to collect unnecessary invasive device data.\
\
---\
\
# 49.19 — DEVICE RISK\
\
Potential signals:\
\
```text\
NEW_DEVICE\
UNUSUAL_DEVICE\
DEVICE_CHANGED\
DEVICE_REUSED\
MULTIPLE_ACCOUNTS\
DEVICE_REVOKED\
DEVICE_MISMATCH\
```\
\
These are signals, not automatic proof of malicious behavior.\
\
---\
\
# 49.20 — IP INTELLIGENCE\
\
Track normalized attributes where appropriate:\
\
```text\
ip_address\
network/provider\
country\
region\
first_seen\
last_seen\
reputation\
risk_signal\
```\
\
Avoid treating geographic information alone as proof of compromise.\
\
---\
\
# 49.21 — USER-AGENT NORMALIZATION\
\
Normalize:\
\
```text\
browser\
browser_version\
operating_system\
device_type\
application\
application_version\
```\
\
This makes detection rules consistent.\
\
---\
\
# 49.22 — ASSET MODEL\
\
Security assets include:\
\
```text\
WEB_APPLICATION\
API\
DATABASE\
STORAGE\
QUEUE\
WORKER\
SERVER\
CONTAINER\
SERVICE\
SECRET\
DOMAIN\
CERTIFICATE\
PROVIDER_CONNECTION\
```\
\
Each asset can have:\
\
```text\
owner\
environment\
criticality\
classification\
status\
```\
\
---\
\
# 49.23 — ASSET CRITICALITY\
\
```text\
LOW\
MEDIUM\
HIGH\
CRITICAL\
```\
\
Example:\
\
```text\
Ledger database → CRITICAL\
Customer notification worker → HIGH\
Marketing analytics service → MEDIUM\
```\
\
---\
\
# 49.24 — EVENT NORMALIZATION\
\
External events differ.\
\
The SOC converts them into a canonical structure:\
\
```text\
Provider Event\
      ↓\
Parser\
      ↓\
Normalizer\
      ↓\
Canonical SecurityEvent\
```\
\
This keeps detection rules provider-independent.\
\
---\
\
# 49.25 — EVENT ENRICHMENT\
\
After normalization:\
\
```text\
Security Event\
      ↓\
Identity\
Device\
Session\
IP\
Asset\
Organization\
Geography\
Historical behavior\
```\
\
Enrichment should not mutate the original raw event.\
\
---\
\
# 49.26 — RAW VS NORMALIZED EVENT\
\
Keep separate concepts:\
\
```text\
RAW EVENT\
   ↓\
NORMALIZED EVENT\
   ↓\
ENRICHED EVENT\
```\
\
Raw evidence is preserved according to retention and privacy policy.\
\
---\
\
# 49.27 — CORRELATION ENGINE\
\
Single events are often insufficient.\
\
Example:\
\
```text\
5 failed logins\
+\
new device\
+\
successful MFA\
+\
password reset\
+\
beneficiary creation\
```\
\
Together they may create a stronger security signal.\
\
The correlation engine connects events within configured windows.\
\
---\
\
# 49.28 — CORRELATION WINDOW\
\
Rules can define:\
\
```text\
5 minutes\
15 minutes\
1 hour\
24 hours\
7 days\
```\
\
depending on the behavior being detected.\
\
---\
\
# 49.29 — DETECTION RULE\
\
```ts\
export interface DetectionRule {\
  id: string;\
  name: string;\
  version: number;\
  enabled: boolean;\
\
  eventTypes: string[];\
\
  conditions: DetectionCondition[];\
\
  windowSeconds: number;\
\
  severity: SecuritySeverity;\
\
  actions: DetectionAction[];\
}\
```\
\
---\
\
# 49.30 — DETECTION CONDITIONS\
\
Examples:\
\
```text\
count \u003e threshold\
same identity\
same device\
same IP\
same resource\
different countries\
time outside normal window\
privileged role\
failed attempts\
unusual volume\
```\
\
---\
\
# 49.31 — DETECTION ACTIONS\
\
```text\
CREATE_SIGNAL\
CREATE_ALERT\
ESCALATE\
REQUEST_STEP_UP\
REVOKE_SESSION\
DISABLE_DEVICE\
CREATE_SECURITY_CASE\
NOTIFY_SECURITY_TEAM\
```\
\
Any action affecting customer financial access must go through the appropriate domain security service rather than directly manipulating financial records.\
\
---\
\
# 49.32 — SIGNAL\
\
A signal is evidence that a rule matched.\
\
```text\
Security Events\
      ↓\
Detection Rule\
      ↓\
Signal\
```\
\
Example:\
\
```text\
RULE:\
10 failed logins within 5 minutes\
\
SIGNAL:\
LOGIN_FAILURE_VELOCITY\
```\
\
---\
\
# 49.33 — ALERT\
\
An alert represents something requiring analyst attention.\
\
```text\
SIGNAL\
 ↓\
ALERT\
```\
\
Multiple signals may contribute to one alert.\
\
---\
\
# 49.34 — ALERT STATES\
\
```text\
DETECTED\
OPEN\
ACKNOWLEDGED\
INVESTIGATING\
MITIGATED\
RESOLVED\
CLOSED\
FALSE_POSITIVE\
DUPLICATE\
```\
\
---\
\
# 49.35 — ALERT SEVERITY\
\
```text\
INFO\
LOW\
MEDIUM\
HIGH\
CRITICAL\
```\
\
Severity is determined by documented rules and evidence.\
\
---\
\
# 49.36 — INCIDENT\
\
An incident groups related alerts/events.\
\
```text\
ALERT A\
ALERT B\
ALERT C\
   │\
   ▼\
INCIDENT\
```\
\
---\
\
# 49.37 — INCIDENT STATES\
\
```text\
DETECTED\
ACKNOWLEDGED\
INVESTIGATING\
CONTAINMENT\
MITIGATION\
MONITORING\
RESOLVED\
CLOSED\
```\
\
---\
\
# 49.38 — INCIDENT SEVERITY\
\
```text\
SEV_1\
SEV_2\
SEV_3\
SEV_4\
```\
\
Use documented criteria rather than analyst intuition.\
\
---\
\
# 49.39 — INCIDENT TIMELINE\
\
Every incident gets an immutable timeline:\
\
```text\
09:10 event detected\
09:11 alert generated\
09:13 analyst acknowledged\
09:17 incident created\
09:22 containment action\
09:35 investigation finding\
09:50 mitigation\
10:20 monitoring\
11:00 resolved\
```\
\
This is critical for post-incident review.\
\
---\
\
# 49.40 — SECURITY EVIDENCE\
\
Evidence may include references to:\
\
```text\
security events\
logs\
authentication events\
configuration snapshots\
database audit records\
provider events\
screenshots\
documents\
network metadata\
incident notes\
```\
\
Do not alter original evidence.\
\
---\
\
# 49.41 — EVIDENCE INTEGRITY\
\
Use:\
\
```text\
checksum\
hash\
created_at\
collected_by\
source\
chain_of_custody\
```\
\
For highly sensitive evidence, use immutable or append-only storage controls where available.\
\
---\
\
# 49.42 — EVIDENCE CHAIN OF CUSTODY\
\
```text\
COLLECTED\
 ↓\
HASHED\
 ↓\
STORED\
 ↓\
ACCESSED\
 ↓\
EXPORTED\
 ↓\
ARCHIVED\
```\
\
Every access is audited.\
\
---\
\
# 49.43 — CONTAINMENT\
\
Possible containment actions:\
\
```text\
REVOKE_SESSION\
REVOKE_DEVICE\
DISABLE_ACCOUNT_ACCESS\
DISABLE_API_KEY\
BLOCK_IP\
DISABLE_PROVIDER_CONNECTION\
ISOLATE_SERVICE\
ROTATE_SECRET\
DISABLE_ADMIN_ACCESS\
```\
\
Some actions require approval.\
\
---\
\
# 49.44 — FINANCIAL SAFETY\
\
The SOC must not directly modify ledger records.\
\
Incorrect:\
\
```text\
SOC\
 ↓\
DELETE TRANSACTION\
```\
\
Correct:\
\
```text\
SOC\
 ↓\
SECURITY CONTROL\
 ↓\
DOMAIN SERVICE\
 ↓\
AUTHORIZED FINANCIAL ACTION\
```\
\
---\
\
# 49.45 — SESSION REVOCATION\
\
For compromised sessions:\
\
```text\
Security Alert\
 ↓\
Session Service\
 ↓\
Revoke session\
 ↓\
Audit\
 ↓\
Customer security notification\
```\
\
---\
\
# 49.46 — DEVICE REVOCATION\
\
```text\
Security Incident\
 ↓\
Device Service\
 ↓\
Device REVOKED\
 ↓\
Existing sessions invalidated where configured\
 ↓\
Audit\
```\
\
---\
\
# 49.47 — SECRET ROTATION\
\
For exposed credentials:\
\
```text\
DETECTION\
 ↓\
INCIDENT\
 ↓\
APPROVAL / AUTOMATION\
 ↓\
SECRET ROTATION\
 ↓\
SERVICE RESTART / RELOAD\
 ↓\
VALIDATION\
 ↓\
AUDIT\
```\
\
Secrets must never be written into the incident record.\
\
---\
\
# 49.48 — THREAT INTELLIGENCE\
\
Create:\
\
```text\
src/features/security-operations/threat-intelligence/\
```\
\
Objects:\
\
```text\
threat source\
indicator\
indicator type\
confidence\
validity period\
source reliability\
tags\
```\
\
---\
\
# 49.49 — INDICATOR TYPES\
\
```text\
IP\
DOMAIN\
URL\
HASH\
EMAIL\
CERTIFICATE\
DEVICE_IDENTIFIER\
```\
\
Only collect indicators appropriate for the organization's security program and legal/privacy requirements.\
\
---\
\
# 49.50 — INDICATOR LIFECYCLE\
\
```text\
RECEIVED\
 ↓\
VALIDATING\
 ↓\
ACTIVE\
 ↓\
EXPIRED\
 ↓\
RETIRED\
```\
\
---\
\
# 49.51 — INDICATOR MATCH\
\
```text\
Event\
 ↓\
Indicator lookup\
 ↓\
Potential match\
 ↓\
Enrichment\
 ↓\
Detection rule\
 ↓\
Signal\
```\
\
An indicator match alone does not necessarily prove compromise.\
\
---\
\
# 49.52 — INSIDER-RISK SIGNALS\
\
Monitor authorized activity patterns such as:\
\
```text\
unusually large customer searches\
bulk document access\
repeated break-glass usage\
unusual exports\
access outside normal operational patterns\
large-scale record viewing\
repeated permission changes\
```\
\
These are review signals, not automatic accusations.\
\
---\
\
# 49.53 — STAFF MONITORING\
\
Staff activity should be traceable through:\
\
```text\
staff_id\
role\
team\
permission\
resource\
action\
timestamp\
reason\
result\
```\
\
---\
\
# 49.54 — BULK ACCESS DETECTION\
\
Example:\
\
```text\
STAFF USER\
 ↓\
1000 customer profiles\
 ↓\
10 minutes\
```\
\
Detection:\
\
```text\
BULK_CUSTOMER_ACCESS\
```\
\
Then:\
\
```text\
signal\
 ↓\
alert\
 ↓\
analyst review\
```\
\
---\
\
# 49.55 — BREAK-GLASS MONITORING\
\
Generate alert when:\
\
```text\
break-glass activated\
```\
\
and higher severity when:\
\
```text\
unusual frequency\
+\
sensitive resources\
+\
large data access\
```\
\
---\
\
# 49.56 — API SECURITY\
\
Monitor:\
\
```text\
authentication failures\
authorization failures\
invalid tokens\
expired tokens\
rate-limit violations\
unusual API volume\
endpoint enumeration\
invalid payload patterns\
webhook abuse\
credential misuse\
```\
\
---\
\
# 49.57 — API ABUSE DETECTION\
\
Example:\
\
```text\
1000 requests\
+\
same API key\
+\
many invalid resource IDs\
```\
\
Signal:\
\
```text\
API_ENUMERATION\
```\
\
---\
\
# 49.58 — DATABASE SECURITY EVENTS\
\
Examples:\
\
```text\
privileged query\
schema modification\
permission modification\
unexpected database connection\
bulk export\
failed privileged operation\
migration execution\
```\
\
Database logs should be integrated without exposing credentials.\
\
---\
\
# 49.59 — CONFIGURATION SECURITY\
\
Track:\
\
```text\
security policy changes\
RBAC changes\
rate-limit changes\
provider changes\
webhook configuration\
CSP changes\
storage permissions\
environment configuration\
```\
\
High-impact changes require audit and potentially approval.\
\
---\
\
# 49.60 — APPLICATION SECURITY\
\
Track:\
\
```text\
security exception\
input validation failure\
unexpected error spike\
authentication bypass signal\
authorization mismatch\
CSRF rejection\
CSP violation\
suspicious request\
```\
\
---\
\
# 49.61 — SECURITY ALERT DEDUPLICATION\
\
A repeated underlying event should not flood analysts.\
\
Use:\
\
```text\
rule_id\
resource\
identity\
window\
signal fingerprint\
```\
\
to group related alerts.\
\
---\
\
# 49.62 — ALERT FINGERPRINT\
\
Example:\
\
```text\
fingerprint =\
hash(\
  detectionRule\
  + identity\
  + resource\
  + normalizedSignal\
)\
```\
\
---\
\
# 49.63 — ALERT ASSIGNMENT\
\
Assignment can use:\
\
```text\
security queue\
team\
skill\
severity\
region\
availability\
workload\
```\
\
---\
\
# 49.64 — SECURITY QUEUES\
\
```text\
AUTHENTICATION\
ACCOUNT_SECURITY\
API_SECURITY\
DATA_SECURITY\
PRIVILEGED_ACCESS\
INFRASTRUCTURE\
PROVIDER_SECURITY\
INCIDENT_RESPONSE\
THREAT_INTELLIGENCE\
```\
\
---\
\
# 49.65 — ESCALATION\
\
```text\
Analyst\
 ↓\
Senior Analyst\
 ↓\
Security Lead\
 ↓\
Incident Commander\
 ↓\
Executive / Legal / Compliance\
```\
\
Escalation depends on documented severity and impact.\
\
---\
\
# 49.66 — SECURITY PLAYBOOKS\
\
Create:\
\
```text\
src/features/security-operations/playbooks/\
```\
\
Examples:\
\
```text\
account-compromise\
credential-compromise\
admin-account-compromise\
api-key-compromise\
provider-compromise\
data-exposure\
malware-suspected\
service-takeover\
suspicious-staff-access\
webhook-abuse\
```\
\
---\
\
# 49.67 — PLAYBOOK STRUCTURE\
\
```text\
Detection\
 ↓\
Triage\
 ↓\
Validation\
 ↓\
Containment\
 ↓\
Evidence preservation\
 ↓\
Recovery\
 ↓\
Communication\
 ↓\
Post-incident review\
```\
\
---\
\
# 49.68 — PLAYBOOK AUTOMATION\
\
Automation can perform safe repetitive operations.\
\
Examples:\
\
```text\
revoke session\
disable API key\
create incident\
collect event references\
notify security team\
```\
\
High-impact actions may require approval.\
\
---\
\
# 49.69 — PLAYBOOK EXECUTION\
\
```text\
PLAYBOOK\
 ↓\
VERSION\
 ↓\
EXECUTION\
 ↓\
STEP\
 ↓\
RESULT\
 ↓\
AUDIT\
```\
\
Every step must be traceable.\
\
---\
\
# 49.70 — SECURITY CASE\
\
Security cases are separate from customer-service cases.\
\
```text\
SECURITY CASE\
 ≠\
CUSTOMER SERVICE CASE\
```\
\
A customer-service case may link to a security case without exposing internal security information to the customer.\
\
---\
\
# 49.71 — SECURITY CASE DATA\
\
```text\
case_id\
incident_id\
classification\
owner\
status\
priority\
created_at\
closed_at\
```\
\
---\
\
# 49.72 — SECURITY CASE STATES\
\
```text\
OPEN\
ASSIGNED\
INVESTIGATING\
WAITING\
CONTAINMENT\
REMEDIATION\
REVIEW\
RESOLVED\
CLOSED\
```\
\
---\
\
# 49.73 — CUSTOMER DISCLOSURE BOUNDARY\
\
Internal SOC information must not automatically appear in:\
\
```text\
Customer Service\
Customer 360\
Customer Notifications\
```\
\
For example, customers should not automatically receive:\
\
```text\
internal detection rule\
internal risk score\
SOC analyst notes\
threat intelligence source\
investigation strategy\
```\
\
---\
\
# 49.74 — CUSTOMER SECURITY NOTIFICATION\
\
Instead expose controlled messages such as:\
\
```text\
\"We detected unusual activity and temporarily restricted access. Please verify your identity.\"\
```\
\
The exact message is governed by the communications platform from 
