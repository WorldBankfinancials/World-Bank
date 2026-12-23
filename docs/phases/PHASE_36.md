# Phase 36:

Phase 36:\
\
```text id=\"j1k2l3\"\
261_documents.sql\
262_document_versions.sql\
263_document_storage.sql\
264_document_access.sql\
265_document_downloads.sql\
266_document_acknowledgements.sql\
267_document_retention.sql\
268_document_legal_holds.sql\
269_document_tags.sql\
270_document_categories.sql\
271_statement_definitions.sql\
272_statement_periods.sql\
273_statement_snapshots.sql\
274_statement_documents.sql\
275_statement_delivery.sql\
276_statement_generation_jobs.sql\
277_statement_rls.sql\
278_document_rls.sql\
279_statement_indexes.sql\
280_document_indexes.sql\
281_statement_functions.sql\
282_document_functions.sql\
```\
\
---\
\
# 37.4 — DOCUMENT CATEGORIES\
\
Create controlled categories:\
\
```text id=\"m4n5o6\"\
ACCOUNT_STATEMENT\
TRANSACTION_RECEIPT\
TRANSFER_RECEIPT\
PAYMENT_RECEIPT\
CARD_STATEMENT\
LOAN_STATEMENT\
LOAN_AGREEMENT\
SAVINGS_STATEMENT\
FIXED_DEPOSIT_CERTIFICATE\
INVESTMENT_STATEMENT\
TAX_DOCUMENT\
INTEREST_CERTIFICATE\
ACCOUNT_OPENING_DOCUMENT\
IDENTITY_DOCUMENT\
KYC_DOCUMENT\
KYB_DOCUMENT\
DISCLOSURE\
CONTRACT\
NOTICE\
SECURITY_ALERT\
REGULATORY_DOCUMENT\
INTERNAL_DOCUMENT\
```\
\
Sensitive categories require stronger access restrictions.\
\
---\
\
# 37.5 — DOCUMENT TABLE\
\
```sql id=\"p7q8r9\"\
create table public.documents (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  account_id uuid,\
\
  document_category text not null,\
\
  document_type text not null,\
\
  title text not null,\
\
  description text,\
\
  classification text not null\
    check (classification in (\
      'PUBLIC',\
      'INTERNAL',\
      'CONFIDENTIAL',\
      'RESTRICTED',\
      'HIGHLY_RESTRICTED'\
    )),\
\
  status text not null default 'ACTIVE'\
    check (status in (\
      'GENERATING',\
      'AVAILABLE',\
      'ARCHIVED',\
      'EXPIRED',\
      'REVOKED',\
      'DELETED'\
    )),\
\
  current_version integer not null default 1,\
\
  issued_at timestamptz,\
\
  expires_at timestamptz,\
\
  created_at timestamptz not null default now(),\
\
  updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.6 — DOCUMENT VERSIONS\
\
Never silently overwrite an important document.\
\
```sql id=\"s1t2u3\"\
create table public.document_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null,\
\
  version integer not null,\
\
  storage_object_id uuid,\
\
  mime_type text not null,\
\
  file_size bigint,\
\
  checksum text not null,\
\
  generation_method text,\
\
  source_snapshot_id uuid,\
\
  created_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(document_id, version)\
);\
```\
\
For financial statements, the checksum makes it possible to prove exactly which file was generated.\
\
---\
\
# 37.7 — STORAGE METADATA\
\
The application should not expose raw storage paths as customer-facing URLs.\
\
```sql id=\"v4w5x6\"\
create table public.document_storage (\
  id uuid primary key default gen_random_uuid(),\
\
  storage_provider text not null,\
\
  bucket_name text not null,\
\
  object_key text not null,\
\
  encryption_key_reference text,\
\
  checksum text not null,\
\
  size_bytes bigint,\
\
  storage_status text not null\
    check (storage_status in (\
      'UPLOADING',\
      'STORED',\
      'ARCHIVED',\
      'DELETED',\
      'ERROR'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  unique(storage_provider, bucket_name, object_key)\
);\
```\
\
---\
\
# 37.8 — PRIVATE STORAGE\
\
Use a private Supabase Storage bucket.\
\
Conceptually:\
\
```text id=\"y7z8a9\"\
documents-private/\
    customer/\
        {customer_id}/\
            statements/\
            receipts/\
            tax/\
            notices/\
\
    organization/\
        {organization_id}/\
            statements/\
            invoices/\
            payroll/\
\
    internal/\
        reports/\
        compliance/\
        audit/\
```\
\
Never make sensitive financial documents publicly readable.\
\
---\
\
# 37.9 — SIGNED DOWNLOADS\
\
Customer request:\
\
```text id=\"b1c2d3\"\
GET /api/documents/:id/download\
        ↓\
Authenticate\
        ↓\
Authorize ownership\
        ↓\
Check document status\
        ↓\
Check retention/legal hold\
        ↓\
Generate short-lived signed URL\
        ↓\
Return URL\
```\
\
The signed URL should have a short expiration.\
\
---\
\
# 37.10 — DOCUMENT ACCESS\
\
```sql id=\"e4f5g6\"\
create table public.document_access (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null,\
\
  actor_type text not null\
    check (actor_type in (\
      'CUSTOMER',\
      'STAFF',\
      'SYSTEM',\
      'AUDITOR'\
    )),\
\
  actor_id uuid,\
\
  action text not null\
    check (action in (\
      'VIEW',\
      'DOWNLOAD',\
      'SHARE',\
      'GENERATE',\
      'ARCHIVE',\
      'RESTORE'\
    )),\
\
  ip_hash text,\
\
  user_agent_hash text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
