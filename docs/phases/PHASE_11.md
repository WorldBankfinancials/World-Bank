# PHASE 11 — CUSTOMER SUPPORT, LIVE CHAT, DISPUTES, COMPLAINTS

PHASE 11 — CUSTOMER SUPPORT, LIVE CHAT, DISPUTES, COMPLAINTS \u0026 BANKING SERVICE CENTER\
\
We should expand this phase beyond ordinary support tickets to include **real-time live chat, secure messaging, chatbot/virtual assistant, callbacks, complaints, disputes, chargebacks, case management, secure document exchange, escalation, service requests, and emergency banking support.**\
\
---\
\
## 11.1 Customer support master architecture\
\
```text id=\"z9s7e5\"\
src/features/support/\
├── components/\
│   ├── support-dashboard.tsx\
│   ├── support-category-selector.tsx\
│   ├── support-search.tsx\
│   ├── faq-list.tsx\
│   ├── support-ticket-list.tsx\
│   ├── support-ticket-card.tsx\
│   ├── support-ticket-form.tsx\
│   ├── support-ticket-details.tsx\
│   ├── support-message-list.tsx\
│   ├── support-message-input.tsx\
│   ├── live-chat/\
│   │   ├── chat-window.tsx\
│   │   ├── chat-header.tsx\
│   │   ├── chat-message-list.tsx\
│   │   ├── chat-message.tsx\
│   │   ├── chat-input.tsx\
│   │   ├── chat-attachment.tsx\
│   │   ├── chat-typing-indicator.tsx\
│   │   ├── chat-agent-status.tsx\
│   │   ├── chat-rating.tsx\
│   │   └── chat-transfer-dialog.tsx\
│   ├── chatbot/\
│   │   ├── assistant-widget.tsx\
│   │   ├── assistant-message.tsx\
│   │   ├── assistant-input.tsx\
│   │   └── assistant-escalation.tsx\
│   ├── callback/\
│   │   ├── callback-request-form.tsx\
│   │   └── callback-status.tsx\
│   ├── dispute/\
│   │   ├── dispute-form.tsx\
│   │   ├── dispute-details.tsx\
│   │   └── dispute-status.tsx\
│   └── complaint/\
│       ├── complaint-form.tsx\
│       ├── complaint-details.tsx\
│       └── complaint-status.tsx\
│\
├── actions/\
│   ├── create-ticket.ts\
│   ├── send-message.ts\
│   ├── request-callback.ts\
│   ├── create-dispute.ts\
│   ├── create-complaint.ts\
│   ├── attach-document.ts\
│   ├── close-ticket.ts\
│   └── rate-support.ts\
│\
├── queries/\
│   ├── get-tickets.ts\
│   ├── get-ticket.ts\
│   ├── get-messages.ts\
│   ├── get-chat-conversations.ts\
│   ├── get-disputes.ts\
│   ├── get-complaints.ts\
│   └── get-callbacks.ts\
│\
├── services/\
│   ├── support-service.ts\
│   ├── ticket-service.ts\
│   ├── live-chat-service.ts\
│   ├── chatbot-service.ts\
│   ├── callback-service.ts\
│   ├── dispute-service.ts\
│   ├── complaint-service.ts\
│   ├── escalation-service.ts\
│   └── support-routing-service.ts\
│\
├── repositories/\
├── schemas/\
├── types/\
└── constants/\
```\
\
---\
\
# 11.2 Live chat\
\
Yes — **live chat should be a first-class feature**, not just another support ticket.\
\
Customer:\
\
```text id=\"1t6u0d\"\
Dashboard\
   ↓\
Help \u0026 Support\
   ↓\
Live Chat\
   ↓\
Connect to available agent\
```\
\
The chat can support:\
\
```text id=\"d6qg1g\"\
Customer ↔ Support Agent\
```\
\
with:\
\
- real-time messages\
- typing indicators\
- online/offline status\
- attachments\
- message delivery status\
- conversation history\
- agent transfer\
- department routing\
- language matching\
- escalation\
- conversation rating\
- secure authentication context\
\
---\
\
# 11.3 Live chat database\
\
Create:\
\
```text id=\"f3c2zy\"\
chat_conversations\
chat_participants\
chat_messages\
chat_message_attachments\
chat_events\
chat_assignments\
chat_departments\
chat_agents\
chat_presence\
chat_ratings\
chat_escalations\
```\
\
Conversation:\
\
```text id=\"2h8f0g\"\
chat_conversations\
\
id\
customer_id\
status\
department_id\
language_code\
priority\
started_at\
assigned_at\
ended_at\
last_message_at\
created_at\
updated_at\
```\
\
Statuses:\
\
```text id=\"39unq4\"\
WAITING\
ACTIVE\
PAUSED\
TRANSFERRED\
ESCALATED\
RESOLVED\
CLOSED\
```\
\
---\
\
# 11.4 Chat messages\
\
```text id=\"h9m8l4\"\
chat_messages\
\
id\
conversation_id\
sender_type\
sender_id\
message_type\
body\
language_code\
attachment_count\
created_at\
edited_at\
deleted_at\
```\
\
Sender:\
\
```text id=\"d3d9gt\"\
CUSTOMER\
AGENT\
BOT\
SYSTEM\
```\
\
Message types:\
\
```text id=\"jy4w8k\"\
TEXT\
IMAGE\
DOCUMENT\
SYSTEM\
RICH_CONTENT\
SECURE_ACTION\
```\
\
---\
\
# 11.5 Secure banking chat\
\
This is important.\
\
A banking chat should **not** become a backdoor for changing accounts or moving money.\
\
For example, an agent should not be able to tell a customer:\
\
\u003e \"Send me your password, PIN, OTP or full card number.\"\
\
The system should explicitly prohibit collection of highly sensitive authentication secrets through chat.\
\
Chat security rules:\
\
```text id=\"b1t7wh\"\
Never request:\
├── Password\
├── MFA secret\
├── OTP\
├── PIN\
├── CVV\
└── Full card credentials\
```\
\
Instead:\
\
```text id=\"p4aw8f\"\
Customer\
↓\
Secure Action\
↓\
Authenticated Banking UI\
↓\
Confirmation\
```\
\
For example:\
\
```text\
Agent: \"I can help you freeze your card.\"\
\
[Freeze Card Securely]\
```\
\
The customer performs the actual action through the authenticated banking interface.\
\
---\
\
# 11.6 Real-time technology\
\
For the Supabase architecture, live chat can use real-time infrastructure for:\
\
```text id=\"f8vl8j\"\
new messages\
message status\
typing indicators\
presence\
conversation assignment\
agent availability\
```\
\
Conceptually:\
\
```text id=\"b5y1m3\"\
Customer Browser\
       │\
       ▼\
Realtime Connection\
       │\
       ▼\
Chat Service\
       │\
       ├── Database\
       ├── Agent Dashboard\
       └── Notification Service\
```\
\
The authoritative conversation history remains stored in the database.\
\
Realtime delivery is **not** the financial source of truth.\
\
---\
\
# 11.7 Agent live-chat dashboard\
\
Add:\
\
```text id=\"b4n2z0\"\
src/app/admin/support/live-chat/\
├── page.tsx\
├── queue/\
├── active/\
├── waiting/\
├── assigned/\
├── escalated/\
├── resolved/\
├── history/\
└── [conversationId]/\
    ├── page.tsx\
    ├── customer/\
    ├── messages/\
    ├── transactions/\
    ├── accounts/\
    ├── disputes/\
    └── audit/\
```\
\
Agent sees authorized customer context such as:\
\
```text\
Customer\
├── Verification status\
├── Accounts\
├── Recent transactions\
├── Open cases\
├── Cards\
├── Loans\
└── Previous support conversations\
```\
\
But access must be permission-controlled and audited.\
\
---\
\
# 11.8 Agent permissions\
\
Create granular permissions:\
\
```text id=\"h0w6cp\"\
support.chat.read\
support.chat.respond\
support.chat.assign\
support.chat.transfer\
support.chat.close\
\
support.ticket.read\
support.ticket.create\
support.ticket.update\
support.ticket.close\
\
support.customer_context.read\
\
support.dispute.read\
support.dispute.create\
support.dispute.update\
\
support.complaint.read\
support.complaint.update\
```\
\
A support agent shouldn't automatically receive:\
\
```text\
ledger.write\
loan.approve\
transfer.approve\
account.close\
```\
\
---\
\
# 11.9 Chat routing\
\
When a customer starts chat:\
\
```text id=\"4k3p8q\"\
Customer\
↓\
Language\
↓\
Issue category\
↓\
Customer type\
↓\
Priority\
↓\
Available agents\
↓\
Department\
↓\
Assignment\
```\
\
Departments:\
\
```text id=\"n8g8q1\"\
GENERAL_SUPPORT\
CARDS\
PAYMENTS\
TRANSFERS\
LOANS\
INVESTMENTS\
TECHNICAL_SUPPORT\
FRAUD\
SECURITY\
KYC\
COMPLIANCE\
BUSINESS_BANKING\
```\
\
This also connects directly with the customer's language preference.\
\
Example:\
\
```text\
Customer language: French\
\
↓\
\
French-speaking support agent\
```\
\
when available.\
\
---\
\
# 11.10 Chat escalation\
\
```text id=\"l9z4g5\"\
Customer\
↓\
Support Agent\
↓\
Specialist\
↓\
Supervisor\
↓\
Compliance / Fraud / Operations\
```\
\
The customer shouldn't have to restart the entire conversation every time it is escalated.\
\
---\
\
# 11.11 Chatbot / virtual assistant\
\
We should also include an automated assistant.\
\
```text id=\"s8e3wj\"\
src/features/support/chatbot/\
├── components/\
├── services/\
├── actions/\
├── tools/\
├── knowledge/\
├── safety/\
└── types/\
```\
\
The assistant can answer things like:\
\
```text\
\"How do I reset my password?\"\
\
\"Where can I find my statement?\"\
\
\"What are your savings products?\"\
\
\"How do I freeze my card?\"\
\
\"How do I report a transaction?\"\
```\
\
But sensitive financial actions should route to authenticated workflows.\
\
Example:\
\
```text id=\"uwt5fk\"\
Customer:\
\"Freeze my card.\"\
\
Bot:\
\"I can help you do that.\"\
\
        ↓\
\
[Securely Freeze Card]\
\
        ↓\
\
Authenticated card workflow\
```\
\
Not:\
\
```text\
Bot directly changes card status\
```\
\
unless the action is implemented through an authorized backend operation with proper authentication, authorization, audit and confirmation.\
\
---\
\
# 11.12 AI assistant safety boundary\
\
The chatbot should not:\
\
```text id=\"bbj9i2\"\
Invent account balances\
Invent transaction statuses\
Invent fees\
Invent interest rates\
Invent approval decisions\
Invent KYC results\
Invent loan decisions\
```\
\
For account-specific information:\
\
```text id=\"5g7rhp\"\
Customer\
↓\
Authenticated session\
↓\
Authorized data query\
↓\
Actual bank data\
↓\
Assistant response\
```\
\
This keeps the assistant from becoming a source of false financial information.\
\
---\
\
# 11.13 Callback service\
\
Some customers prefer a phone call.\
\
Add:\
\
```text id=\"y8g93s\"\
src/features/callbacks/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text id=\"m6g6by\"\
callback_requests\
callback_attempts\
callback_assignments\
callback_events\
```\
\
Customer:\
\
```text\
Request callback\
↓\
Select reason\
↓\
Preferred time\
↓\
Confirm\
```\
\
---\
\
# 11.14 Disputes\
\
Disputes are separate from ordinary support.\
\
```text id=\"m83f6n\"\
Customer\
↓\
Transaction\
↓\
Dispute\
↓\
Investigation\
↓\
Evidence\
↓\
Decision\
↓\
Adjustment / Reversal if appropriate\
```\
\
Feature:\
\
```text id=\"1awf29\"\
src/features/disputes/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── workflows/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text id=\"8h7jtp\"\
disputes\
dispute_events\
dispute_evidence\
dispute_messages\
dispute_assignments\
dispute_decisions\
dispute_resolutions\
```\
\
---\
\
# 11.15 Dispute categories\
\
```text id=\"p3m5tu\"\
CARD_TRANSACTION\
TRANSFER\
PAYMENT\
ATM\
CASH_WITHDRAWAL\
DIRECT_DEBIT\
MERCHANT\
OTHER\
```\
\
Possible reasons:\
\
```text id=\"g8yqjp\"\
UNAUTHORIZED\
DUPLICATE\
INCORRECT_AMOUNT\
GOODS_NOT_RECEIVED\
SERVICE_NOT_RECEIVED\
REFUND_NOT_RECEIVED\
CASH_NOT_RECEIVED\
OTHER\
```\
\
The actual dispute reason taxonomy should match the relevant payment/card network and regulatory requirements.\
\
---\
\
# 11.16 Chargebacks\
\
Card disputes can have a dedicated chargeback workflow:\
\
```text id=\"r8i5bq\"\
src/features/chargebacks/\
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
```text id=\"w4qj6x\"\
chargebacks\
chargeback_events\
chargeback_evidence\
chargeback_representments\
chargeback_deadlines\
chargeback_resolutions\
```\
\
Workflow:\
\
```text id=\"q0m8v7\"\
Dispute\
↓\
Eligibility\
↓\
Chargeback\
↓\
Network Submission\
↓\
Merchant Response\
↓\
Representment\
↓\
Review\
↓\
Final Decision\
↓\
Settlement\
```\
\
---\
\
# 11.17 Complaints\
\
A complaint should not be treated merely as a support ticket.\
\
```text id=\"8m0jns\"\
src/features/complaints/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Database:\
\
```text id=\"v70h0k\"\
complaints\
complaint_events\
complaint_assignments\
complaint_escalations\
complaint_resolutions\
complaint_deadlines\
```\
\
This allows formal complaints to be tracked separately from routine questions.\
\
---\
\
# 11.18 Complaint lifecycle\
\
```text id=\"4v3u4w\"\
RECEIVED\
↓\
ACKNOWLEDGED\
↓\
ASSIGNED\
↓\
INVESTIGATING\
↓\
WAITING_FOR_CUSTOMER\
↓\
ESCALATED\
↓\
RESOLVED\
↓\
CLOSED\
```\
\
---\
\
# 11.19 Secure document exchange\
\
Live chat and support cases should allow secure document submission.\
\
```text id=\"k4xj4f\"\
Customer\
↓\
Upload Document\
↓\
Malware / File Validation\
↓\
Content Type Validation\
↓\
Encryption / Secure Storage\
↓\
Attach to Case\
↓\
Audit\
```\
\
Examples:\
\
```text\
Identity document\
Transaction receipt\
Proof of payment\
Dispute evidence\
Loan document\
Address document\
```\
\
Do not expose private documents through publicly guessable URLs.\
\
---\
\
# 11.20 Support case management\
\
Create a generalized case layer:\
\
```text id=\"m0d1gt\"\
src/features/case-management/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── workflows/\
└── types/\
```\
\
Cases can represent:\
\
```text\
SUPPORT_CASE\
FRAUD_CASE\
AML_CASE\
KYC_CASE\
DISPUTE_CASE\
COMPLAINT_CASE\
COLLECTION_CASE\
OPERATIONAL_CASE\
```\
\
Common fields:\
\
```text id=\"qgkwv4\"\
id\
customer_id\
case_type\
priority\
status\
assigned_team\
assigned_user\
opened_at\
due_at\
resolved_at\
closed_at\
created_at\
updated_at\
```\
\
This avoids creating six completely separate case-management engines.\
\
---\
\
# 11.21 Case timeline\
\
Every case should have a timeline:\
\
```text id=\"h8yd9s\"\
Case opened\
↓\
Assigned\
↓\
Customer contacted\
↓\
Document uploaded\
↓\
Agent note\
↓\
Escalated\
↓\
Decision\
↓\
Customer notified\
↓\
Resolved\
```\
\
This becomes extremely useful for audits and complaints.\
\
---\
\
# 11.22 Internal notes\
\
Agents need internal notes that customers cannot see.\
\
```text id=\"u0xj9k\"\
case_internal_notes\
```\
\
Separate:\
\
```text\
CUSTOMER_MESSAGE\
```\
\
from:\
\
```text\
INTERNAL_NOTE\
```\
\
Never accidentally expose internal notes through customer APIs.\
\
---\
\
# 11.23 Support knowledge base\
\
Create:\
\
```text id=\"j8y9oa\"\
src/features/knowledge-base/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── categories/\
└── types/\
```\
\
Database:\
\
```text id=\"j4u3d0\"\
knowledge_categories\
knowledge_articles\
knowledge_article_versions\
knowledge_article_translations\
knowledge_article_tags\
```\
\
Because we now have customer language:\
\
```text\
Article\
├── English\
├── French\
├── Arabic\
└── Chinese\
```\
\
---\
\
# 11.24 FAQ\
\
Customer:\
\
```text\
Help\
│\
├── Search\
├── Frequently Asked Questions\
├── Banking Guides\
├── Security\
├── Cards\
├── Transfers\
├── Loans\
├── Savings\
├── Investments\
└── Contact Support\
```\
\
This can feed both:\
\
```text\
Customer Help Center\
```\
\
and:\
\
```text\
Chatbot Knowledge Base\
```\
\
---\
\
# 11.25 Emergency banking support\
\
A bank needs prominent emergency options.\
\
Add:\
\
```text id=\"3x4wqs\"\
dashboard/support/emergency/\
```\
\
Potential actions:\
\
```text\
Freeze card\
Report stolen card\
Report unauthorized transaction\
Lock account\
Report suspected fraud\
Contact emergency support\
```\
\
But each action should route through the actual secure banking operation.\
\
---\
\
# 11.26 Account security center\
\
We should also expose:\
\
```text id=\"w0i2br\"\
Security Center\
├── Active Sessions\
├── Trusted Devices\
├── Login History\
├── Security Alerts\
├── MFA\
├── Password\
├── Biometrics\
├── Transaction Verification\
└── Emergency Lock\
```\
\
---\
\
# 11.27 Service requests\
\
This is another banking feature that should not be forgotten.\
\
Create:\
\
```text id=\"9klqkq\"\
src/features/service-requests/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
└── types/\
```\
\
Examples:\
\
```text\
Change address\
Change phone number\
Change email\
Request bank statement\
Request bank reference\
Request account confirmation\
Request account closure\
Request card replacement\
Request cheque book\
Request account certificate\
Request tax document\
Request beneficiary change\
Request account upgrade\
```\
\
Some requests require approval or additional verification.\
\
---\
\
# 11.28 Customer service request lifecycle\
\
```text id=\"7ek8vv\"\
REQUESTED\
↓\
VALIDATING\
↓\
ADDITIONAL_INFORMATION_REQUIRED\
↓\
UNDER_REVIEW\
↓\
APPROVED\
↓\
PROCESSING\
↓\
COMPLETED\
```\
\
Failure:\
\
```text\
REJECTED\
```\
\
---\
\
# 11.29 Branch/appointment service\
\
For a traditional bank, add:\
\
```text id=\"w0n8m2\"\
src/features/appointments/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
└── types/\
```\
\
Database:\
\
```text id=\"a8q8my\"\
branches\
branch_services\
branch_staff\
appointment_slots\
appointments\
appointment_events\
```\
\
Customer:\
\
```text\
Find Branch\
↓\
Choose Service\
↓\
Choose Date\
↓\
Choose Time\
↓\
Book Appointment\
```\
\
---\
\
# 11.30 ATM/branch locator\
\
We should also include:\
\
```text id=\"k7h7dv\"\
dashboard/support/locations/\
```\
\
and public:\
\
```text\
/branches\
/atms\
```\
\
Database:\
\
```text\
branches\
atm_locations\
branch_hours\
holiday_hours\
branch_services\
```\
\
---\
\
# 11.31 Banking service architecture now\
\
The customer-support ecosystem becomes:\
\
```text id=\"1r7j3n\"\
                         CUSTOMER\
                            │\
          ┌─────────────────┼─────────────────┐\
          │                 │                 │\
       SELF-SERVICE      LIVE CHAT         PHONE\
          │                 │                 │\
       FAQ/Help          AGENT             CALLBACK\
          │                 │                 │\
          └─────────────────┼─────────────────┘\
                            │\
                       CASE MANAGEMENT\
                            │\
       ┌──────────┬─────────┼──────────┬──────────┐\
       │          │         │          │          │\
    Support     Dispute   Complaint   Fraud     KYC\
       │          │         │          │          │\
       └──────────┴─────────┼──────────┴──────────┘\
                            │\
                       OPERATIONS\
                            │\
                 ┌──────────┼──────────┐\
                 │          │          │\
             Resolution   Approval   Settlement\
                 │          │          │\
                 └──────────┼──────────┘\
                            │\
                         AUDIT\
```\
\
---\
\
# 11.32 Other banking features we should include\
\
You were right to ask. There are several more areas we should not leave out.\
\
### Core banking\
\
```text\
✓ Customer profiles\
✓ Accounts\
✓ Joint accounts\
✓ Business accounts\
✓ Account opening\
✓ Account closure\
✓ Account freezes\
✓ Account holds\
✓ Account limits\
✓ Interest\
✓ Fees\
✓ Statements\
✓ Beneficiaries\
```\
\
### Money movement\
\
```text\
✓ Internal transfers\
✓ Domestic transfers\
✓ International transfers\
✓ Scheduled transfers\
✓ Recurring transfers\
✓ Wallet transfers\
✓ Bank deposits\
✓ Withdrawals\
✓ Cash operations\
✓ FX\
```\
\
### Payments\
\
```text\
✓ Card payments\
✓ Merchant payments\
✓ Bill payments\
✓ Airtime\
✓ Subscriptions\
✓ Refunds\
✓ Payment requests\
✓ QR payments\
✓ Payment links\
✓ Recurring payments\
```\
\
### Cards\
\
```text\
✓ Debit cards\
✓ Credit cards\
✓ Prepaid cards\
✓ Virtual cards\
✓ Physical cards\
✓ Card activation\
✓ Freeze/unfreeze\
✓ PIN management\
✓ Limits\
✓ Replacement\
✓ Card tokenization\
✓ Digital wallet integration\
```\
\
### Lending\
\
```text\
✓ Loan applications\
✓ Credit assessment\
✓ Offers\
✓ Disbursement\
✓ Repayment\
✓ Interest\
✓ Fees\
✓ Penalties\
✓ Restructuring\
✓ Collections\
✓ Write-offs\
✓ Recovery\
```\
\
### Savings\
\
```text\
✓ Savings accounts\
✓ Savings goals\
✓ Fixed deposits\
✓ Interest\
✓ Maturity\
✓ Early withdrawal\
```\
\
### Investments\
\
```text\
✓ Investment accounts\
✓ Portfolios\
✓ Products\
✓ Instruments\
✓ Orders\
✓ Holdings\
✓ Valuation\
✓ Dividends\
✓ Corporate actions\
✓ Settlement\
```\
\
### Security/compliance\
\
```text\
✓ MFA\
✓ Device management\
✓ Login history\
✓ KYC\
✓ AML\
✓ Sanctions\
✓ Fraud detection\
✓ Risk scoring\
✓ Transaction monitoring\
✓ Audit\
✓ Regulatory reporting\
```\
\
### Customer service\
\
```text\
✓ Live chat\
✓ Chatbot\
✓ Email support\
✓ Secure messaging\
✓ Phone callbacks\
✓ Tickets\
✓ Complaints\
✓ Disputes\
✓ Chargebacks\
✓ Case management\
✓ Knowledge base\
✓ Service requests\
✓ Branch appointments\
```\
\
---\
\
# 11.33 A few additional features we should add in later phases\
\
There are also some **modern banking features** worth incorporating into the master plan:\
\
```text\
Open Banking / Account Aggregation\
Direct Debit\
Standing Orders\
Payment Links\
QR Payments\
Merchant Services\
Business Banking\
Payroll\
Bulk Payments\
Multi-user Business Accounts\
Approval Workflows\
Cash Management\
Foreign Remittances\
Digital Wallet Integration\
ATM Management\
Branch Management\
Cheque Management where applicable\
Tax Services\
Rewards\
Loyalty\
Referral Program\
Financial Insights\
Budgeting\
Spending Analytics\
Personal Finance Management\
Accessibility\
Fraud Self-Service\
Security Center\
```\
\
For business banking specifically:\
\
```text\
Company\
├── Organization\
├── Employees\
├── Roles\
├── Approval Rules\
├── Accounts\
├── Cards\
├── Beneficiaries\
├── Payroll\
├── Bulk Transfers\
├── Invoices\
├── Payments\
└── Reports\
```\
\
That should eventually become its own `business-banking` feature rather than being mixed into the personal banking implementation.\
\
---\
\
# 11.34 Updated master `src/features`\
\
After this phase:\
\
```text\
src/features/\
├── auth/\
├── onboarding/\
├── customers/\
├── staff/\
├── accounts/\
├── wallets/\
├── transactions/\
├── ledger/\
├── transfers/\
├── payments/\
├── beneficiaries/\
├── cards/\
├── deposits/\
├── withdrawals/\
├── cash/\
├── savings/\
├── fixed-deposits/\
├── loans/\
├── collections/\
├── investments/\
├── currency/\
├── KYC/\
├── AML/\
├── fraud/\
├── risk/\
├── disputes/\
├── chargebacks/\
├── complaints/\
├── case-management/\
├── support/\
├── live-chat/\
├── chatbot/\
├── callbacks/\
├── knowledge-base/\
├── service-requests/\
├── appointments/\
├── branches/\
├── ATMs/\
├── notifications/\
├── statements/\
├── documents/\
├── tax/\
├── reporting/\
├── reconciliation/\
├── settlement/\
├── audit/\
├── security/\
├── localization/\
├── rewards/\
├── referrals/\
├── financial-insights/\
└── administration/\
```\
\
And for the next major stages, we should add **Business Banking/Open Banking, Direct Debits \u0026 Standing Orders, QR/merchant payments, payroll/bulk payments, rewards/financial insights, and the full operations/control-center layer** before doing the final production infrastructure pass.\
\
This gives us a much more complete picture of what a serious modern bank application needs, rather than stopping at accounts, transfers, loans, and investments.",{},{"_428":15508,"_435":15697,"_54":15698,"_56":15698,"_439":15699,"_441":442,"_444":445,"_446":15700,"_448":449},"f2259a8c-93e0-4215-9604-ea8efddb8ca5",[15497],{"_923":937,"_446":15703},1790042499.279177,{"_918":919,"_920":15702},{"_933":34,"_477":15701,"_461":109,"_467":15521,"_469":470,"_471":15522,"_473":15522,"_474":109,"_66":67,"_476":15695,"_479":10,"_475":14},"1eee55b6-6005-4396-81ab-a30c8c3fcca5",[936],{},{"_428":15695,"_435":15707,"_54":15708,"_56":15709,"_439":15710,"_441":442,"_444":445,"_446":15711,"_448":449},"e916a9c4-e519-463f-b6ea-12ade74bdfb9",[15508],{"_923":952,"_446":15714},1790046125.4802508,1790042543.395446,{"_918":919,"_920":15712},{"_947":14,"_948":14,"_467":15521,"_949":-5,"_471":15522,"_473":15522,"_477":15701,"_479":10,"_475":14},[15713],"Very good go on\
\
Are you missing live chat ? And some more for a bank",{},{"_428":15705,"_435":15718,"_54":15719,"_56":15720,"_439":15721,"_441":442,"_443":34,"_444":445,"_446":15722,"_448":449,"_450":451},"3980fd12-c155-4e41-a158-4b88ae9e1636",[15695],{"_923":924,"_446":15912},1790041770.448289,1790041805.195995,{"_918":919,"_920":15910},{"_452":15723,"_454":34,"_455":15724,"_457":15725,"_459":15726,"_461":109,"_462":15727,"_464":15728,"_466":34,"_467":15729,"_469":470,"_471":15730,"_473":15730,"_474":109,"_66":67,"_475":34,"_476":15731,"_477":15732,"_479":10},{"_50":914,"_915":15909},[],[],[],{"_480":15733,"_482":15734,"_484":15735,"_486":15736,"_488":15737,"_490":15738,"_492":15739,"_494":15740,"_496":15741,"_498":15742,"_500":15743,"_502":15744,"_504":15745,"_506":15746,"_508":15747,"_510":15748,"_512":15749,"_514":15750,"_516":15751,"_518":15752,"_520":15753,"_522":15754,"_524":15755,"_526":15756,"_528":15757,"_530":15758,"_532":15759,"_534":15760,"_536":15761,"_538":15762,"_540":15763,"_542":15764,"_544":15765,"_546":15766,"_548":15767,"_550":15768,"_552":15769,"_554":15770,"_556":15771,"_558":15772,"_560":15773,"_562":15774,"_564":15775,"_566":15776,"_568":15777,"_570":15778,"_572":15779,"_574":15780,"_576":15781,"_578":15782,"_580":15783,"_582":15784,"_584":15785,"_586":15786,"_588":15787,"_590":15788,"_592":15789,"_594":15790,"_596":15791,"_598":15792,"_600":15793,"_602":15794,"_604":15795,"_606":15796,"_608":15797,"_610":15798,"_612":15799,"_614":15800,"_616":15801,"_618":15802,"_620":15803,"_622":15804,"_624":15805,"_626":15806,"_628":15807,"_630":15808,"_632":15809,"_634":15810,"_636":15811,"_638":15812,"_640":15813,"_642":15814,"_644":15815,"_646":15816,"_648":15817,"_650":15818,"_652":15819,"_654":15820},[],"c83ac7d7-e85d-4b3f-922f-10aa3919e549","7d106eb0-0732-43ee-969e-3962a52978b2","1c1882fc-8981-4d4f-887d-12dc257406e5","0017684e-6360-48e5-8dd1-761a94b531dd",{"_428":15908,"_745":14,"_746":14,"_747":-5},{"_428":15907,"_745":14,"_746":14,"_747":-5},{"_428":15906,"_745":14,"_746":14,"_747":-5},{"_428":15905,"_745":14,"_746":14,"_747":-5},{"_428":15904,"_745":14,"_746":14,"_747":-5},{"_428":15903,"_745":14,"_746":14,"_747":-5},{"_428":15902,"_745":14,"_746":14,"_747":-5},{"_428":15901,"_745":14,"_746":14,"_747":-5},{"_428":15900,"_745":14,"_746":14,"_747":-5},{"_428":15899,"_745":14,"_746":14,"_747":-5},{"_428":15898,"_745":14,"_746":14,"_747":-5},{"_428":15897,"_745":14,"_746":14,"_747":-5},{"_428":15896,"_745":14,"_746":14,"_747":-5},{"_428":15895,"_745":14,"_746":14,"_747":-5},{"_428":15894,"_745":14,"_746":14,"_747":-5},{"_428":15893,"_745":14,"_746":14,"_747":-5},{"_428":15892,"_745":14,"_746":14,"_747":-5},{"_428":15891,"_745":14,"_746":14,"_747":-5},{"_428":15890,"_745":14,"_746":14,"_747":-5},{"_428":15889,"_745":14,"_746":14,"_747":-5},{"_428":15888,"_745":14,"_746":14,"_747":-5},{"_428":15887,"_745":14,"_746":14,"_747":-5},{"_428":15886,"_745":14,"_746":14,"_747":-5},{"_428":15885,"_745":14,"_746":14,"_747":-5},{"_428":15884,"_745":14,"_746":14,"_747":-5},{"_428":15883,"_745":14,"_746":14,"_747":-5},{"_428":15882,"_745":14,"_746":14,"_747":-5},{"_428":15881,"_745":14,"_746":14,"_747":-5},{"_428":15880,"_745":14,"_746":14,"_747":-5},{"_428":15879,"_745":14,"_746":14,"_747":-5},{"_428":15878,"_745":14,"_746":14,"_747":-5},{"_428":15877,"_745":14,"_746":14,"_747":-5},{"_428":15876,"_745":14,"_746":14,"_747":-5},{"_428":15875,"_745":14,"_746":14,"_747":-5},{"_428":15874,"_745":14,"_746":14,"_747":-5},{"_428":15873,"_745":14,"_746":14,"_747":-5},{"_428":15872,"_745":14,"_746":14,"_747":-5},{"_428":15871,"_745":14,"_746":14,"_747":-5},{"_428":15870,"_745":14,"_746":14,"_747":-5},{"_428":15869,"_745":14,"_746":14,"_747":-5},{"_428":15868,"_745":14,"_746":14,"_747":-5},{"_428":15867,"_745":14,"_746":14,"_747":-5},{"_428":15866,"_745":14,"_746":14,"_747":-5},{"_428":15865,"_745":14,"_746":14,"_747":-5},{"_428":15864,"_745":14,"_746":14,"_747":-5},{"_428":15863,"_745":14,"_746":14,"_747":-5},{"_428":15862,"_745":14,"_746":14,"_747":-5},{"_428":15861,"_745":14,"_746":14,"_747":-5},{"_428":15860,"_745":14,"_746":14,"_747":-5},{"_428":15859,"_745":14,"_746":14,"_747":-5},{"_428":15858,"_745":14,"_746":14,"_747":-5},{"_428":15857,"_745":14,"_746":14,"_747":-5},{"_428":15856,"_745":14,"_746":14,"_747":-5},{"_428":15855,"_745":14,"_746":14,"_747":-5},{"_428":15854,"_745":14,"_746":14,"_747":-5},{"_428":15853,"_745":14,"_746":14,"_747":-5},{"_428":15852,"_745":14,"_746":14,"_747":-5},{"_428":15851,"_745":14,"_746":14,"_747":-5},{"_428":15850,"_745":14,"_746":14,"_747":-5},{"_428":15849,"_745":14,"_746":14,"_747":-5},{"_428":15848,"_745":14,"_746":14,"_747":-5},{"_428":15847,"_745":14,"_746":14,"_747":-5},{"_428":15846,"_745":14,"_746":14,"_747":-5},{"_428":15845,"_745":14,"_746":14,"_747":-5},{"_428":15844,"_745":14,"_746":14,"_747":-5},{"_428":15843,"_745":14,"_746":14,"_747":-5},{"_428":15842,"_745":14,"_746":14,"_747":-5},{"_428":15841,"_745":14,"_746":14,"_747":-5},{"_428":15840,"_745":14,"_746":14,"_747":-5},{"_428":15839,"_745":14,"_746":14,"_747":-5},{"_428":15838,"_745":14,"_746":14,"_747":-5},{"_428":15837,"_745":14,"_746":14,"_747":-5},{"_428":15836,"_745":14,"_746":14,"_747":-5},{"_428":15835,"_745":14,"_746":14,"_747":-5},{"_428":15834,"_745":14,"_746":14,"_747":-5},{"_428":15833,"_745":14,"_746":14,"_747":-5},{"_428":15832,"_745":14,"_746":14,"_747":-5},{"_428":15831,"_745":14,"_746":14,"_747":-5},{"_428":15830,"_745":14,"_746":14,"_747":-5},{"_428":15829,"_745":14,"_746":14,"_747":-5},{"_428":15828,"_745":14,"_746":14,"_747":-5},{"_428":15827,"_745":14,"_746":14,"_747":-5},{"_428":15826,"_745":14,"_746":14,"_747":-5},{"_428":15825,"_745":14,"_746":14,"_747":-5},{"_428":15824,"_745":14,"_746":14,"_747":-5},{"_428":15823,"_745":14,"_746":14,"_747":-5},{"_428":15822,"_745":14,"_746":14,"_747":-5},{"_428":15821,"_745":14,"_746":14,"_747":-5},"wp021q","5exc6c","pecpfk","xe3d3p","q1ekub","wm2nrr","fvwyit","gclpic","uwqv7g","bjmknj","uxzy9i","8w4ddz","1rsgbd","yxnhza","p1xqfq","rqhln7","ymuvr4","ga7y4j","74lilw","uwcs3m","sxv7sl","0i55zp","y9apkp","25u9wa","eyzh8v","84ay9w","w5lzfv","91y6ab","tdeu65","91x6cy","m7iec1","q54yih","mf2neo","sd0gzm","jhkwar","t9c11u","g438nm","u4bd6d","5fwpnk","0j31yg","dhqbll","vuhagk","fyaddy","7616u9","188tt3","tlfant","h92uvx","3df3hv","83nzxx","06bb68","qvncf0","ul95gx","fuylnw","y1jb75","eou9ne","iqr0xq","wjux6i","yb00zc","dcomia","wb2874","31b3ms","ax8p4i","d5aggj","i1cms9","9jqolf","qcv9r3","nwfg17","tgs9x0","8gkppt","lcbmkg","i7fjfo","dncfs3","t5msmg","751ax3","dz35nn","e0d93o","zf3n1u","xi7vtf","6qfjwn","by2jka","bnmg5w","ug7fhc","qf8q4f","s3sa45","eoqpgy","ijdnx9","9ldmpz","mobedw",[917],[15911],"Absolutely. **Customer language/localization should be part of the core architecture**, not something added at the end. We should support language selection across the customer dashboard, onboarding, notifications, statements, emails, SMS templates, help content, and eventually the public website.\
\
# 
