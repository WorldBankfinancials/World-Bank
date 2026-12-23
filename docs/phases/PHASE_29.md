# PHASE 29 — DOCUMENT MANAGEMENT + SECURE FILE STORAGE + DIGITAL DOCUMENT CENTER

PHASE 29 — DOCUMENT MANAGEMENT + SECURE FILE STORAGE + DIGITAL DOCUMENT CENTER\
\
This phase builds the bank's **central document platform**.\
\
The important principle is:\
\
\u003e **A document is a controlled business object, not merely a file sitting in storage.**\
\
That means every document has:\
\
- an owner\
- a document type\
- a security classification\
- a lifecycle\
- version history\
- access rules\
- retention rules\
- audit history\
- optional relationship to an account, transaction, case, loan, card, KYC process, etc.\
\
The architecture becomes:\
\
```text id=\"2t2m0w\"\
CUSTOMER / STAFF / SYSTEM\
          ↓\
      DOCUMENT API\
          ↓\
   AUTHORIZATION\
          ↓\
   DOCUMENT POLICY\
          ↓\
   METADATA DATABASE\
          ↓\
   PRIVATE OBJECT STORAGE\
          ↓\
 ┌────────┼───────────────┐\
 ↓        ↓               ↓\
SCAN    ENCRYPTION      PROCESSING\
 ↓        ↓               ↓\
 ↓     VERSIONING       PDF/OCR\
 └────────┼───────────────┘\
          ↓\
      AUDIT EVENT\
          ↓\
      DOCUMENT CENTER\
```\
\
---\
\
# 29.1 — DOCUMENT FEATURE TREE\
\
Add:\
\
```text id=\"2n3d9x\"\
src/features/documents/\
├── components/\
│   ├── document-list.tsx\
│   ├── document-card.tsx\
│   ├── document-viewer.tsx\
│   ├── document-preview.tsx\
│   ├── document-upload.tsx\
│   ├── document-download.tsx\
│   ├── document-version-history.tsx\
│   ├── document-metadata.tsx\
│   ├── document-status.tsx\
│   ├── document-access-log.tsx\
│   ├── document-share.tsx\
│   ├── document-search.tsx\
│   └── document-filter.tsx\
│\
├── actions/\
│   ├── create-document.ts\
│   ├── upload-document.ts\
│   ├── finalize-upload.ts\
│   ├── create-version.ts\
│   ├── archive-document.ts\
│   ├── restore-document.ts\
│   ├── request-download.ts\
│   └── generate-document.ts\
│\
├── queries/\
│   ├── get-document.ts\
│   ├── list-documents.ts\
│   ├── get-document-versions.ts\
│   ├── get-document-access-history.ts\
│   └── search-documents.ts\
│\
├── services/\
│   ├── document-service.ts\
│   ├── document-storage-service.ts\
│   ├── document-access-service.ts\
│   ├── document-version-service.ts\
│   ├── document-retention-service.ts\
│   ├── document-generation-service.ts\
│   └── document-scan-service.ts\
│\
├── repositories/\
│   ├── document-repository.ts\
│   ├── document-version-repository.ts\
│   └── document-access-repository.ts\
│\
├── schemas/\
│   ├── upload-document.schema.ts\
│   ├── document-metadata.schema.ts\
│   ├── document-search.schema.ts\
│   └── document-share.schema.ts\
│\
├── workflows/\
│   ├── upload-document.workflow.ts\
│   ├── document-generation.workflow.ts\
│   ├── document-download.workflow.ts\
│   └── document-retention.workflow.ts\
│\
├── types/\
│   └── document.ts\
│\
└── index.ts\
```\
\
---\
\
# 29.2 — DOCUMENT DOMAIN\
\
Create:\
\
```text id=\"k4y0lm\"\
src/domain/documents/\
├── document.ts\
├── document-type.ts\
├── document-status.ts\
├── document-classification.ts\
├── document-source.ts\
├── document-version.ts\
├── document-retention.ts\
├── document-access.ts\
└── document-policy.ts\
```\
\
---\
\
# 29.3 — DOCUMENT TYPES\
\
Use explicit document types.\
\
```ts id=\"9rjv6b\"\
export type DocumentType =\
  | \"IDENTITY_DOCUMENT\"\
  | \"ADDRESS_PROOF\"\
  | \"TAX_DOCUMENT\"\
  | \"BANK_STATEMENT\"\
  | \"ACCOUNT_STATEMENT\"\
  | \"TRANSACTION_RECEIPT\"\
  | \"TRANSFER_RECEIPT\"\
  | \"PAYMENT_RECEIPT\"\
  | \"CARD_DOCUMENT\"\
  | \"LOAN_AGREEMENT\"\
  | \"LOAN_STATEMENT\"\
  | \"LOAN_REPAYMENT_SCHEDULE\"\
  | \"INVESTMENT_STATEMENT\"\
  | \"INVESTMENT_CONFIRMATION\"\
  | \"FIXED_DEPOSIT_CERTIFICATE\"\
  | \"SAVINGS_CERTIFICATE\"\
  | \"CASE_EVIDENCE\"\
  | \"COMPLAINT_DOCUMENT\"\
  | \"DISCLOSURE\"\
  | \"TERMS_AND_CONDITIONS\"\
  | \"CONSENT_RECORD\"\
  | \"CONTRACT\"\
  | \"INVOICE\"\
  | \"PAYROLL_DOCUMENT\"\
  | \"TAX_STATEMENT\"\
  | \"OTHER\";\
```\
\
---\
\
# 29.4 — DOCUMENT STATUS\
\
```ts id=\"k6bq1e\"\
export type DocumentStatus =\
  | \"PENDING_UPLOAD\"\
  | \"UPLOADING\"\
  | \"UPLOADED\"\
  | \"SCANNING\"\
  | \"PROCESSING\"\
  | \"AVAILABLE\"\
  | \"REJECTED\"\
  | \"QUARANTINED\"\
  | \"ARCHIVED\"\
  | \"EXPIRED\"\
  | \"DELETED\";\
```\
\
Do not immediately make an uploaded file available.\
\
The safer flow is:\
\
```text id=\"c5q0s4\"\
UPLOAD\
 ↓\
QUARANTINE\
 ↓\
SECURITY SCAN\
 ↓\
VALIDATION\
 ↓\
PROCESSING\
 ↓\
AVAILABLE\
```\
\
---\
\
# 29.5 — DOCUMENT CLASSIFICATION\
\
Add:\
\
```ts id=\"9s0e4v\"\
export type DocumentClassification =\
  | \"PUBLIC\"\
  | \"INTERNAL\"\
  | \"CONFIDENTIAL\"\
  | \"RESTRICTED\"\
  | \"HIGHLY_RESTRICTED\";\
```\
\
Examples:\
\
```text id=\"k0p6my\"\
PUBLIC\
Marketing disclosure\
\
INTERNAL\
Internal operational document\
\
CONFIDENTIAL\
Customer statement\
\
RESTRICTED\
KYC documentation\
\
HIGHLY_RESTRICTED\
Sensitive investigation evidence\
```\
\
Classification should be determined by policy, not by a customer-controlled request.\
\
---\
\
# 29.6 — DOCUMENT SOURCES\
\
```ts id=\"6n1k5g\"\
export type DocumentSource =\
  | \"CUSTOMER_UPLOAD\"\
  | \"STAFF_UPLOAD\"\
  | \"SYSTEM_GENERATED\"\
  | \"PROVIDER\"\
  | \"KYC_PROVIDER\"\
  | \"TRANSACTION\"\
  | \"STATEMENT_ENGINE\"\
  | \"CASE_MANAGEMENT\"\
  | \"LOAN_SYSTEM\"\
  | \"INVESTMENT_SYSTEM\"\
  | \"IMPORT\";\
```\
\
---\
\
# 29.7 — DOCUMENT DATABASE\
\
Create:\
\
```text id=\"x5t7te\"\
supabase/migrations/092_documents.sql\
```\
\
Example:\
\
```sql id=\"v9q5gn\"\
create table public.documents (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid\
    references public.customers(id),\
\
  document_type text not null,\
\
  classification text not null,\
\
  status text not null default 'PENDING_UPLOAD',\
\
  source text not null,\
\
  title text not null,\
\
  description text,\
\
  original_filename text,\
\
  mime_type text,\
\
  file_size bigint,\
\
  checksum text,\
\
  storage_provider text not null,\
\
  storage_bucket text not null,\
\
  storage_object_key text,\
\
  current_version_id uuid,\
\
  retention_policy_code text,\
\
  expires_at timestamptz,\
\
  archived_at timestamptz,\
\
  created_by uuid,\
  updated_by uuid,\
\
  created_at timestamptz not null default now(),\
  updated_at timestamptz not null default now()\
);\
```\
\
Important:\
\
The database stores **metadata and references**.\
\
The actual file bytes belong in object storage.\
\
---\
\
# 29.8 — DOCUMENT VERSIONS\
\
A document can have multiple versions.\
\
Create:\
\
```text id=\"h04q8w\"\
supabase/migrations/093_document_versions.sql\
```\
\
```sql id=\"s4n1n8\"\
create table public.document_versions (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  version_number integer not null,\
\
  storage_object_key text not null,\
\
  mime_type text not null,\
\
  file_size bigint not null,\
\
  checksum text not null,\
\
  status text not null,\
\
  uploaded_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(document_id, version_number)\
);\
```\
\
Example:\
\
```text id=\"vuzc4m\"\
Document\
 ├── Version 1\
 ├── Version 2\
 └── Version 3\
```\
\
Do not overwrite the previous version.\
\
---\
\
# 29.9 — WHY VERSIONING MATTERS\
\
Suppose a loan agreement changes.\
\
Bad:\
\
```text id=\"a1m4h5\"\
replace loan-agreement.pdf\
```\
\
Now you don't know what the customer previously received.\
\
Correct:\
\
```text id=\"xq8d2z\"\
Loan Agreement\
   ↓\
Version 1\
   ↓\
Version 2\
```\
\
Both remain traceable.\
\
---\
\
# 29.10 — STORAGE ARCHITECTURE\
\
Use private storage buckets.\
\
For example:\
\
```text id=\"jj6d6c\"\
private-documents\
private-statements\
private-kyc\
private-case-evidence\
private-loan-documents\
private-investment-documents\
```\
\
Avoid one giant public bucket.\
\
A better organization is:\
\
```text id=\"g4o7lj\"\
private/\
├── customer-documents/\
├── statements/\
├── kyc/\
├── cases/\
├── loans/\
├── investments/\
└── system-generated/\
```\
\
The exact Supabase bucket arrangement can vary, but access should remain private.\
\
---\
\
# 29.11 — STORAGE KEY DESIGN\
\
Never use:\
\
```text id=\"x1xv3k\"\
john-doe-passport.pdf\
```\
\
Prefer opaque identifiers:\
\
```text id=\"3q6k2h\"\
customers/\
\u003ccustomer-id\u003e/\
documents/\
\u003cdocument-id\u003e/\
versions/\
\u003cversion-id\u003e\
```\
\
For example:\
\
```text id=\"4g4s1u\"\
customers/UUID/documents/UUID/versions/UUID\
```\
\
This avoids exposing personally identifying information in storage paths.\
\
---\
\
# 29.12 — UPLOAD FLOW\
\
The upload process:\
\
```text id=\"w4f8ri\"\
CUSTOMER\
   ↓\
Select file\
   ↓\
POST metadata\
   ↓\
Server authorization\
   ↓\
Create document\
   ↓\
Generate upload authorization\
   ↓\
Upload to private/quarantine storage\
   ↓\
Finalize upload\
   ↓\
Checksum validation\
   ↓\
Security scan\
   ↓\
Processing\
   ↓\
AVAILABLE\
```\
\
Do not make the browser responsible for deciding whether a file is safe.\
\
---\
\
# 29.13 — TWO-STEP UPLOAD\
\
Use:\
\
```text id=\"6b0wju\"\
POST /api/documents\
```\
\
to create the metadata record.\
\
Then:\
\
```text id=\"p0n4ch\"\
POST /api/documents/:id/upload-url\
```\
\
returns a short-lived upload mechanism.\
\
Then:\
\
```text id=\"ujqf74\"\
POST /api/documents/:id/finalize\
```\
\
verifies the uploaded object.\
\
This is much safer than accepting arbitrary multipart files directly into every business endpoint.\
\
---\
\
# 29.14 — FILE VALIDATION\
\
Validate:\
\
```text id=\"1m5s7z\"\
file size\
MIME type\
extension\
magic bytes\
checksum\
document type\
customer ownership\
upload authorization\
```\
\
Do not trust:\
\
```text id=\"o6rjwl\"\
Content-Type: application/pdf\
```\
\
from the browser by itself.\
\
The server/storage processing layer should inspect the actual content.\
\
---\
\
# 29.15 — FILE SIZE LIMITS\
\
Have configurable limits:\
\
```ts id=\"5tdq5p\"\
export interface DocumentUploadPolicy {\
  maxBytes: number;\
  allowedMimeTypes: string[];\
  allowedExtensions: string[];\
  requiresScanning: boolean;\
  requiresOcr: boolean;\
}\
```\
\
Different document types can have different policies.\
\
For example:\
\
```text id=\"k0w0v5\"\
Identity document\
 → image/PDF\
 → malware scan\
 → optional OCR\
\
Statement\
 → PDF\
 → malware scan\
 → generated internally\
```\
\
---\
\
# 29.16 — MALWARE SCANNING\
\
The architecture should support:\
\
```text id=\"rx5f0q\"\
Uploaded file\
      ↓\
Quarantine\
      ↓\
Malware scanner\
      ↓\
 ┌────┴─────┐\
SAFE       UNSAFE\
 ↓            ↓\
PROCESS     QUARANTINE\
 ↓\
AVAILABLE\
```\
\
If scanning fails:\
\
```text id=\"vuz3ai\"\
SCANNING\
```\
\
should not become:\
\
```text\
AVAILABLE\
```\
\
automatically.\
\
---\
\
# 29.17 — QUARANTINE\
\
Create:\
\
```text id=\"v15vgt\"\
supabase/migrations/094_document_security.sql\
```\
\
```sql id=\"j5p8rq\"\
create table public.document_security_checks (\
  id uuid primary key default gen_random_uuid(),\
\
  document_version_id uuid not null\
    references public.document_versions(id),\
\
  scanner_name text not null,\
\
  scanner_version text,\
\
  status text not null,\
\
  result_code text,\
\
  checksum text,\
\
  scanned_at timestamptz,\
\
  metadata jsonb not null default '{}'::jsonb\
);\
```\
\
Possible results:\
\
```text id=\"fd1wxg\"\
PENDING\
PASSED\
FAILED\
THREAT_DETECTED\
ERROR\
```\
\
---\
\
# 29.18 — DOCUMENT ACCESS\
\
Create:\
\
```text id=\"x49v6f\"\
supabase/migrations/095_document_access.sql\
```\
\
```sql id=\"s0c5uy\"\
create table public.document_access_events (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  document_version_id uuid,\
\
  actor_type text not null,\
  actor_id uuid,\
\
  action text not null,\
\
  purpose_code text,\
\
  ip_address inet,\
  user_agent text,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Actions:\
\
```text id=\"u5i7j4\"\
VIEW\
DOWNLOAD\
UPLOAD\
CREATE_VERSION\
SHARE\
PRINT\
EXPORT\
DELETE_REQUEST\
ARCHIVE\
RESTORE\
```\
\
Viewing sensitive documents should be auditable.\
\
---\
\
# 29.19 — DOCUMENT ACCESS SERVICE\
\
```text id=\"6d0yqa\"\
src/features/documents/services/document-access-service.ts\
```\
\
```ts id=\"u7j6lw\"\
export async function authorizeDocumentAccess(\
  documentId: string,\
  actor: DocumentActor,\
  action: DocumentAction\
) {\
  // authenticate\
  // load document\
  // verify classification\
  // verify customer/staff relationship\
  // verify permission\
  // verify status\
  // verify retention state\
  // return authorization decision\
}\
```\
\
Then every download uses this service.\
\
---\
\
# 29.20 — DOWNLOAD FLOW\
\
Never simply return:\
\
```text id=\"6yy8fj\"\
storage_object_key\
```\
\
to the browser.\
\
Instead:\
\
```text id=\"pr2z0m\"\
Customer\
 ↓\
GET /api/documents/:id/download\
 ↓\
Authentication\
 ↓\
Authorization\
 ↓\
Status check\
 ↓\
Retention check\
 ↓\
Audit\
 ↓\
Short-lived signed URL\
 ↓\
Browser\
```\
\
The URL should expire.\
\
---\
\
# 29.21 — SIGNED URL\
\
Conceptually:\
\
```ts id=\"l1n0pd\"\
const url = await storage.createSignedUrl(\
  document.storageObjectKey,\
  60\
);\
```\
\
For sensitive documents, use the shortest practical lifetime.\
\
Do not create permanent public URLs.\
\
---\
\
# 29.22 — CUSTOMER DOCUMENT CENTER\
\
Create:\
\
```text id=\"l8v7fj\"\
src/app/dashboard/documents/page.tsx\
```\
\
UI:\
\
```text id=\"c7q2gq\"\
My Documents\
\
┌────────────────────────────────────┐\
│ Bank Statements                    │\
│                                    │\
│ September 2026        PDF  Download│\
│ August 2026           PDF  Download│\
│ July 2026             PDF  Download│\
└────────────────────────────────────┘\
\
┌────────────────────────────────────┐\
│ Loan Documents                     │\
│                                    │\
│ Loan Agreement        PDF  View    │\
│ Repayment Schedule    PDF  View    │\
└────────────────────────────────────┘\
\
┌────────────────────────────────────┐\
│ Tax Documents                      │\
│                                    │\
│ 2025 Tax Statement     PDF         │\
└────────────────────────────────────┘\
```\
\
---\
\
# 29.23 — DOCUMENT CATEGORIES\
\
Customer-facing categories:\
\
```text id=\"6k1t5d\"\
Statements\
Receipts\
Cards\
Loans\
Savings\
Investments\
Taxes\
KYC\
Contracts\
Disclosures\
Support\
Other\
```\
\
---\
\
# 29.24 — DOCUMENT SEARCH\
\
Support:\
\
```text id=\"a4s6cn\"\
document title\
document type\
date\
account\
transaction\
case number\
loan\
investment\
```\
\
But do not allow unrestricted search across another customer's documents.\
\
---\
\
# 29.25 — SYSTEM-GENERATED DOCUMENTS\
\
Some documents should be generated automatically.\
\
Examples:\
\
```text id=\"pf2e6s\"\
Monthly statement\
Transaction receipt\
Transfer confirmation\
Payment receipt\
Loan agreement\
Loan repayment schedule\
Investment confirmation\
Fixed deposit certificate\
Tax statement\
Account confirmation\
```\
\
Architecture:\
\
```text id=\"2j1h7v\"\
Business Event\
      ↓\
Document Generation Service\
      ↓\
Template\
      ↓\
Data Snapshot\
      ↓\
PDF Renderer\
      ↓\
Checksum\
      ↓\
Document Version\
      ↓\
Private Storage\
      ↓\
Customer Notification\
```\
\
---\
\
# 29.26 — PDF GENERATION\
\
Create:\
\
```text id=\"2y6w0a\"\
src/services/documents/pdf/\
├── pdf-renderer.ts\
├── statement-template.ts\
├── receipt-template.ts\
├── loan-template.ts\
└── disclosure-template.ts\
```\
\
Important:\
\
A generated statement should represent a **specific accounting/data snapshot**.\
\
Do not generate an old statement by querying today's balance and pretending it was historical.\
\
---\
\
# 29.27 — STATEMENT GENERATION\
\
Example:\
\
```text id=\"v3g3jr\"\
Statement period\
2026-08-01\
to\
2026-08-31\
```\
\
The statement should contain:\
\
```text id=\"r7z15d\"\
Opening balance\
Deposits\
Withdrawals\
Transfers\
Payments\
Fees\
Interest\
Adjustments\
Closing balance\
```\
\
And transaction history for the period.\
\
---\
\
# 29.28 — STATEMENT IMMUTABILITY\
\
Once a finalized statement has been issued:\
\
```text id=\"6n8e3w\"\
Statement\
   ↓\
FINAL\
```\
\
do not regenerate it with different data under the same version.\
\
If a correction is necessary:\
\
```text id=\"s4xg7e\"\
Statement Version 1\
       ↓\
Correction\
       ↓\
Statement Version 2\
```\
\
The original remains traceable.\
\
---\
\
# 29.29 — STATEMENT SNAPSHOT\
\
Create:\
\
```text id=\"p1w0o5\"\
supabase/migrations/096_statement_snapshots.sql\
```\
\
```sql id=\"v7l0xz\"\
create table public.statement_snapshots (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  account_id uuid not null,\
\
  period_start date not null,\
  period_end date not null,\
\
  opening_balance numeric(20,8) not null,\
  closing_balance numeric(20,8) not null,\
\
  transaction_count integer not null,\
\
  generated_at timestamptz not null default now(),\
\
  source_version text\
);\
```\
\
This gives you reproducibility.\
\
---\
\
# 29.30 — DOCUMENT TEMPLATES\
\
Create:\
\
```text id=\"94s8u0\"\
supabase/migrations/097_document_templates.sql\
```\
\
```sql id=\"t5ypqv\"\
create table public.document_templates (\
  id uuid primary key default gen_random_uuid(),\
\
  code text not null,\
\
  document_type text not null,\
\
  language_code text not null,\
\
  version integer not null,\
\
  template_content text not null,\
\
  status text not null,\
\
  effective_from timestamptz,\
  effective_until timestamptz,\
\
  created_by uuid,\
\
  created_at timestamptz not null default now(),\
\
  unique(code, language_code, version)\
);\
```\
\
---\
\
# 29.31 — TEMPLATE VERSIONING\
\
Never modify a production template without versioning.\
\
Example:\
\
```text id=\"g5e0jd\"\
TRANSFER_RECEIPT\
 ├── EN v1\
 ├── EN v2\
 ├── FR v1\
 └── FR v2\
```\
\
This works with the localization system already created.\
\
---\
\
# 29.32 — DOCUMENT LOCALIZATION\
\
Because the bank already has customer language support:\
\
```text id=\"3l0a9u\"\
Customer language\
        ↓\
Document language\
        ↓\
Template selection\
        ↓\
PDF\
```\
\
But language and currency remain separate.\
\
Example:\
\
```text id=\"7p6t8j\"\
Language: French\
Locale: fr-FR\
Account currency: USD\
Time zone: Africa/Lagos\
```\
\
The document should not assume:\
\
```text language = currency\
```\
\
---\
\
# 29.33 — RECEIPTS\
\
After a completed transaction:\
\
```text id=\"g9trm3\"\
Transaction\
   ↓\
Completed\
   ↓\
Generate receipt\
   ↓\
Store receipt\
   ↓\
Customer document center\
   ↓\
Notification\
```\
\
Receipt should reference:\
\
```text id=\"p8t3ex\"\
transaction_id\
reference\
amount\
currency\
date\
status\
```\
\
Never create a fake financial receipt merely because a transaction request was submitted.\
\
A receipt should accurately represent the underlying financial state.\
\
---\
\
# 29.34 — DOCUMENT RELATIONSHIPS\
\
Create:\
\
```text id=\"9f7r1k\"\
supabase/migrations/098_document_links.sql\
```\
\
```sql id=\"xgq2hl\"\
create table public.document_links (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  entity_type text not null,\
  entity_id uuid not null,\
\
  relationship_type text not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