For sensitive documents, access should be audited.\
\
---\
\
# 37.11 — DOWNLOAD RECORDS\
\
```sql id=\"h7i8j9\"\
create table public.document_downloads (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null,\
\
  document_version_id uuid not null,\
\
  actor_id uuid,\
\
  download_token_reference text,\
\
  expires_at timestamptz,\
\
  downloaded_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Do not store reusable public download tokens.\
\
---\
\
# 37.12 — ACKNOWLEDGEMENTS\
\
Some documents require customer acknowledgement.\
\
Examples:\
\
```text id=\"k1l2m3\"\
Loan agreement\
Updated terms\
Regulatory disclosure\
Important account notice\
Product disclosure\
```\
\
```sql id=\"n4o5p6\"\
create table public.document_acknowledgements (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null,\
\
  document_version_id uuid not null,\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  acknowledged_at timestamptz,\
\
  method text,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'ACKNOWLEDGED',\
      'DECLINED',\
      'EXPIRED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
A customer acknowledging version 2 should not automatically count as acknowledgement of version 3.\
\
---\
\
# 37.13 — DOCUMENT RETENTION\
\
Documents need explicit retention policies.\
\
```sql id=\"q7r8s9\"\
create table public.document_retention (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null,\
\
  retention_class text not null,\
\
  retention_until timestamptz,\
\
  disposition_action text not null\
    check (disposition_action in (\
      'ARCHIVE',\
      'DELETE',\
      'REVIEW'\
    )),\
\
  status text not null\
    check (status in (\
      'ACTIVE',\
      'EXPIRED',\
      'ON_HOLD',\
      'DISPOSED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
Actual retention periods must be configured according to applicable law, contractual requirements, regulatory rules, and institutional policy.\
\
---\
\
# 37.14 — LEGAL HOLD\
\
A legal hold overrides ordinary disposition.\
\
```sql id=\"t1u2v3\"\
create table public.document_legal_holds (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid,\
\
  customer_id uuid,\
\
  organization_id uuid,\
\
  reason text not null,\
\
  placed_by uuid,\
\
  released_by uuid,\
\
  status text not null\
    check (status in (\
      'ACTIVE',\
      'RELEASED'\
    )),\
\
  placed_at timestamptz not null default now(),\
\
  released_at timestamptz\
);\
```\
\
Retention worker:\
\
```text id=\"x4y5z6\"\
Retention expires\
      ↓\
Legal hold?\
 ┌────┴────┐\
YES       NO\
 ↓         ↓\
HOLD     DISPOSITION\
```\
\
---\
\
# 37.15 — DOCUMENT CATEGORIES TABLE\
\
Instead of hard-coding every category:\
\
```sql id=\"a7b8c9\"\
create table public.document_categories (\
  id uuid primary key default gen_random_uuid(),\
\
  category_key text not null unique,\
\
  name text not null,\
\
  classification text not null,\
\
  customer_visible boolean not null default true,\
\
  retention_class text,\
\
  requires_acknowledgement boolean not null default false,\
\
  active boolean not null default true,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.16 — STATEMENT DEFINITIONS\
\
A statement is a controlled report definition.\
\
```sql id=\"d1e2f3\"\
create table public.statement_definitions (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_key text not null unique,\
\
  name text not null,\
\
  statement_type text not null\
    check (statement_type in (\
      'ACCOUNT',\
      'CARD',\
      'LOAN',\
      'SAVINGS',\
      'FIXED_DEPOSIT',\
      'INVESTMENT',\
      'TAX',\
      'INTEREST'\
    )),\
\
  version integer not null,\
\
  configuration jsonb not null default '{}'::jsonb,\
\
  status text not null\
    check (status in (\
      'DRAFT',\
      'ACTIVE',\
      'RETIRED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.17 — STATEMENT PERIODS\
\
```sql id=\"g4h5i6\"\
create table public.statement_periods (\
  id uuid primary key default gen_random_uuid(),\
\
  account_id uuid not null,\
\
  statement_definition_id uuid not null,\
\
  period_start timestamptz not null,\
\
  period_end timestamptz not null,\
\
  opening_balance numeric(38,18) not null,\
\
  closing_balance numeric(38,18) not null,\
\
  total_debits numeric(38,18) not null default 0,\
\
  total_credits numeric(38,18) not null default 0,\
\
  transaction_count integer not null default 0,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'GENERATING',\
      'GENERATED',\
      'FINALIZED',\
      'AMENDED'\
    )),\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.18 — STATEMENT SNAPSHOTS\
\
This is particularly important.\
\
A statement should record the data used to produce it.\
\
```sql id=\"j7k8l9\"\
create table public.statement_snapshots (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_period_id uuid not null,\
\
  snapshot_version integer not null,\
\
  data jsonb not null,\
\
  source_checksum text not null,\
\
  created_at timestamptz not null default now(),\
\
  unique(statement_period_id, snapshot_version)\
);\
```\
\
This allows the generated statement to remain reproducible even as read models evolve.\
\
---\
\
# 37.19 — STATEMENT DOCUMENTS\
\
```sql id=\"m1n2o3\"\
create table public.statement_documents (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_period_id uuid not null,\
\
  statement_snapshot_id uuid not null,\
\
  document_id uuid not null,\
\
  format text not null\
    check (format in (\
      'PDF',\
      'CSV',\
      'JSON'\
    )),\
\
  generated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.20 — STATEMENT GENERATION\
\
```text id=\"p4q5r6\"\
Statement Request\
       ↓\
Authenticate\
       ↓\
Authorize\
       ↓\
Resolve Account\
       ↓\
Resolve Period\
       ↓\
Fetch Ledger / Transaction Sources\
       ↓\
Build Snapshot\
       ↓\
Validate Control Totals\
       ↓\
Generate PDF/CSV\
       ↓\
Checksum\
       ↓\
Store Private Object\
       ↓\
Create Document Metadata\
       ↓\
Publish to Customer\
```\
\
---\
\
# 37.21 — STATEMENT CONTROL TOTALS\
\
Before publishing:\
\
```text id=\"s7t8u9\"\
Opening Balance\
+\
Credits\
-\
Debits\
=\
Closing Balance\
```\
\
The engine must validate this.\
\
If:\
\
```text id=\"v1w2x3\"\
Opening + credits - debits\
≠\
Closing\
```\
\
then:\
\
```text\
STATEMENT_GENERATION_FAILED\
```\
\
Do not publish the statement.\
\
---\
\
# 37.22 — STATEMENT SOURCE OF TRUTH\
\
The hierarchy remains:\
\
```text id=\"y4z5a6\"\
LEDGER\
  ↓\
TRANSACTION RECORDS\
  ↓\
REPORTING / SNAPSHOT\
  ↓\
STATEMENT\
  ↓\
PDF / CSV\
```\
\
Never:\
\
```text id=\"b7c8d9\"\
PDF\
 ↓\
\"correct\" ledger\
```\
\
The PDF is never the financial source of truth.\
\
---\
\
# 37.23 — STATEMENT GENERATION SERVICE\
\
```ts id=\"e1f2g3\"\
export interface StatementGenerationService {\
  generate(\
    request: GenerateStatementRequest\
  ): Promise\u003cGeneratedStatement\u003e;\
\
  regenerate(\
    statementId: string,\
    reason: string\
  ): Promise\u003cGeneratedStatement\u003e;\
\
  validate(\
    statementId: string\
  ): Promise\u003cStatementValidationResult\u003e;\
}\
```\
\
---\
\
# 37.24 — DOCUMENT SERVICE\
\
```ts id=\"h4i5j6\"\
export interface DocumentService {\
  getDocument(\
    documentId: string\
  ): Promise\u003cDocument\u003e;\
\
  listCustomerDocuments(\
    customerId: string\
  ): Promise\u003cDocument[]\u003e;\
\
  createDocument(\
    request: CreateDocumentRequest\
  ): Promise\u003cDocument\u003e;\
\
  createVersion(\
    request: CreateDocumentVersionRequest\
  ): Promise\u003cDocumentVersion\u003e;\
\
  requestDownload(\
    documentId: string\
  ): Promise\u003cDocumentDownload\u003e;\
}\
```\
\
---\
\
# 37.25 — DOCUMENT ACCESS POLICY\
\
```ts id=\"k7l8m9\"\
export interface DocumentAccessPolicy {\
  canView(\
    actor: DocumentActor,\
    document: Document\
  ): Promise\u003cboolean\u003e;\
\
  canDownload(\
    actor: DocumentActor,\
    document: Document\
  ): Promise\u003cboolean\u003e;\
\
  canArchive(\
    actor: DocumentActor,\
    document: Document\
  ): Promise\u003cboolean\u003e;\
}\
```\
\
Customer authorization should be based on actual ownership/relationship, not merely possession of a document ID.\
\
---\
\
# 37.26 — DOCUMENT CENTER\
\
Customer route:\
\
```text id=\"n1o2p3\"\
src/app/dashboard/documents/\
├── page.tsx\
├── loading.tsx\
├── error.tsx\
├── [documentId]/\
│   └── page.tsx\
├── statements/\
│   └── page.tsx\
├── receipts/\
│   └── page.tsx\
├── tax/\
│   └── page.tsx\
├── agreements/\
│   └── page.tsx\
└── notices/\
    └── page.tsx\
```\
\
Customer sees:\
\
```text\
Documents\
────────────────────────\
\
Statements\
  September 2026\
  August 2026\
  July 2026\
\
Receipts\
  Transfer receipt\
  Payment receipt\
\
Agreements\
  Loan agreement\
\
Tax\
  Tax certificate\
\
Notices\
  Important account notice\
```\
\
---\
\
# 37.27 — ADMIN DOCUMENT CENTER\
\
```text id=\"q4r5s6\"\
src/app/admin/documents/\
├── page.tsx\
├── search/\
├── customers/\
├── statements/\
├── generation/\
├── retention/\
├── legal-holds/\
├── access/\
├── exports/\
├── failed/\
└── audit/\
```\
\
---\
\
# 37.28 — SECURE DOCUMENT DOWNLOAD\
\
Do not do:\
\
```text id=\"t7u8v9\"\
https://storage.../customer123/statement.pdf\
```\
\
as a permanent public URL.\
\
Instead:\
\
```text id=\"w1x2y3\"\
Customer\
 ↓\
Authenticated API\
 ↓\
Authorization\
 ↓\
Short-lived signed URL\
 ↓\
Private object\
```\
\
---\
\
# 37.29 — DOCUMENT GENERATION WORKER\
\
Add:\
\
```text id=\"z4a5b6\"\
src/server/workers/\
├── statement-generation-worker.ts\
├── document-generation-worker.ts\
└── document-retention-worker.ts\
```\
\
Worker:\
\
```text id=\"c7d8e9\"\
QUEUE\
 ↓\
LEASE\
 ↓\
GENERATE\
 ↓\
VALIDATE\
 ↓\
CHECKSUM\
 ↓\
UPLOAD\
 ↓\
DATABASE METADATA\
 ↓\
AUDIT\
 ↓\
OUTBOX\
```\
\
---\
\
# 37.30 — DOCUMENT CHECKSUM\
\
For every generated file:\
\
```text id=\"f1g2h3\"\
file bytes\
    ↓\
SHA-256\
    ↓\
checksum\
```\
\
Store the checksum with the version.\
\
This helps detect accidental or unauthorized alteration.\
\
---\
\
# 37.31 — DOCUMENT VERSIONING\
\
Example:\
\
```text id=\"i4j5k6\"\
Loan Agreement\
    Version 1\
       ↓\
    Version 2\
       ↓\
    Version 3\
```\
\
The customer can see the appropriate version according to the document's lifecycle.\
\
For finalized financial statements, a corrected statement should normally become an **amended/new version**, with the original retained according to policy.\
\
---\
\
# 37.32 — AMENDED STATEMENTS\
\
Example:\
\
```text id=\"l7m8n9\"\
Statement\
September 2026\
Version 1\
      ↓\
Issue discovered\
      ↓\
Controlled correction\
      ↓\
Version 2\
      ↓\
Reason recorded\
```\
\
Do not silently replace version 1.\
\
---\
\
# 37.33 — STATEMENT DELIVERY\
\
Statements can be delivered through:\
\
```text id=\"o1p2q3\"\
In-app document center\
Email notification\
Secure download\
Physical delivery where supported\
```\
\
Email should normally notify the customer that a statement is available rather than attaching highly sensitive financial documents by default.\
\
---\
\
# 37.34 — STATEMENT DELIVERY TABLE\
\
```sql id=\"r4s5t6\"\
create table public.statement_delivery (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_period_id uuid not null,\
\
  channel text not null\
    check (channel in (\
      'IN_APP',\
      'EMAIL',\
      'SMS',\
      'PUSH',\
      'PHYSICAL'\
    )),\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'SENT',\
      'DELIVERED',\
      'FAILED',\
      'BOUNCED',\
      'CANCELLED'\
    )),\
\
  delivered_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.35 — GENERATION JOBS\
\
```sql id=\"u7v8w9\"\
create table public.statement_generation_jobs (\
  id uuid primary key default gen_random_uuid(),\
\
  statement_period_id uuid not null,\
\
  requested_format text not null,\
\
  status text not null\
    check (status in (\
      'QUEUED',\
      'RUNNING',\
      'COMPLETED',\
      'FAILED',\
      'CANCELLED'\
    )),\
\
  attempts integer not null default 0,\
\
  error_code text,\
\
  started_at timestamptz,\
\
  completed_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 37.36 — DOCUMENT RETENTION WORKFLOW\
\
```text id=\"a8b9c0\"\
Retention Worker\
      ↓\
Find expired records\
      ↓\
Legal hold?\
 ┌────┴─────┐\
YES         NO\
 ↓           ↓\
SKIP      Policy check\
             ↓\
         Approval if required\
             ↓\
         Archive/Delete\
             ↓\
            Audit\
```\
\
Deletion should be irreversible only when policy permits it and appropriate controls have been satisfied.\
\
---\
\
# 37.37 — SECURITY CLASSIFICATION\
\
Example:\
\
```text id=\"d1e2f3\"\
PUBLIC\
  Product brochure\
\
INTERNAL\
  Internal operating document\
\
CONFIDENTIAL\
  Customer statement\
\
RESTRICTED\
  KYC document\
\
HIGHLY_RESTRICTED\
  Sensitive identity/security material\
```\
\
Classification should influence:\
\
```text\
access\
logging\
download permissions\
retention\
staff visibility\
export permissions\
```\
\
---\
\
# 37.38 — DOCUMENT RLS\
\
Basic model:\
\
```text id=\"g4h5i6\"\
Customer\
   ↓\
Own documents only\
\
Organization\
   ↓\
Authorized organization documents\
\
Staff\
   ↓\
Role + permission + customer scope\
\
Auditor\
   ↓\
Read-only approved scope\
```\
\
A customer must not be able to change:\
\
```text\
customer_id\
organization_id\
classification\
retention\
storage_object_id\
checksum\
version\
```\
\
from the browser.\
\
---\
\
# 37.39 — DOCUMENT API\
\
Add:\
\
```text id=\"j7k8l9\"\
GET    /api/documents\
GET    /api/documents/:id\
POST   /api/documents/:id/download\
POST   /api/documents/:id/acknowledge\
\
GET    /api/statements\
GET    /api/statements/:id\
POST   /api/statements/generate\
POST   /api/statements/:id/regenerate\
```\
\
Admin:\
\
```text id=\"m1n2o3\"\
GET    /api/admin/documents\
GET    /api/admin/documents/:id\
POST   /api/admin/documents/:id/archive\
POST   /api/admin/documents/:id/restore\
\
GET    /api/admin/statements\
POST   /api/admin/statements/generate\
GET    /api/admin/documents/retention\
GET    /api/admin/documents/legal-holds\
```\
\
---\
\
# 37.40 — DOCUMENT AUDIT EVENTS\
\
Add:\
\
```text id=\"p4q5r6\"\
DOCUMENT_CREATED\
DOCUMENT_VERSION_CREATED\
DOCUMENT_GENERATION_STARTED\
DOCUMENT_GENERATION_COMPLETED\
DOCUMENT_GENERATION_FAILED\
\
DOCUMENT_VIEWED\
DOCUMENT_DOWNLOADED\
DOCUMENT_SHARED\
\
DOCUMENT_ACKNOWLEDGED\
\
DOCUMENT_ARCHIVED\
DOCUMENT_RESTORED\
DOCUMENT_EXPIRED\
DOCUMENT_DISPOSED\
\
DOCUMENT_LEGAL_HOLD_PLACED\
DOCUMENT_LEGAL_HOLD_RELEASED\
\
STATEMENT_GENERATION_STARTED\
STATEMENT_GENERATION_COMPLETED\
STATEMENT_GENERATION_FAILED\
STATEMENT_AMENDED\
STATEMENT_DELIVERED\
```\
\
---\
\
# 37.41 — SECURITY RULES\
\
The document system must never log:\
\
```text id=\"s7t8u9\"\
passwords\
OTP\
MFA secrets\
PIN\
CVV\
private keys\
session tokens\
service-role credentials\
full payment credentials\
```\
\
And document previews must respect classification.\
\
---\
\
# 37.42 — DOCUMENT MALWARE CONTROL\
\
For customer-uploaded documents:\
\
```text id=\"v1w2x3\"\
Upload\
 ↓\
Private quarantine\
 ↓\
File type validation\
 ↓\
Size validation\
 ↓\
Malware scan\
 ↓\
Content validation\
 ↓\
Checksum\
 ↓\
Approved storage\
```\
\
Do not allow untrusted uploaded files to be served directly from the same origin as the banking application without appropriate controls.\
\
---\
\
# 37.43 — DOCUMENT GENERATION SECURITY\
\
Generated PDFs must not accidentally expose:\
\
```text id=\"y4z5a6\"\
Internal IDs\
Database UUIDs unnecessarily\
Staff-only notes\
Risk scores\
AML flags\
Internal fraud indicators\
Provider credentials\
Internal API URLs\
Private metadata\
```\
\
Customer statements should contain only information appropriate for the customer.\
\
---\
\
# 37.44 — CUSTOMER STATEMENT CONTROL\
\
Before release:\
\
```text id=\"b7c8d9\"\
Customer ownership\
      ↓\
Account ownership\
      ↓\
Statement period\
      ↓\
Currency\
      ↓\
Opening balance\
      ↓\
Transactions\
      ↓\
Fees\
      ↓\
Interest\
      ↓\
Taxes\
      ↓\
Closing balance\
      ↓\
Control total\
      ↓\
Checksum\
      ↓\
Publish\
```\
\
---\
\
# 37.45 — STATEMENT + LEDGER RECONCILIATION\
\
For every finalized statement:\
\
```text id=\"e1f2g3\"\
Statement opening balance\
=\
ledger-derived opening balance\
\
Statement movements\
=\
ledger-derived movements\
\
Statement closing balance\
=\
ledger-derived closing balance\
```\
\
If any condition fails:\
\
```text\
STATEMENT_CONTROL_FAILURE\
```\
\
and the statement must not be finalized.\
\
---\
\
# 37.46 — DOCUMENT EXPIRATION\
\
Some documents expire.\
\
Examples:\
\
```text id=\"h4i5j6\"\
Temporary verification document\
Insurance certificate\
Certain authorizations\
Signed offers\
Time-limited disclosures\
```\
\
Expiration should change the document's availability/status according to policy, without deleting its historical record prematurely.\
\
---\
\
# 37.47 — DOCUMENT SEARCH\
\
Customer search can use:\
\
```text id=\"k7l8m9\"\
Document type\
Date\
Account\
Period\
Status\
Category\
```\
\
Staff search may additionally require:\
\
```text id=\"n1o2p3\"\
Customer\
Organization\
Account\
Document classification\
Case\
Reference\
```\
\
Sensitive staff searches should be audited.\
\
---\
\
# 37.48 — DOCUMENT EXPORT\
\
Bulk exports should be:\
\
```text id=\"q4r5s6\"\
Authorized\
Async\
Scoped\
Audited\
Encrypted\
Time-limited\
```\
\
Never allow:\
\
```text id=\"t7u8v9\"\
SELECT * FROM documents\
```\
\
from a browser or arbitrary admin query.\
\
---\
\
# 37.49 — CUSTOMER DOCUMENT NOTIFICATIONS\
\
When a statement becomes available:\
\
```text id=\"w1x2y3\"\
Statement generated\
      ↓\
Document published\
      ↓\
Outbox\
      ↓\
Notification service\
      ↓\
Customer preference\
      ↓\
Email / Push / In-app\
```\
\
This connects directly to 
