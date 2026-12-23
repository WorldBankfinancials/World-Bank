# Phase 46 migration `637`:

Phase 46 migration `637`:\
\
```text\
638_crm_profiles.sql\
639_crm_relationships.sql\
640_crm_interactions.sql\
641_crm_interaction_participants.sql\
642_crm_customer_segments.sql\
643_crm_customer_activities.sql\
644_crm_customer_tasks.sql\
645_crm_customer_notes.sql\
646_crm_internal_notes.sql\
647_service_cases.sql\
648_service_case_events.sql\
649_service_case_categories.sql\
650_service_case_reasons.sql\
651_service_case_assignments.sql\
652_service_case_queues.sql\
653_service_case_priorities.sql\
654_service_case_sla.sql\
655_service_case_escalations.sql\
656_service_case_tasks.sql\
657_complaints.sql\
658_complaint_events.sql\
659_complaint_resolutions.sql\
660_service_requests.sql\
661_service_request_events.sql\
662_callbacks.sql\
663_callback_attempts.sql\
664_contact_center_agents.sql\
665_contact_center_teams.sql\
666_contact_center_departments.sql\
667_contact_center_presence.sql\
668_contact_center_routing.sql\
669_contact_center_dispositions.sql\
670_customer_contact_history.sql\
671_knowledge_articles.sql\
672_knowledge_article_versions.sql\
673_knowledge_categories.sql\
674_knowledge_feedback.sql\
675_agent_macros.sql\
676_agent_templates.sql\
677_customer_satisfaction.sql\
678_quality_reviews.sql\
679_quality_review_scores.sql\
680_customer_service_exports.sql\
681_customer_service_rls.sql\
682_customer_service_indexes.sql\
683_customer_service_functions.sql\
684_customer_service_jobs.sql\
```\
\
---\
\
# 47.7 — CRM PROFILE\
\
The CRM profile references the existing customer.\
\
```sql\
crm_profiles\
```\
\
Conceptual fields:\
\
```text\
customer_id\
preferred_language\
preferred_contact_channel\
preferred_contact_time\
service_segment\
relationship_manager_id\
customer_since\
last_interaction_at\
service_priority\
created_at\
updated_at\
```\
\
Do not duplicate:\
\
```text\
password\
MFA secret\
full card number\
CVV\
PIN\
private keys\
authentication tokens\
```\
\
---\
\
# 47.8 — CUSTOMER RELATIONSHIPS\
\
Support relationships such as:\
\
```text\
CUSTOMER ↔ JOINT_ACCOUNT\
CUSTOMER ↔ BUSINESS\
CUSTOMER ↔ BENEFICIARY\
CUSTOMER ↔ GUARANTOR\
CUSTOMER ↔ AUTHORIZED_REPRESENTATIVE\
CUSTOMER ↔ POWER_OF_ATTORNEY\
CUSTOMER ↔ RELATIONSHIP_MANAGER\
```\
\
Each relationship has:\
\
```text\
relationship_type\
subject_id\
object_id\
status\
effective_from\
effective_to\
```\
\
---\
\
# 47.9 — INTERACTIONS\
\
Every meaningful service contact becomes an interaction.\
\
Types:\
\
```text\
PHONE\
EMAIL\
CHAT\
VIDEO\
BRANCH\
CALLBACK\
SOCIAL\
SECURE_MESSAGE\
SYSTEM\
```\
\
Direction:\
\
```text\
INBOUND\
OUTBOUND\
INTERNAL\
```\
\
---\
\
# 47.10 — INTERACTION PURPOSE\
\
Examples:\
\
```text\
ACCOUNT_SUPPORT\
TRANSACTION_QUERY\
CARD_SUPPORT\
TRANSFER_SUPPORT\
LOAN_SUPPORT\
INSURANCE_SUPPORT\
KYC_SUPPORT\
COMPLAINT\
FRAUD_REPORT\
TECHNICAL_SUPPORT\
GENERAL_ENQUIRY\
```\
\
---\
\
# 47.11 — INTERACTION LIFECYCLE\
\
```text\
RECEIVED\
 ↓\
IDENTIFIED\
 ↓\
ROUTED\
 ↓\
ASSIGNED\
 ↓\
IN_PROGRESS\
 ↓\
WAITING_CUSTOMER\
 ↓\
WAITING_INTERNAL\
 ↓\
RESOLVED\
 ↓\
CLOSED\
```\
\
---\
\
# 47.12 — CASE MANAGEMENT\
\
A case is the durable business record of a service issue.\
\
```text\
CASE\
├── Customer\
├── Organization\
├── Category\
├── Reason\
├── Priority\
├── Status\
├── Owner\
├── Queue\
├── SLA\
├── Events\
├── Tasks\
├── Attachments\
├── Internal Notes\
├── Customer Messages\
├── Escalations\
└── Resolution\
```\
\
---\
\
# 47.13 — CASE TYPES\
\
```text\
ACCOUNT_ISSUE\
CARD_ISSUE\
TRANSFER_ISSUE\
PAYMENT_ISSUE\
LOAN_ISSUE\
INSURANCE_ISSUE\
INVESTMENT_ISSUE\
KYC_REQUEST\
DOCUMENT_REQUEST\
STATEMENT_REQUEST\
COMPLAINT\
FRAUD_REPORT\
TECHNICAL_ISSUE\
SERVICE_REQUEST\
GENERAL_ENQUIRY\
```\
\
---\
\
# 47.14 — CASE STATUS\
\
```text\
NEW\
 ↓\
OPEN\
 ↓\
ASSIGNED\
 ↓\
IN_PROGRESS\
```\
\
Waiting states:\
\
```text\
WAITING_CUSTOMER\
WAITING_INTERNAL\
WAITING_PROVIDER\
WAITING_COMPLIANCE\
WAITING_EXTERNAL\
```\
\
Resolution:\
\
```text\
RESOLUTION_PENDING\
 ↓\
RESOLVED\
 ↓\
CLOSED\
```\
\
Alternative terminal states:\
\
```text\
CANCELLED\
DUPLICATE\
REJECTED\
```\
\
---\
\
# 47.15 — CASE PRIORITY\
\
```text\
LOW\
NORMAL\
HIGH\
URGENT\
CRITICAL\
```\
\
Priority is operational.\
\
It must not automatically mean that the customer's financial issue receives an unauthorized bypass.\
\
---\
\
# 47.16 — CASE CATEGORIES\
\
Configuration-driven:\
\
```text\
Accounts\
Cards\
Payments\
Transfers\
Loans\
Insurance\
Investments\
KYC\
Documents\
Security\
Fraud\
Technical\
Complaints\
General\
```\
\
Each category can define:\
\
```text\
default_queue\
default_priority\
SLA policy\
required permissions\
escalation policy\
allowed dispositions\
```\
\
---\
\
# 47.17 — CASE ASSIGNMENT\
\
```text\
CASE\
 ↓\
QUEUE\
 ↓\
ROUTING RULE\
 ↓\
TEAM\
 ↓\
AGENT\
```\
\
Assignment may be:\
\
```text\
MANUAL\
AUTOMATIC\
ROUND_ROBIN\
SKILL_BASED\
PRIORITY_BASED\
LOAD_BALANCED\
```\
\
---\
\
# 47.18 — SKILL-BASED ROUTING\
\
Agents may have controlled skills:\
\
```text\
CARDS\
LOANS\
INSURANCE\
KYC\
BUSINESS_BANKING\
TECHNICAL\
FRAUD_INTAKE\
LANGUAGE_ENGLISH\
LANGUAGE_FRENCH\
LANGUAGE_ARABIC\
```\
\
Routing should never expose cases to an agent who lacks required authorization.\
\
---\
\
# 47.19 — AGENT\
\
```text\
contact_center_agents\
```\
\
Fields conceptually:\
\
```text\
staff_id\
department_id\
team_id\
status\
availability\
max_concurrent_cases\
max_concurrent_chats\
skills\
language_capabilities\
supervisor_id\
```\
\
Agent status:\
\
```text\
ACTIVE\
INACTIVE\
SUSPENDED\
OFFLINE\
```\
\
Presence:\
\
```text\
AVAILABLE\
BUSY\
AWAY\
BREAK\
OFFLINE\
```\
\
---\
\
# 47.20 — QUEUES\
\
Examples:\
\
```text\
GENERAL_SUPPORT\
CARDS\
PAYMENTS\
TRANSFERS\
LOANS\
INSURANCE\
KYC\
FRAUD_INTAKE\
BUSINESS_BANKING\
COMPLAINTS\
TECHNICAL\
VIP_SERVICE\
```\
\
Queues have:\
\
```text\
priority\
SLA\
routing policy\
working hours\
overflow policy\
```\
\
---\
\
# 47.21 — SLA ENGINE\
\
An SLA can contain:\
\
```text\
first_response_target\
resolution_target\
working_calendar\
priority\
queue\
category\
```\
\
Example:\
\
```text\
HIGH\
First response: 15 minutes\
Resolution: 4 hours\
```\
\
The values should be configuration-driven, not hard-coded.\
\
---\
\
# 47.22 — SLA CLOCK\
\
The system should distinguish:\
\
```text\
CALENDAR TIME\
```\
\
from:\
\
```text\
WORKING TIME\
```\
\
A case waiting for the customer may optionally pause the resolution clock depending on policy.\
\
The pause itself must be recorded.\
\
---\
\
# 47.23 — SLA STATES\
\
```text\
NOT_STARTED\
RUNNING\
PAUSED\
AT_RISK\
BREACHED\
MET\
CANCELLED\
```\
\
---\
\
# 47.24 — SLA ESCALATION\
\
```text\
SLA 80%\
 ↓\
AT_RISK\
 ↓\
Supervisor notification\
```\
\
Then:\
\
```text\
SLA 100%\
 ↓\
BREACHED\
 ↓\
Escalation\
 ↓\
Manager / specialist queue\
```\
\
---\
\
# 47.25 — ESCALATION\
\
Escalations can be:\
\
```text\
SUPERVISOR\
SPECIALIST\
COMPLIANCE\
FRAUD\
OPERATIONS\
LEGAL\
EXECUTIVE\
PROVIDER\
```\
\
But support agents must not directly modify protected case state merely because an escalation exists.\
\
---\
\
# 47.26 — COMPLAINTS\
\
A complaint is a specialized case.\
\
```text\
COMPLAINT\
 ↓\
RECEIVED\
 ↓\
ACKNOWLEDGED\
 ↓\
INVESTIGATING\
 ↓\
RESPONSE_PREPARED\
 ↓\
CUSTOMER_RESPONSE\
 ↓\
RESOLVED\
 ↓\
CLOSED\
```\
\
A complaint should preserve:\
\
```text\
original issue\
customer statement\
evidence\
investigation\
communications\
resolution\
response date\
```\
\
---\
\
# 47.27 — COMPLAINT SEPARATION\
\
Do not treat:\
\
```text\
\"customer is unhappy\"\
```\
\
as equivalent to:\
\
```text\
\"financial transaction is fraudulent\"\
```\
\
The complaint system can link to a fraud, dispute, payment, or operational case while maintaining separate workflows.\
\
---\
\
# 47.28 — SERVICE REQUESTS\
\
Examples:\
\
```text\
CHANGE_ADDRESS\
REQUEST_STATEMENT\
REQUEST_DOCUMENT\
UPDATE_CONTACT\
REPLACE_CARD\
CLOSE_ACCOUNT\
ADD_BENEFICIARY\
REQUEST_CALLBACK\
CHANGE_PREFERENCES\
REQUEST_CERTIFICATE\
```\
\
Each service request defines:\
\
```text\
required_authentication\
required_documents\
approval_required\
allowed_channels\
SLA\
workflow\
```\
\
---\
\
# 47.29 — SENSITIVE SERVICE REQUESTS\
\
For:\
\
```text\
change phone\
change email\
change legal name\
change payment account\
add beneficiary\
close account\
change business authority\
```\
\
support staff should initiate the controlled workflow rather than manually editing protected fields.\
\
---\
\
# 47.30 — SECURE ACTION\
\
A support agent may initiate:\
\
```text\
\"Customer needs to change phone number.\"\
```\
\
The service layer creates:\
\
```text\
IDENTITY_CHANGE_REQUEST\
```\
\
The customer completes the required verification.\
\
This preserves separation of duties.\
\
---\
\
# 47.31 — CUSTOMER NOTES\
\
Separate:\
\
```text\
CUSTOMER_VISIBLE_NOTE\
```\
\
from:\
\
```text\
INTERNAL_NOTE\
```\
\
Internal notes may contain operational information that must never be exposed to customers.\
\
---\
\
# 47.32 — INTERNAL NOTES\
\
Examples:\
\
```text\
Provider contacted.\
Awaiting settlement confirmation.\
Escalated to operations.\
Compliance review pending.\
```\
\
Do not allow arbitrary staff to view all internal notes.\
\
Sensitive notes can have additional classifications:\
\
```text\
INTERNAL\
RESTRICTED\
HIGHLY_RESTRICTED\
```\
\
---\
\
# 47.33 — FRAUD INFORMATION\
\
Support staff may see:\
\
```text\
\"Additional verification required.\"\
```\
\
rather than:\
\
```text\
fraud_score = 97\
rule_482 = triggered\
device fingerprint = ...\
```\
\
unless their role explicitly permits it.\
\
---\
\
# 47.34 — AML/KYC INFORMATION\
\
Customer-facing support should not expose:\
\
```text\
sanctions matching logic\
screening thresholds\
internal risk scores\
transaction-monitoring rules\
SAR/STR information\
internal investigation notes\
```\
\
The system should provide controlled status abstractions.\
\
---\
\
# 47.35 — CUSTOMER 360 ACCESS POLICY\
\
Before displaying data:\
\
```text\
Agent\
 ↓\
Staff identity\
 ↓\
Role\
 ↓\
Permission\
 ↓\
Customer relationship\
 ↓\
Data classification\
 ↓\
Field-level policy\
 ↓\
Display\
```\
\
---\
\
# 47.36 — FIELD-LEVEL REDACTION\
\
Example:\
\
```text\
Account Number:\
1234567890\
```\
\
Support display:\
\
```text\
••••••7890\
```\
\
Card:\
\
```text\
•••• 4821\
```\
\
Sensitive identifiers should only be shown where operationally necessary.\
\
---\
\
# 47.37 — CUSTOMER SEARCH\
\
Search should support:\
\
```text\
customer reference\
name\
verified email\
verified phone\
account reference\
masked card reference\
case reference\
```\
\
Sensitive searches should be audited.\
\
Avoid unrestricted fuzzy search over confidential fields.\
\
---\
\
# 47.38 — CUSTOMER SEARCH AUDIT\
\
Record:\
\
```text\
agent_id\
search_type\
search_reason\
search_value_hash/reference\
timestamp\
result_count\
```\
\
This helps detect inappropriate browsing.\
\
---\
\
# 47.39 — CONTACT CENTER AGENT WORKSPACE\
\
```text\
┌──────────────────────────────────────────────┐\
│ CUSTOMER 360                                 │\
├──────────────────────────────────────────────┤\
│ Identity                                     │\
│ Accounts                                     │\
│ Cards                                        │\
│ Transfers                                    │\
│ Payments                                     │\
│ Loans                                        │\
│ Insurance                                    │\
│ Cases                                        │\
│ Documents                                    │\
├──────────────────────────────────────────────┤\
│ ACTIVE CASE                                  │\
│                                              │\
│ Timeline                                     │\
│ Customer Messages                            │\
│ Internal Notes                               │\
│ Tasks                                        │\
│ SLA                                          │\
│                                              │\
│ Actions                                      │\
└──────────────────────────────────────────────┘\
```\
\
---\
\
# 47.40 — AGENT ACTIONS\
\
Possible actions:\
\
```text\
Add note\
Send message\
Create case\
Assign case\
Escalate\
Request document\
Request callback\
Create service request\
View transaction\
View statement\
```\
\
Restricted actions:\
\
```text\
Freeze account\
Reverse payment\
Release hold\
Change beneficiary\
Change legal identity\
Approve transfer\
Change risk status\
Override compliance\
```\
\
These should route to their respective authorized workflows.\
\
---\
\
# 47.41 — CHAT INTEGRATION\
\
Existing chat architecture becomes a communication channel for cases.\
\
```text\
CHAT\
 ↓\
CONVERSATION\
 ↓\
CUSTOMER\
 ↓\
CASE\
 ↓\
QUEUE\
 ↓\
AGENT\
```\
\
A chat can create or attach to a case.\
\
---\
\
# 47.42 — CHAT SECURITY\
\
Never ask a customer for:\
\
```text\
password\
OTP\
MFA secret\
PIN\
CVV\
private key\
full card credentials\
```\
\
The chatbot and agent UI should actively detect and discourage such requests.\
\
---\
\
# 47.43 — CHATBOT HANDOFF\
\
```text\
CUSTOMER\
 ↓\
CHATBOT\
 ↓\
Intent recognized?\
 ├── YES → answer / workflow\
 └── NO\
      ↓\
Human handoff\
      ↓\
Queue\
      ↓\
Agent\
```\
\
The chatbot should transfer context rather than forcing the customer to repeat everything.\
\
---\
\
# 47.44 — CHATBOT SAFETY\
\
The chatbot may answer:\
\
```text\
\"What are your transfer limits?\"\
```\
\
It should not invent:\
\
```text\
\"Your account has $25,000 available\"\
```\
\
unless it retrieves authorized live account data through the proper banking service.\
\
---\
\
# 47.45 — CALLBACKS\
\
Callback lifecycle:\
\
```text\
REQUESTED\
 ↓\
SCHEDULED\
 ↓\
ASSIGNED\
 ↓\
ATTEMPTING\
 ↓\
CONNECTED\
 ↓\
COMPLETED\
```\
\
Alternatives:\
\
```text\
NO_ANSWER\
CANCELLED\
FAILED\
EXPIRED\
```\
\
---\
\
# 47.46 — CALLBACK SECURITY\
\
Callback requests should not rely solely on an arbitrary phone number supplied in the request.\
\
Use the customer's verified contact information and configured authentication process.\
\
---\
\
# 47.47 — CONTACT HISTORY\
\
Customer timeline:\
\
```text\
Account opened\
KYC completed\
Card issued\
Transfer created\
Support case opened\
Chat started\
Callback requested\
Document downloaded\
Complaint submitted\
Case resolved\
```\
\
Only events the current user is authorized to see should appear.\
\
---\
\
# 47.48 — KNOWLEDGE BASE\
\
```text\
src/features/customer-service/knowledge-base/\
```\
\
Articles:\
\
```text\
DRAFT\
 ↓\
REVIEW\
 ↓\
APPROVED\
 ↓\
PUBLISHED\
```\
\
Alternatives:\
\
```text\
ARCHIVED\
RETIRED\
```\
\
---\
\
# 47.49 — KNOWLEDGE ARTICLE VERSIONING\
\
Every published article should retain:\
\
```text\
article_id\
version\
content\
author\
reviewer\
approved_at\
effective_from\
retired_at\
```\
\
Agents should know which version they used.\
\
---\
\
# 47.50 — KNOWLEDGE ACCESS\
\
Articles can be:\
\
```text\
CUSTOMER_PUBLIC\
AGENT_ONLY\
SPECIALIST_ONLY\
INTERNAL\
```\
\
Internal procedures must never accidentally become customer-visible.\
\
---\
\
# 47.51 — AGENT MACROS\
\
Macros can accelerate common workflows:\
\
```text\
\"Request additional identification\"\
\"Transfer is processing\"\
\"Card replacement instructions\"\
\"Statement request\"\
\"Callback confirmation\"\
```\
\
But macros should generate controlled text rather than bypass authorization.\
\
---\
\
# 47.52 — CUSTOMER COMMUNICATION TEMPLATES\
\
Templates integrate with 