This allows:\
\
```text id=\"j4t3v9\"\
Document\
 ↓\
Transaction\
Document\
 ↓\
Case\
Document\
 ↓\
Loan\
Document\
 ↓\
Card\
Document\
 ↓\
Account\
```\
\
---\
\
# 29.35 — EXAMPLE\
\
A transfer receipt:\
\
```text id=\"9r5qbl\"\
Document\
   │\
   ├── document_type = TRANSFER_RECEIPT\
   ├── customer_id = Customer A\
   └── relationship\
          │\
          └── transfer_id = TRX...\
```\
\
A complaint attachment:\
\
```text id=\"f5e5o5\"\
Document\
   │\
   ├── document_type = CASE_EVIDENCE\
   ├── customer_id = Customer A\
   └── case_id = WB-CASE...\
```\
\
---\
\
# 29.36 — DOCUMENT RETENTION\
\
Create:\
\
```text id=\"3g5k5g\"\
supabase/migrations/099_document_retention.sql\
```\
\
```sql id=\"w1x9s7\"\
create table public.document_retention_policies (\
  id uuid primary key default gen_random_uuid(),\
\
  code text not null unique,\
\
  document_type text not null,\
\
  retention_days integer,\
\
  action_after_retention text not null,\
\
  legal_hold_supported boolean not null default true,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Possible actions:\
\
```text id=\"n0t7ds\"\
ARCHIVE\
DELETE\
ANONYMIZE\
REVIEW\
```\
\
The actual periods must be configured according to the applicable legal, regulatory, contractual, and operational requirements for the bank's jurisdiction.\
\
---\
\
# 29.37 — LEGAL HOLD\
\
Some documents must not be deleted even if ordinary retention would expire.\
\
Create:\
\
```text id=\"f4f1yx\"\
supabase/migrations/100_document_legal_holds.sql\
```\
\
```sql id=\"3c3h2a\"\
create table public.document_legal_holds (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  reason text not null,\
\
  placed_by uuid not null,\
\
  placed_at timestamptz not null default now(),\
\
  released_by uuid,\
  released_at timestamptz\
);\
```\
\
Retention worker must check:\
\
```text id=\"zcb9jw\"\
retention expired?\
       ↓\
legal hold?\
   ┌───┴───┐\
  YES      NO\
   │        │\
KEEP      archive/delete\
```\
\
---\
\
# 29.38 — CUSTOMER DELETION REQUESTS\
\
Do not immediately delete documents when a customer requests account deletion.\
\
Financial/legal obligations may require records to be retained.\
\
Instead:\
\
```text id=\"l7q3qp\"\
Deletion request\
       ↓\
Data classification\
       ↓\
Retention policy\
       ↓\
Legal hold\
       ↓\
Required records?\
       ↓\
Controlled disposition\
```\
\
This belongs in the broader privacy/compliance architecture.\
\
---\
\
# 29.39 — ENCRYPTION\
\
Sensitive document storage should support encryption at rest.\
\
Architecture:\
\
```text id=\"x1s7tm\"\
Application\
    ↓\
Encrypted transport\
    ↓\
Object storage\
    ↓\
Encryption at rest\
```\
\
For especially sensitive environments, consider application-level envelope encryption where appropriate.\
\
Key management should be separate from the application database.\
\
Never store encryption master keys in source code.\
\
---\
\
# 29.40 — DOCUMENT INTEGRITY\
\
Use checksums.\
\
For example:\
\
```text id=\"b0z0y7\"\
SHA-256(file)\
```\
\
Store:\
\
```text id=\"2j3q7r\"\
checksum\
```\
\
Then verify:\
\
```text id=\"sybq0v\"\
uploaded checksum\
       ↓\
expected checksum\
       ↓\
MATCH?\
```\
\
This helps detect corruption or unexpected modification.\
\
---\
\
# 29.41 — OCR\
\
For supported documents:\
\
```text id=\"zj7e6y\"\
KYC Document\
   ↓\
OCR\
   ↓\
Extracted fields\
```\
\
Possible extracted data:\
\
```text id=\"p7j0x2\"\
document number\
name\
date of birth\
expiry date\
address\
```\
\
But OCR output must be treated as **untrusted extracted data**, not automatically as authoritative customer information.\
\
For example:\
\
```text id=\"ly5kzv\"\
OCR says:\
John Smith\
\
Customer record:\
John Smyth\
```\
\
That should trigger verification, not silent replacement.\
\
---\
\
# 29.42 — OCR RESULTS\
\
Create:\
\
```text id=\"yy2d9o\"\
supabase/migrations/101_document_ocr.sql\
```\
\
```sql id=\"v3g5x8\"\
create table public.document_ocr_results (\
  id uuid primary key default gen_random_uuid(),\
\
  document_version_id uuid not null\
    references public.document_versions(id),\
\
  provider text not null,\
\
  status text not null,\
\
  extracted_text text,\
\
  extracted_fields jsonb,\
\
  confidence jsonb,\
\
  processed_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Do not expose raw OCR output to every support employee.\
\
---\
\
# 29.43 — DIGITAL SIGNATURES\
\
Future-ready structure:\
\
```text id=\"e4v0m7\"\
Document\
   ↓\
Signature Request\
   ↓\
Customer Authentication\
   ↓\
Consent\
   ↓\
Signature\
   ↓\
Signed Document Version\
   ↓\
Audit\
```\
\
Create:\
\
```text id=\"q5p6ux\"\
src/features/documents/signatures/\
├── actions/\
├── services/\
├── queries/\
├── schemas/\
└── types/\
```\
\
---\
\
# 29.44 — SIGNATURE DATABASE\
\
```text id=\"a4h9qy\"\
supabase/migrations/102_document_signatures.sql\
```\
\
```sql id=\"6h6m1d\"\
create table public.document_signature_requests (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  signer_customer_id uuid,\
\
  status text not null,\
\
  requested_at timestamptz not null default now(),\
  signed_at timestamptz,\
\
  authentication_method text,\
\
  provider text,\
  provider_reference text\
);\
```\
\
Possible status:\
\
```text id=\"s4g4j6\"\
REQUESTED\
PENDING\
AUTHENTICATED\
SIGNED\
DECLINED\
EXPIRED\
CANCELLED\
```\
\
---\
\
# 29.45 — IMPORTANT SIGNATURE RULE\
\
A checkbox:\
\
```text id=\"x8g9px\"\
\"I agree\"\
```\
\
should not automatically be treated as a legally sufficient signature in every jurisdiction.\
\
The implementation must support the applicable electronic-signature requirements and provider controls.\
\
---\
\
# 29.46 — DOCUMENT SHARING\
\
Customers may sometimes need to share a document.\
\
Do not make it public.\
\
Instead:\
\
```text id=\"8b0v3g\"\
Customer\
 ↓\
Create secure share\
 ↓\
Short-lived token\
 ↓\
Optional password / authentication\
 ↓\
Expiration\
 ↓\
Access\
 ↓\
Audit\
```\
\
Create:\
\
```text id=\"3t6p0d\"\
supabase/migrations/103_document_shares.sql\
```\
\
```sql id=\"l5k6pq\"\
create table public.document_shares (\
  id uuid primary key default gen_random_uuid(),\
\
  document_id uuid not null\
    references public.documents(id),\
\
  created_by uuid not null,\
\
  token_hash text not null,\
\
  expires_at timestamptz not null,\
\
  max_access_count integer,\
\
  access_count integer not null default 0,\
\
  revoked_at timestamptz,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Store a hash of the share token rather than the raw token where possible.\
\
---\
\
# 29.47 — SHARE SECURITY\
\
A share should support:\
\
```text id=\"j2b6tm\"\
expiration\
revocation\
access limits\
authentication\
audit\
IP/device logging where appropriate\
```\
\
Example:\
\
```text id=\"o9r8e3\"\
Share created\
 ↓\
Expires in 30 minutes\
 ↓\
Recipient accesses\
 ↓\
Access logged\
 ↓\
Share expires\
```\
\
---\
\
# 29.48 — ADMIN DOCUMENT CENTER\
\
Create:\
\
```text id=\"e0e3u8\"\
src/app/admin/documents/\
├── page.tsx\
├── [documentId]/\
├── pending/\
├── quarantine/\
├── retention/\
├── templates/\
├── signatures/\
├── access/\
└── reports/\
```\
\
Admin dashboard:\
\
```text id=\"a1h7my\"\
Documents\
\
Available             12,843\
Processing                32\
Pending scan               8\
Quarantined                2\
Expiring soon             17\
Legal hold                11\
```\
\
---\
\
# 29.49 — QUARANTINE ADMIN PAGE\
\
Highly restricted.\
\
```text id=\"z3q6ef\"\
Document Security Queue\
\
Document\
Customer\
Upload Time\
Scanner\
Result\
Action\
```\
\
Staff should not be able to download potentially malicious files merely because they have access to the quarantine queue.\
\
---\
\
# 29.50 — DOCUMENT ADMIN PERMISSIONS\
\
Add:\
\
```text id=\"w4k6xn\"\
documents.read\
documents.upload\
documents.download\
documents.archive\
documents.restore\
documents.delete\
documents.manage_templates\
documents.manage_retention\
documents.read_sensitive\
documents.read_access_logs\
documents.manage_legal_holds\
documents.manage_signatures\
documents.export\
```\
\
---\
\
# 29.51 — RLS\
\
Customer:\
\
```text id=\"g6x5q2\"\
documents:\
  own documents only\
\
document_versions:\
  versions belonging to own documents\
\
document_access_events:\
  normally not directly exposed\
\
document_shares:\
  own shares only\
```\
\
Staff:\
\
```text id=\"d0d4x9\"\
access according to:\
\
permission\
+\
customer relationship\
+\
document classification\
+\
department\
+\
case assignment\
```\
\
---\
\
# 29.52 — PRIVATE BUCKET POLICY\
\
The frontend should never rely on:\
\
```text id=\"qj9s3x\"\
public bucket URL\
```\
\
Instead:\
\
```text id=\"o9q8p6\"\
Frontend\
 ↓\
API\
 ↓\
authorization\
 ↓\
private storage\
```\
\
This is especially important for:\
\
- passports\
- identity cards\
- statements\
- loan contracts\
- case evidence\
- tax documents\
- investment records\
\
---\
\
# 29.53 — DOCUMENT ACCESS AUDIT\
\
Suppose a staff member opens a customer's identity document.\
\
Create:\
\
```text id=\"i7x4h5\"\
DOCUMENT_VIEWED\
```\
\
with:\
\
```text id=\"5g8b5r\"\
actor\
document\
customer\
timestamp\
purpose\
IP\
user agent\
```\
\
If downloaded:\
\
```text id=\"u4y8zp\"\
DOCUMENT_DOWNLOADED\
```\
\
This gives security teams visibility into sensitive-data access.\
\
---\
\
# 29.54 — PURPOSE-BASED ACCESS\
\
For highly restricted documents, consider requiring a purpose.\
\
Example:\
\
```text id=\"n7f4az\"\
Why are you accessing this document?\
\
[ KYC REVIEW ]\
[ CUSTOMER SUPPORT ]\
[ FRAUD INVESTIGATION ]\
[ COMPLIANCE ]\
[ OTHER ]\
```\
\
Then record:\
\
```text id=\"u6x5wb\"\
purpose_code = KYC_REVIEW\
```\
\
This helps with internal accountability.\
\
---\
\
# 29.55 — DOCUMENT WORKER\
\
Create:\
\
```text id=\"k7j2qf\"\
src/server/workers/document-worker.ts\
```\
\
Responsibilities:\
\
```text id=\"6s0rj0\"\
scan files\
process OCR\
generate previews\
generate PDFs\
calculate checksums\
update status\
apply retention rules\
generate notifications\
```\
\
Use job leasing so multiple workers do not process the same document.\
\
---\
\
# 29.56 — DOCUMENT STATE MACHINE\
\
```text id=\"7s8z8v\"\
PENDING_UPLOAD\
      ↓\
UPLOADING\
      ↓\
UPLOADED\
      ↓\
SCANNING\
      ├── THREAT → QUARANTINED\
      │\
      └── SAFE\
           ↓\
       PROCESSING\
           ↓\
       AVAILABLE\
           ↓\
       ARCHIVED\
           ↓\
       EXPIRED\
```\
\
Deletion should be a controlled disposition, not an arbitrary UI action.\
\
---\
\
# 29.57 — DOCUMENT API\
\
Customer:\
\
```text id=\"o5f3xb\"\
src/app/api/documents/\
├── route.ts\
├── [documentId]/\
│   ├── route.ts\
│   ├── upload-url/\
│   │   └── route.ts\
│   ├── finalize/\
│   │   └── route.ts\
│   ├── download/\
│   │   └── route.ts\
│   ├── versions/\
│   │   └── route.ts\
│   └── share/\
│       └── route.ts\
```\
\
Admin:\
\
```text id=\"9y6wq4\"\
src/app/api/admin/documents/\
├── route.ts\
├── [documentId]/\
│   ├── route.ts\
│   ├── quarantine/\
│   ├── archive/\
│   ├── restore/\
│   ├── access-log/\
│   └── retention/\
```\
\
---\
\
# 29.58 — DOCUMENT SERVICE\
\
```ts id=\"t9x1f7\"\
export interface DocumentService {\
  createDocument(\
    input: CreateDocumentInput\
  ): Promise\u003cDocument\u003e;\
\
  createUploadAuthorization(\
    documentId: string,\
    actor: DocumentActor\
  ): Promise\u003cUploadAuthorization\u003e;\
\
  finalizeUpload(\
    documentId: string,\
    actor: DocumentActor\
  ): Promise\u003cDocument\u003e;\
\
  getDownloadAuthorization(\
    documentId: string,\
    actor: DocumentActor\
  ): Promise\u003cDownloadAuthorization\u003e;\
\
  archiveDocument(\
    documentId: string,\
    actor: DocumentActor\
  ): Promise\u003cvoid\u003e;\
\
  createVersion(\
    documentId: string,\
    input: CreateDocumentVersionInput,\
    actor: DocumentActor\
  ): Promise\u003cDocumentVersion\u003e;\
}\
```\
\
---\
\
# 29.59 — DOCUMENT GENERATION SERVICE\
\
```ts id=\"7t8j0y\"\
export interface DocumentGenerationService {\
  generateStatement(\
    input: GenerateStatementInput\
  ): Promise\u003cDocument\u003e;\
\
  generateReceipt(\
    input: GenerateReceiptInput\
  ): Promise\u003cDocument\u003e;\
\
  generateLoanAgreement(\
    input: GenerateLoanAgreementInput\
  ): Promise\u003cDocument\u003e;\
\
  generateTaxStatement(\
    input: GenerateTaxStatementInput\
  ): Promise\u003cDocument\u003e;\
}\
```\
\
---\
\
# 29.60 — GENERATION IDEMPOTENCY\
\
A scheduled statement worker must not create:\
\
```text id=\"n9e5dr\"\
September statement\
September statement\
September statement\
September statement\
```\
\
Use a deterministic business key.\
\
For example:\
\
```text id=\"u3f0cs\"\
account_id\
+\
period_start\
+\
period_end\
+\
statement_type\
+\
template_version\
```\
\
with appropriate uniqueness constraints.\
\
---\
\
# 29.61 — DOCUMENT NOTIFICATIONS\
\
After a statement is available:\
\
```text id=\"z3s6m4\"\
Statement generated\
       ↓\
Document available\
       ↓\
Outbox\
       ↓\
Notification service\
       ↓\
Customer\
```\
\
Notification:\
\
\u003e Your monthly statement is now available in your document center.\
\
Do not attach sensitive documents directly to ordinary email unless the security architecture explicitly supports it.\
\
Prefer:\
\
```text id=\"y1g8h9\"\
notification\
 ↓\
authenticated document center\
```\
\
---\
\
# 29.62 — DOCUMENT + EMAIL\
\
Instead of:\
\
```text id=\"l2m6q5\"\
Email attachment:\
customer-bank-statement.pdf\
```\
\
prefer:\
\
```text id=\"t9c7v2\"\
Email\
 ↓\
Your statement is ready\
 ↓\
Sign in to World Bank\
 ↓\
Document Center\
```\
\
This reduces exposure through email forwarding and mailbox compromise.\
\
---\
\
# 29.63 — DOCUMENT + CASE MANAGEMENT\
\

