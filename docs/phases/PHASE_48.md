# Phase 48 notifications.

Phase 48 notifications.\
\
```text\
CASE_CREATED\
CASE_ASSIGNED\
CASE_WAITING_CUSTOMER\
CASE_RESOLVED\
COMPLAINT_RECEIVED\
COMPLAINT_RESOLVED\
CALLBACK_CONFIRMED\
DOCUMENT_REQUESTED\
```\
\
---\
\
# 47.53 — CUSTOMER SATISFACTION\
\
After eligible interactions:\
\
```text\
RESOLVED\
 ↓\
SURVEY\
 ↓\
CUSTOMER RESPONSE\
```\
\
Metrics:\
\
```text\
CSAT\
Response Rate\
Resolution Satisfaction\
Agent Interaction Rating\
```\
\
Do not use customer satisfaction scores to override financial or compliance decisions.\
\
---\
\
# 47.54 — QUALITY REVIEW\
\
Supervisor quality reviews can evaluate:\
\
```text\
Authentication procedure\
Accuracy\
Policy adherence\
Communication\
Documentation\
Resolution\
Escalation\
Data handling\
```\
\
---\
\
# 47.55 — QUALITY SCORE\
\
Quality-review scores are operational controls, not customer risk scores.\
\
Store:\
\
```text\
review_id\
agent_id\
case_id\
reviewer_id\
criteria\
score\
comments\
review_version\
```\
\
---\
\
# 47.56 — WORKFORCE MANAGEMENT\
\
Future workforce data:\
\
```text\
shift\
working hours\
queue assignment\
capacity\
availability\
skills\
language\
planned absence\
```\
\
Do not let workforce scheduling modify banking permissions.\
\
---\
\
# 47.57 — CONTACT ROUTING ENGINE\
\
```text\
Incoming interaction\
       ↓\
Identify customer\
       ↓\
Identify intent\
       ↓\
Check authentication\
       ↓\
Determine category\
       ↓\
Determine language\
       ↓\
Determine skill\
       ↓\
Determine priority\
       ↓\
Queue\
       ↓\
Agent\
```\
\
---\
\
# 47.58 — ROUTING RULE EXAMPLE\
\
```ts\
export interface ContactRoutingContext {\
  customerId?: string;\
  organizationId?: string;\
  channel: \"CHAT\" | \"PHONE\" | \"EMAIL\" | \"BRANCH\";\
  category: string;\
  language: string;\
  priority: string;\
  authenticated: boolean;\
}\
```\
\
---\
\
# 47.59 — ROUTING RESULT\
\
```ts\
export interface ContactRoutingResult {\
  queueId: string;\
  priority: string;\
  requiredSkills: string[];\
  slaPolicyId: string;\
  escalationPolicyId?: string;\
}\
```\
\
---\
\
# 47.60 — CASE SERVICE\
\
```ts\
export interface CaseService {\
  createCase(\
    request: CreateCaseRequest\
  ): Promise\u003cServiceCase\u003e;\
\
  assignCase(\
    caseId: string,\
    request: AssignCaseRequest\
  ): Promise\u003cvoid\u003e;\
\
  addEvent(\
    caseId: string,\
    event: CaseEventRequest\
  ): Promise\u003cvoid\u003e;\
\
  escalate(\
    caseId: string,\
    request: EscalateCaseRequest\
  ): Promise\u003cvoid\u003e;\
\
  resolve(\
    caseId: string,\
    request: ResolveCaseRequest\
  ): Promise\u003cvoid\u003e;\
\
  close(\
    caseId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
---\
\
# 47.61 — CUSTOMER 360 SERVICE\
\
```ts\
export interface Customer360Service {\
  getCustomer360(\
    customerId: string,\
    actor: ServiceActor\
  ): Promise\u003cCustomer360View\u003e;\
\
  getAccounts(\
    customerId: string,\
    actor: ServiceActor\
  ): Promise\u003cCustomerAccountSummary[]\u003e;\
\
  getServiceHistory(\
    customerId: string,\
    actor: ServiceActor\
  ): Promise\u003cServiceInteraction[]\u003e;\
}\
```\
\
The service must enforce authorization before assembling sensitive sections.\
\
---\
\
# 47.62 — CUSTOMER 360 RESPONSE\
\
Do not return one unrestricted database object.\
\
Use explicit sections:\
\
```ts\
type Customer360View = {\
  identity: CustomerIdentitySummary;\
  contact: CustomerContactSummary;\
  accounts: CustomerAccountSummary[];\
  cards: CustomerCardSummary[];\
  service: CustomerServiceSummary;\
  cases: CaseSummary[];\
  documents: DocumentSummary[];\
  security: CustomerSecuritySummary;\
};\
```\
\
---\
\
# 47.63 — SERVICE REQUEST SERVICE\
\
```ts\
export interface ServiceRequestService {\
  create(\
    request: CreateServiceRequest\
  ): Promise\u003cServiceRequest\u003e;\
\
  validate(\
    requestId: string\
  ): Promise\u003cServiceRequestValidation\u003e;\
\
  execute(\
    requestId: string\
  ): Promise\u003cServiceRequestResult\u003e;\
\
  cancel(\
    requestId: string\
  ): Promise\u003cvoid\u003e;\
}\
```\
\
Sensitive requests should delegate to the underlying domain workflow.\
\
---\
\
# 47.64 — CASE DOES NOT EXECUTE FINANCIAL ACTIONS\
\
For example:\
\
```text\
Customer says:\
\"Please reverse my transfer.\"\
```\
\
Support creates:\
\
```text\
CASE\
```\
\
Then the transfer domain decides whether:\
\
```text\
cancel\
recall\
return\
investigate\
```\
\
is possible.\
\
The case system does not directly mutate the transfer.\
\
---\
\
# 47.65 — COMPLAINT DOES NOT OVERRIDE OPERATIONS\
\
Similarly:\
\
```text\
Complaint\
 ↓\
Investigation\
 ↓\
Operational action if warranted\
```\
\
The complaint system records the issue; the responsible financial/operational domain performs authorized changes.\
\
---\
\
# 47.66 — API ROUTES\
\
Customer:\
\
```text\
GET  /api/support/cases\
POST /api/support/cases\
GET  /api/support/cases/:id\
POST /api/support/cases/:id/messages\
POST /api/support/cases/:id/callback\
POST /api/support/cases/:id/close\
\
GET  /api/support/interactions\
GET  /api/support/knowledge\
GET  /api/support/callbacks\
```\
\
---\
\
# 47.67 — AGENT API\
\
```text\
GET  /api/admin/customer-service/queues\
GET  /api/admin/customer-service/cases\
GET  /api/admin/customer-service/cases/:id\
POST /api/admin/customer-service/cases/:id/assign\
POST /api/admin/customer-service/cases/:id/escalate\
POST /api/admin/customer-service/cases/:id/resolve\
POST /api/admin/customer-service/cases/:id/close\
\
GET  /api/admin/customer-service/customers/:id/360\
POST /api/admin/customer-service/customers/:id/notes\
POST /api/admin/customer-service/callbacks\
```\
\
---\
\
# 47.68 — COMPLAINT API\
\
```text\
POST /api/support/complaints\
GET  /api/support/complaints\
GET  /api/support/complaints/:id\
POST /api/support/complaints/:id/messages\
```\
\
Admin:\
\
```text\
GET  /api/admin/complaints\
GET  /api/admin/complaints/:id\
POST /api/admin/complaints/:id/assign\
POST /api/admin/complaints/:id/escalate\
POST /api/admin/complaints/:id/resolve\
POST /api/admin/complaints/:id/close\
```\
\
---\
\
# 47.69 — RLS\
\
Customer:\
\
```text\
customer_id = authenticated customer\
```\
\
Organization:\
\
```text\
organization_id\
+\
business role\
+\
permission\
```\
\
Staff:\
\
```text\
staff identity\
+\
permission\
+\
queue/team scope\
+\
data classification\
```\
\
Supervisor access should not automatically mean unrestricted customer access.\
\
---\
\
# 47.70 — AGENT DATA ACCESS\
\
Every agent request should resolve:\
\
```text\
staff\
 ↓\
role\
 ↓\
permission\
 ↓\
department\
 ↓\
team\
 ↓\
queue\
 ↓\
customer relationship\
 ↓\
classification\
```\
\
---\
\
# 47.71 — BREAK-GLASS ACCESS\
\
For exceptional cases:\
\
```text\
BREAK_GLASS\
```\
\
may allow controlled temporary access.\
\
Requirements:\
\
```text\
explicit reason\
strong authentication\
approval where configured\
time limit\
full audit\
automatic expiration\
post-review\
```\
\
Break-glass must not become normal access.\
\
---\
\
# 47.72 — AUDIT EVENTS\
\
CRM:\
\
```text\
CRM_PROFILE_VIEWED\
CUSTOMER_SEARCHED\
CUSTOMER_360_VIEWED\
CUSTOMER_RELATIONSHIP_VIEWED\
CUSTOMER_NOTE_CREATED\
CUSTOMER_NOTE_UPDATED\
```\
\
Cases:\
\
```text\
CASE_CREATED\
CASE_ASSIGNED\
CASE_REASSIGNED\
CASE_EVENT_ADDED\
CASE_ESCALATED\
CASE_RESOLVED\
CASE_CLOSED\
CASE_REOPENED\
```\
\
Complaints:\
\
```text\
COMPLAINT_CREATED\
COMPLAINT_ACKNOWLEDGED\
COMPLAINT_ESCALATED\
COMPLAINT_RESOLVED\
COMPLAINT_CLOSED\
```\
\
Callbacks:\
\
```text\
CALLBACK_REQUESTED\
CALLBACK_SCHEDULED\
CALLBACK_ASSIGNED\
CALLBACK_ATTEMPTED\
CALLBACK_COMPLETED\
CALLBACK_FAILED\
```\
\
Agent:\
\
```text\
AGENT_SIGNED_IN\
AGENT_PRESENCE_CHANGED\
AGENT_QUEUE_CHANGED\
AGENT_BREAK_GLASS_USED\
```\
\
Knowledge:\
\
```text\
KNOWLEDGE_ARTICLE_CREATED\
KNOWLEDGE_ARTICLE_UPDATED\
KNOWLEDGE_ARTICLE_APPROVED\
KNOWLEDGE_ARTICLE_PUBLISHED\
KNOWLEDGE_ARTICLE_RETIRED\
```\
\
---\
\
# 47.73 — SEARCH AUDIT\
\
Customer search itself is auditable:\
\
```text\
CUSTOMER_SEARCHED\
```\
\
with:\
\
```text\
actor\
search category\
timestamp\
reason/reference\
result count\
```\
\
Do not store unnecessary raw sensitive search terms in audit logs.\
\
---\
\
# 47.74 — OBSERVABILITY\
\
Track:\
\
```text\
Case creation rate\
Queue depth\
Oldest case age\
Average first response\
Average resolution time\
SLA at-risk count\
SLA breaches\
Escalation rate\
Reopen rate\
Callback success rate\
Chat abandonment\
Agent occupancy\
Knowledge article usage\
Customer satisfaction\
Complaint volume\
```\
\
---\
\
# 47.75 — SERVICE ALERTS\
\
Examples:\
\
```text\
QUEUE_BACKLOG_HIGH\
SLA_BREACH_RATE_HIGH\
CALLBACK_FAILURE_RATE_HIGH\
CHAT_QUEUE_OVERFLOW\
AGENT_CAPACITY_LOW\
COMPLAINT_BACKLOG_HIGH\
CASE_PROCESSING_FAILURE\
CUSTOMER_SEARCH_ANOMALY\
```\
\
---\
\
# 47.76 — SECURITY MONITORING\
\
Detect unusual staff behavior:\
\
```text\
Large customer-search volume\
Repeated access to unrelated customers\
After-hours access\
Repeated break-glass usage\
Bulk document viewing\
Unusual account lookups\
Repeated sensitive profile access\
```\
\
These are signals for review, not automatic accusations.\
\
---\
\
# 47.77 — NOTIFICATION INTEGRATION\
\
Case event:\
\
```text\
CASE_CREATED\
```\
\
produces:\
\
```text\
OUTBOX EVENT\
 ↓\
NOTIFICATION POLICY\
 ↓\
CUSTOMER PREFERENCE\
 ↓\
TEMPLATE\
 ↓\
EMAIL / SMS / PUSH / IN-APP\
```\
\
Existing notification architecture remains responsible for delivery.\
\
---\
\
# 47.78 — CASE EVENT MODEL\
\
Every case state transition should create an event:\
\
```text\
case_id\
event_type\
previous_status\
new_status\
actor_type\
actor_id\
reason\
metadata\
created_at\
```\
\
The event history should be append-only.\
\
---\
\
# 47.79 — CASE TIMELINE\
\
Example:\
\
```text\
10:02 Customer opened case\
10:03 Case routed to Cards queue\
10:05 Agent assigned\
10:08 Agent requested additional information\
10:21 Customer responded\
10:24 Investigation started\
10:41 Resolved\
10:42 Customer notified\
```\
\
---\
\
# 47.80 — TASKS\
\
Cases can create tasks:\
\
```text\
CONTACT_CUSTOMER\
VERIFY_DOCUMENT\
CONTACT_PROVIDER\
CHECK_SETTLEMENT\
REVIEW_TRANSACTION\
REQUEST_COMPLIANCE_REVIEW\
REQUEST_FRAUD_REVIEW\
```\
\
Task states:\
\
```text\
PENDING\
ASSIGNED\
IN_PROGRESS\
COMPLETED\
CANCELLED\
```\
\
---\
\
# 47.81 — TASK OWNERSHIP\
\
A task can belong to:\
\
```text\
AGENT\
TEAM\
DEPARTMENT\
SPECIALIST\
EXTERNAL_PROVIDER\
```\
\
Provider tasks must not expose unnecessary customer information.\
\
---\
\
# 47.82 — CUSTOMER ATTACHMENTS\
\
Customer attachments follow the existing document security model:\
\
```text\
UPLOAD\
 ↓\
QUARANTINE\
 ↓\
VALIDATE\
 ↓\
MALWARE SCAN\
 ↓\
CLASSIFY\
 ↓\
STORE PRIVATELY\
 ↓\
LINK TO CASE\
```\
\
Never use permanent public storage URLs.\
\
---\
\
# 47.83 — CASE DOCUMENT ACCESS\
\
Agent:\
\
```text\
case access\
+\
document permission\
+\
classification\
```\
\
Customer:\
\
```text\
customer ownership\
+\
document status\
+\
customer-visible flag\
```\
\
---\
\
# 47.84 — CONTACT-CENTER DATABASE INDEXES\
\
Important indexes:\
\
```text\
cases(customer_id, status)\
cases(queue_id, status, priority)\
cases(assigned_agent_id, status)\
cases(sla_due_at, status)\
cases(created_at)\
case_events(case_id, created_at)\
interactions(customer_id, created_at)\
callbacks(customer_id, status)\
callbacks(scheduled_at, status)\
agents(team_id, status)\
knowledge_articles(category_id, status)\
```\
\
---\
\
# 47.85 — CONCURRENCY\
\
Case assignment must be concurrency safe.\
\
Two agents cannot simultaneously claim the same case.\
\
Use:\
\
```text\
transaction\
+\
row locking\
+\
state validation\
```\
\
Example:\
\
```text\
CASE = OPEN\
Agent A → attempts assignment\
Agent B → attempts assignment\
```\
\
Exactly one assignment succeeds.\
\
---\
\
# 47.86 — CASE IDEMPOTENCY\
\
Customer submits the same request twice because the network timed out.\
\
Use:\
\
```text\
customer_id\
+\
idempotency_key\
+\
request_type\
```\
\
to avoid creating duplicate service cases where appropriate.\
\
---\
\
# 47.87 — DUPLICATE CASE DETECTION\
\
Potential duplicate signals:\
\
```text\
same customer\
same category\
same linked transaction\
same time window\
same reason\
```\
\
A duplicate suggestion should not automatically close a case.\
\
An agent or workflow can link:\
\
```text\
CASE A\
↔\
CASE B\
```\
\
---\
\
# 47.88 — CASE MERGING\
\
Case merging must preserve history:\
\
```text\
CASE A\
CASE B\
 ↓\
PRIMARY CASE\
 ↓\
Linked case references\
```\
\
Do not physically delete the historical case.\
\
---\
\
# 47.89 — CASE REOPEN\
\
A resolved case may be reopened if:\
\
```text\
customer responds\
new evidence\
resolution failed\
provider update\
new related transaction\
```\
\
Reopening creates an explicit event.\
\
---\
\
# 47.90 — CUSTOMER SERVICE ERROR CATALOG\
\
```text\
CASE_NOT_FOUND\
CASE_ALREADY_CLOSED\
CASE_NOT_ASSIGNABLE\
AGENT_NOT_AUTHORIZED\
QUEUE_NOT_FOUND\
QUEUE_FULL\
SLA_POLICY_NOT_FOUND\
INVALID_CASE_TRANSITION\
DUPLICATE_CASE\
CUSTOMER_NOT_FOUND\
CUSTOMER_ACCESS_DENIED\
SERVICE_REQUEST_NOT_SUPPORTED\
CALLBACK_NOT_AVAILABLE\
CALLBACK_WINDOW_INVALID\
DOCUMENT_ACCESS_DENIED\
KNOWLEDGE_ARTICLE_NOT_PUBLISHED\
BREAK_GLASS_NOT_AUTHORIZED\
BREAK_GLASS_EXPIRED\
SENSITIVE_ACTION_REQUIRES_STEP_UP\
```\
\
---\
\
# 47.91 — TEST ARCHITECTURE\
\
```text\
tests/customer-service/\
├── customer-360.test.ts\
├── customer-search.test.ts\
├── authorization.test.ts\
├── field-redaction.test.ts\
├── case-lifecycle.test.ts\
├── case-assignment.test.ts\
├── case-concurrency.test.ts\
├── case-idempotency.test.ts\
├── duplicate-case.test.ts\
├── case-merge.test.ts\
├── case-reopen.test.ts\
├── sla.test.ts\
├── escalation.test.ts\
├── complaint.test.ts\
├── service-request.test.ts\
├── callback.test.ts\
├── chat-handoff.test.ts\
├── knowledge.test.ts\
├── attachment-security.test.ts\
├── break-glass.test.ts\
├── audit.test.ts\
└── security-monitoring.test.ts\
```\
\
---\
\
# 47.92 — CRITICAL TEST: CROSS-CUSTOMER ACCESS\
\
```text\
Customer A\
Agent\
Customer B account\
```\
\
Agent attempts access without authorized relationship.\
\
Expected:\
\
```text\
DENIED\
+\
AUDIT EVENT\
```\
\
---\
\
# 47.93 — CRITICAL TEST: FIELD REDACTION\
\
Agent has permission to view an account.\
\
Expected:\
\
```text\
Account:\
••••••7821\
```\
\
Not:\
\
```text\
full sensitive credential\
```\
\
unless a specific authorized workflow requires it.\
\
---\
\
# 47.94 — CRITICAL TEST: FINANCIAL ACTION\
\
Customer opens:\
\
```text\
\"Please cancel my transfer.\"\
```\
\
Support agent clicks:\
\
```text\
Cancel transfer\
```\
\
System must invoke the transfer domain's authorization and state machine.\
\
It must **not** allow the CRM layer to directly update:\
\
```text\
transfers.status = CANCELLED\
```\
\
---\
\
# 47.95 — CRITICAL TEST: SLA PAUSE\
\
```text\
Case\
 ↓\
WAITING_CUSTOMER\
```\
\
If policy permits pause:\
\
```text\
SLA clock pauses\
```\
\
When customer responds:\
\
```text\
SLA clock resumes\
```\
\
The pause interval must be recorded.\
\
---\
\
# 47.96 — CRITICAL TEST: AGENT CONCURRENCY\
\
```text\
Case = OPEN\
\
Agent A → assign\
Agent B → assign\
```\
\
Expected:\
\
```text\
one successful assignment\
one rejected/stale operation\
```\
\
---\
\
# 47.97 — CRITICAL TEST: BREAK-GLASS\
\
```text\
Agent\
 ↓\
Break-glass request\
```\
\
System requires:\
\
```text\
reason\
+\
authorization\
+\
time-bound access\
+\
audit\
```\
\
After expiration:\
\
```text\
access denied\
```\
\
---\
\
# 47.98 — CRITICAL TEST: INTERNAL NOTE\
\
Agent creates:\
\
```text\
INTERNAL_NOTE\
```\
\
Customer requests case history.\
\
Expected:\
\
```text\
internal note excluded\
```\
\
unless explicitly classified as customer-visible.\
\
---\
\
# 47.99 — CRITICAL TEST: CHAT HANDOFF\
\
```text\
Customer\
 ↓\
Bot\
 ↓\
Human handoff\
```\
\
Expected:\
\
```text\
customer identity\
conversation history\
intent\
relevant case\
authentication status\
```\
\
are transferred without exposing hidden internal reasoning or restricted fraud/compliance data.\
\
---\
\
# 47.100 — MASTER 
