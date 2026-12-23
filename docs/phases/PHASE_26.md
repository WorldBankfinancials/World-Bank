# PHASE 26 — STATEMENTS + TRANSACTION HISTORY + RECEIPTS + DOCUMENTS

PHASE 26 — STATEMENTS + TRANSACTION HISTORY + RECEIPTS + DOCUMENTS\
\
This phase builds the customer-facing financial history layer on top of the ledger, transactions, accounts, and cash operations already designed.\
\
The key architectural distinction is:\
\
```text\
LEDGER\
  ↓\
Financial source of truth\
\
TRANSACTION DOMAIN\
  ↓\
Business transaction lifecycle\
\
STATEMENT/RECEIPT\
  ↓\
Customer-facing representation\
```\
\
A statement or receipt must **never become the source of truth for money**.\
\
---\
\
# 26.1 — STATEMENT ARCHITECTURE\
\
The complete flow is:\
\
```text\
Ledger Journals\
      │\
      ▼\
Transaction Records\
      │\
      ▼\
Transaction Presentation\
      │\
      ├───────────────┐\
      ▼               ▼\
Transaction History   Statements\
      │               │\
      ▼               ▼\
Receipt              PDF/Document\
      │               │\
      └───────┬───────┘\
              ▼\
       Secure Document Store\
              │\
              ▼\
       Customer Download\
```\
\
There should be separate concepts for:\
\
- transaction\
- ledger journal\
- customer statement\
- receipt\
- document\
- document version\
- generated statement period\
\
---\
\
# 26.2 — FEATURE STRUCTURE\
\
Create:\
\
```text\
src/features/statements/\
├── components/\
│   ├── statement-list.tsx\
│   ├── statement-card.tsx\
│   ├── statement-details.tsx\
│   ├── transaction-list.tsx\
│   ├── transaction-row.tsx\
│   ├── transaction-details.tsx\
│   ├── transaction-filters.tsx\
│   ├── transaction-search.tsx\
│   ├── receipt-view.tsx\
│   ├── statement-download.tsx\
│   └── document-list.tsx\
│\
├── actions/\
│   ├── generate-statement.ts\
│   ├── generate-receipt.ts\
│   ├── download-statement.ts\
│   └── request-statement.ts\
│\
├── queries/\
│   ├── get-statement.ts\
│   ├── list-statements.ts\
│   ├── get-transactions.ts\
│   ├── get-transaction.ts\
│   ├── get-receipt.ts\
│   └── list-documents.ts\
│\
├── services/\
│   ├── statement-service.ts\
│   ├── transaction-history-service.ts\
│   ├── receipt-service.ts\
│   ├── document-service.ts\
│   └── statement-renderer.ts\
│\
├── repositories/\
│   ├── statement-repository.ts\
│   ├── transaction-history-repository.ts\
│   └── document-repository.ts\
│\
├── workflows/\
│   ├── generate-statement.ts\
│   ├── generate-receipt.ts\
│   └── publish-statement.ts\
│\
├── schemas/\
│   ├── statement-schema.ts\
│   ├── transaction-filter-schema.ts\
│   └── document-schema.ts\
│\
└── types/\
    ├── statement.ts\
    ├── transaction-history.ts\
    ├── receipt.ts\
    └── document.ts\
```\
\
---\
\
# 26.3 — STATEMENT STATES\
\
Statements need their own lifecycle.\
\
```ts\
export type StatementStatus =\
  | \"GENERATING\"\
  | \"GENERATED\"\
  | \"PUBLISHED\"\
  | \"SUPERSEDED\"\
  | \"FAILED\";\
```\
\
Typical flow:\
\
```text\
GENERATING\
    ↓\
GENERATED\
    ↓\
PUBLISHED\
```\
\
If a corrected statement is required:\
\
```text\
PUBLISHED\
    ↓\
SUPERSEDED\
    ↓\
new statement version\
```\
\
Do not modify a previously issued statement in place.\
\
---\
\
# 26.4 — STATEMENT DATABASE\
\
Create:\
\
```text\
supabase/migrations/067_statements.sql\
```\
\
```sql\
create type public.statement_status as enum (\
    'GENERATING',\
    'GENERATED',\
    'PUBLISHED',\
    'SUPERSEDED',\
    'FAILED'\
);\
\
create table if not exists public.account_statements (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    account_id uuid not null\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    statement_number text not null unique,\
\
    statement_version integer not null\
        default 1,\
\
    period_start timestamptz not null,\
\
    period_end timestamptz not null,\
\
    opening_balance numeric(20,4) not null,\
\
    closing_balance numeric(20,4) not null,\
\
    total_credits numeric(20,4) not null\
        default 0,\
\
    total_debits numeric(20,4) not null\
        default 0,\
\
    transaction_count integer not null\
        default 0,\
\
    currency char(3) not null,\
\
    status public.statement_status not null\
        default 'GENERATING',\
\
    document_id uuid,\
\
    generated_at timestamptz,\
\
    published_at timestamptz,\
\
    superseded_at timestamptz,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    check (period_end \u003e period_start),\
\
    unique (\
        account_id,\
        period_start,\
        period_end,\
        statement_version\
    )\
);\
\
create index account_statements_account_idx\
on public.account_statements(account_id);\
\
create index account_statements_customer_idx\
on public.account_statements(customer_id);\
\
create index account_statements_period_idx\
on public.account_statements(period_start, period_end);\
\
create index account_statements_status_idx\
on public.account_statements(status);\
```\
\
---\
\
# 26.5 — STATEMENT NUMBERING\
\
Never use a database UUID as the customer-facing statement number.\
\
Use something like:\
\
```text\
WB-STM-2026-000001\
WB-STM-2026-000002\
```\
\
The exact format can be configurable.\
\
Create:\
\
```text\
src/services/statements/statement-number-service.ts\
```\
\
```ts\
export interface StatementNumberService {\
  nextStatementNumber(): Promise\u003cstring\u003e;\
}\
```\
\
Statement numbers must be generated atomically.\
\
Do not implement:\
\
```ts\
const next = currentNumber + 1;\
```\
\
in application memory.\
\
Two concurrent requests could generate the same number.\
\
---\
\
# 26.6 — TRANSACTION HISTORY\
\
Customers need a normalized financial timeline.\
\
Example:\
\
```text\
22 Sep 2026\
────────────────────────────\
Cash Deposit\
+ ₦250,000\
Completed\
\
22 Sep 2026\
────────────────────────────\
Transfer to John\
- ₦50,000\
Completed\
\
21 Sep 2026\
────────────────────────────\
Card Purchase\
- ₦15,000\
Completed\
```\
\
The transaction history should combine different transaction sources without changing their underlying records.\
\
---\
\
# 26.7 — TRANSACTION HISTORY VIEW MODEL\
\
Create:\
\
```text\
src/domain/transactions/transaction-history.ts\
```\
\
```ts\
export type TransactionHistoryItem = {\
  id: string;\
  accountId: string;\
\
  reference: string;\
\
  type:\
    | \"TRANSFER\"\
    | \"PAYMENT\"\
    | \"CARD\"\
    | \"CASH_DEPOSIT\"\
    | \"CASH_WITHDRAWAL\"\
    | \"FEE\"\
    | \"INTEREST\"\
    | \"REFUND\"\
    | \"REVERSAL\"\
    | \"ADJUSTMENT\";\
\
  direction: \"CREDIT\" | \"DEBIT\";\
\
  status:\
    | \"PENDING\"\
    | \"PROCESSING\"\
    | \"COMPLETED\"\
    | \"FAILED\"\
    | \"CANCELLED\"\
    | \"REVERSED\";\
\
  amount: {\
    value: string;\
    currency: string;\
  };\
\
  description: string;\
\
  counterparty?: {\
    name?: string;\
    accountMasked?: string;\
  };\
\
  occurredAt: string;\
\
  completedAt?: string;\
\
  availableAt?: string;\
\
  metadata?: Record\u003cstring, unknown\u003e;\
};\
```\
\
Use strings/decimal representations for monetary values.\
\
Do not use JavaScript floating-point numbers for financial arithmetic.\
\
---\
\
# 26.8 — TRANSACTION DETAILS\
\
A transaction detail screen should show:\
\
```text\
Transaction\
\
Status\
Completed\
\
Amount\
₦250,000.00\
\
Type\
Cash Deposit\
\
Account\
•••• 4821\
\
Reference\
WB-TXN-2026-00009281\
\
Date\
22 September 2026\
10:42 AM\
\
Description\
Cash deposit\
\
Branch\
...\
\
Receipt\
[View receipt]\
[Download receipt]\
```\
\
The customer should be able to distinguish:\
\
```text\
transaction reference\
```\
\
from:\
\
```text\
statement number\
```\
\
and:\
\
```text\
provider reference\
```\
\
These are different identifiers.\
\
---\
\
# 26.9 — TRANSACTION REFERENCES\
\
Use a stable internal transaction UUID.\
\
Then optionally generate a human-readable reference:\
\
```text\
WB-TXN-2026-00009281\
```\
\
Provider reference:\
\
```text\
PROVIDER-8A19D7...\
```\
\
Receipt number:\
\
```text\
WB-RCP-2026-000391\
```\
\
Statement:\
\
```text\
WB-STM-2026-000044\
```\
\
Do not use one identifier for all four purposes.\
\
---\
\
# 26.10 — RECEIPTS\
\
A receipt represents a completed or otherwise customer-visible financial event.\
\
Create:\
\
```text\
supabase/migrations/068_receipts.sql\
```\
\
```sql\
create type public.receipt_status as enum (\
    'GENERATING',\
    'READY',\
    'FAILED',\
    'VOIDED'\
);\
\
create table if not exists public.receipts (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    transaction_id uuid not null\
        references public.transactions(id)\
        on delete restrict,\
\
    receipt_number text not null unique,\
\
    status public.receipt_status not null\
        default 'GENERATING',\
\
    document_id uuid,\
\
    issued_at timestamptz,\
\
    voided_at timestamptz,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create unique index receipts_transaction_idx\
on public.receipts(transaction_id);\
```\
\
One transaction should not accidentally produce multiple official receipts because a customer repeatedly clicks **Download**.\
\
---\
\
# 26.11 — RECEIPT CONTENT\
\
A receipt may contain:\
\
```text\
WORLD BANK\
\
Transaction Receipt\
\
Receipt No:\
WB-RCP-2026-000391\
\
Transaction:\
WB-TXN-2026-00009281\
\
Date:\
22 September 2026\
\
Type:\
Cash Deposit\
\
Account:\
•••• 4821\
\
Amount:\
₦250,000.00\
\
Fee:\
₦0.00\
\
Total:\
₦250,000.00\
\
Status:\
COMPLETED\
```\
\
It can also contain a QR code or verification reference where appropriate.\
\
Do not put sensitive authentication data into receipts.\
\
---\
\
# 26.12 — RECEIPT VERIFICATION\
\
Add:\
\
```text\
src/app/verify/receipt/[receiptNumber]/page.tsx\
```\
\
A receipt can expose a limited verification page:\
\
```text\
Receipt verified\
\
Receipt:\
WB-RCP-2026-000391\
\
Transaction date:\
22 September 2026\
\
Amount:\
₦250,000.00\
\
Status:\
Completed\
```\
\
Do **not** expose:\
\
```text\
full account number\
customer address\
phone number\
email\
KYC information\
internal ledger identifiers\
```\
\
The public verification endpoint should return only intentionally public receipt information.\
\
---\
\
# 26.13 — DOCUMENT STORAGE\
\
Now introduce the document layer.\
\
```text\
src/features/documents/\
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
Document types:\
\
```ts\
export type DocumentType =\
  | \"ACCOUNT_STATEMENT\"\
  | \"TRANSACTION_RECEIPT\"\
  | \"TAX_DOCUMENT\"\
  | \"LOAN_DOCUMENT\"\
  | \"CARD_DOCUMENT\"\
  | \"DISCLOSURE\"\
  | \"CONTRACT\"\
  | \"CUSTOMER_UPLOADED\"\
  | \"OTHER\";\
```\
\
---\
\
# 26.14 — DOCUMENT TABLE\
\
Create:\
\
```text\
supabase/migrations/069_documents.sql\
```\
\
```sql\
create type public.document_status as enum (\
    'GENERATING',\
    'AVAILABLE',\
    'EXPIRED',\
    'REVOKED',\
    'DELETED'\
);\
\
create table if not exists public.documents (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid\
        references public.customers(id)\
        on delete restrict,\
\
    document_type public.document_type not null,\
\
    status public.document_status not null\
        default 'GENERATING',\
\
    file_name text not null,\
\
    mime_type text not null,\
\
    storage_bucket text not null,\
\
    storage_path text not null,\
\
    file_size bigint,\
\
    sha256_hash text,\
\
    version integer not null\
        default 1,\
\
    created_by uuid,\
\
    created_at timestamptz not null\
        default now(),\
\
    available_at timestamptz,\
\
    expires_at timestamptz,\
\
    revoked_at timestamptz\
);\
\
create index documents_customer_idx\
on public.documents(customer_id);\
\
create index documents_type_idx\
on public.documents(document_type);\
\
create index documents_status_idx\
on public.documents(status);\
\
create unique index documents_storage_path_idx\
on public.documents(storage_bucket, storage_path);\
```\
\
---\
\
# 26.15 — PRIVATE STORAGE\
\
Use a private storage bucket.\
\
For example:\
\
```text\
documents-private\
```\
\
Never expose:\
\
```text\
/storage/v1/object/public/...\
```\
\
for sensitive financial documents.\
\
Instead:\
\
```text\
Customer\
 ↓\
Authenticated request\
 ↓\
Authorization check\
 ↓\
Document lookup\
 ↓\
Private storage\
 ↓\
Short-lived signed URL\
```\
\
---\
\
# 26.16 — DOCUMENT PATHS\
\
Use structured paths:\
\
```text\
customers/{customerId}/statements/{statementId}/v1.pdf\
```\
\
Receipt:\
\
```text\
customers/{customerId}/receipts/{receiptId}/v1.pdf\
```\
\
Loan:\
\
```text\
customers/{customerId}/loans/{loanId}/{documentId}.pdf\
```\
\
Do not place sensitive data directly into filenames.\
\
Avoid:\
\
```text\
john-doe-1234567890-bank-statement.pdf\
```\
\
Prefer:\
\
```text\
documents/8c7f.../statement/41af.../v1.pdf\
```\
\
---\
\
# 26.17 — DOCUMENT HASHING\
\
When generating a document:\
\
```text\
PDF\
 ↓\
SHA-256\
 ↓\
document.sha256_hash\
```\
\
This gives the system a way to detect accidental content changes.\
\
Example:\
\
```ts\
import { createHash } from \"crypto\";\
\
export function sha256(buffer: Buffer): string {\
  return createHash(\"sha256\")\
    .update(buffer)\
    .digest(\"hex\");\
}\
```\
\
The hash is not encryption.\
\
It is an integrity fingerprint.\
\
---\
\
# 26.18 — STATEMENT GENERATION\
\
Statement generation:\
\
```text\
Request statement\
       ↓\
Validate account ownership\
       ↓\
Determine period\
       ↓\
Read authoritative transaction data\
       ↓\
Calculate opening balance\
       ↓\
Collect eligible transactions\
       ↓\
Calculate credits/debits\
       ↓\
Calculate closing balance\
       ↓\
Validate:\
opening + credits - debits = closing\
       ↓\
Create statement record\
       ↓\
Render PDF\
       ↓\
Hash PDF\
       ↓\
Upload private document\
       ↓\
Link document\
       ↓\
Publish statement\
       ↓\
Audit\
```\
\
---\
\
# 26.19 — STATEMENT BALANCE INVARIANT\
\
For a simple account:\
\
```text\
closing balance =\
opening balance\
+ credits\
- debits\
```\
\
Example:\
\
```text\
Opening balance      ₦1,000,000\
\
Credits:\
Cash deposit           ₦250,000\
Refund                  ₦50,000\
\
Debits:\
Transfer               ₦100,000\
Card purchase           ₦75,000\
\
Closing:\
₦1,125,000\
```\
\
The statement generator must verify this before publication.\
\
If it doesn't reconcile:\
\
```text\
STATEMENT_GENERATION_FAILED\
```\
\
Do not publish a mathematically inconsistent statement.\
\
---\
\
# 26.20 — PERIOD BOUNDARIES\
\
Statements must define exact time boundaries.\
\
Prefer:\
\
```text\
[start, end)\
```\
\
rather than ambiguous inclusive timestamps.\
\
For example:\
\
```text\
2026-09-01T00:00:00\
through\
2026-10-01T00:00:00\
```\
\
means:\
\
```text\
\u003e= September 1\
\u003c October 1\
```\
\
This prevents a transaction at exactly midnight from appearing in two statements.\
\
---\
\
# 26.21 — TIME ZONES\
\
Account statements should have an explicit presentation timezone.\
\
For example:\
\
```text\
account timezone:\
Africa/Lagos\
```\
\
while the database stores timestamps in UTC.\
\
Separate:\
\
```text\
storage timezone\
```\
\
from:\
\
```text\
customer display timezone\
```\
\
and:\
\
```text\
branch operating timezone\
```\
\
Never infer financial period boundaries from the browser's timezone.\
\
---\
\
# 26.22 — STATEMENT GENERATION SERVICE\
\
Create:\
\
```text\
src/services/statements/statement-service.ts\
```\
\
```ts\
export interface StatementService {\
  generateStatement(\
    accountId: string,\
    periodStart: Date,\
    periodEnd: Date\
  ): Promise\u003c{\
    statementId: string;\
    statementNumber: string;\
    documentId: string;\
  }\u003e;\
\
  getStatement(\
    statementId: string\
  ): Promise\u003cAccountStatement\u003e;\
\
  listStatements(\
    accountId: string\
  ): Promise\u003cAccountStatement[]\u003e;\
}\
```\
\
Implementation should use the repository layer rather than embedding large Supabase queries throughout the UI.\
\
---\
\
# 26.23 — TRANSACTION FILTERING\
\
Customer transaction history should support:\
\
```text\
Date range\
Transaction type\
Credit/debit\
Status\
Currency\
Amount range\
Search/reference\
Account\
```\
\
Example:\
\
```text\
Search:\
WB-TXN-2026\
\
Type:\
Transfers\
\
Direction:\
Debit\
\
Status:\
Completed\
\
Date:\
1 Sep → 22 Sep\
```\
\
---\
\
# 26.24 — PAGINATION\
\
Do not load thousands of transactions into the browser.\
\
Use cursor pagination.\
\
Prefer:\
\
```text\
GET /api/accounts/{accountId}/transactions?cursor=...\
```\
\
over:\
\
```text\
?page=1\u0026pageSize=10000\
```\
\
A stable cursor can use:\
\
```text\
occurred_at\
+\
id\
```\
\
For example:\
\
```text\
ORDER BY occurred_at DESC, id DESC\
```\
\
Then use both fields to continue from the previous page.\
\
---\
\
# 26.25 — TRANSACTION SEARCH\
\
Search should not use arbitrary unrestricted database text queries.\
\
Create controlled filters:\
\
```ts\
export type TransactionHistoryFilter = {\
  accountId: string;\
\
  from?: Date;\
  to?: Date;\
\
  type?: string;\
\
  status?: string;\
\
  direction?: \"CREDIT\" | \"DEBIT\";\
\
  minAmount?: string;\
  maxAmount?: string;\
\
  reference?: string;\
\
  limit: number;\
\
  cursor?: string;\
};\
```\
\
Validate all inputs server-side.\
\
---\
\
# 26.26 — CUSTOMER DASHBOARD ROUTES\
\
Add:\
\
```text\
src/app/dashboard/\
├── transactions/\
│   ├── page.tsx\
│   ├── loading.tsx\
│   ├── error.tsx\
│   └── [transactionId]/\
│       └── page.tsx\
│\
├── statements/\
│   ├── page.tsx\
│   └── [statementId]/\
│       └── page.tsx\
│\
└── documents/\
    ├── page.tsx\
    └── [documentId]/\
        └── page.tsx\
```\
\
---\
\
# 26.27 — API ROUTES\
\
Add:\
\
```text\
src/app/api/\
├── transactions/\
│   ├── route.ts\
│   └── [transactionId]/\
│       └── route.ts\
│\
├── statements/\
│   ├── route.ts\
│   ├── generate/\
│   │   └── route.ts\
│   └── [statementId]/\
│       ├── route.ts\
│       └── download/\
│           └── route.ts\
│\
├── receipts/\
│   └── [receiptId]/\
│       ├── route.ts\
│       └── download/\
│           └── route.ts\
│\
└── documents/\
    ├── route.ts\
    └── [documentId]/\
        ├── route.ts\
        └── download/\
            └── route.ts\
```\
\
---\
\
# 26.28 — SECURE DOWNLOAD FLOW\
\
When the customer presses:\
\
```text\
Download statement\
```\
\
the backend performs:\
\
```text\
Authenticate\
 ↓\
Identify customer\
 ↓\
Load document\
 ↓\
Verify ownership\
 ↓\
Verify document status\
 ↓\
Verify account relationship\
 ↓\
Generate short-lived signed URL\
 ↓\
Return URL\
```\
\
Never allow:\
\
```text\
/api/documents/download?path=../../some-other-file\
```\
\
or arbitrary storage paths supplied by the browser.\
\
---\
\
# 26.29 — DOCUMENT ACCESS CONTROL\
\
Create permissions:\
\
```text\
documents.read\
documents.download\
documents.generate\
documents.revoke\
documents.admin\
```\
\
Customer access:\
\
```text\
own documents only\
```\
\
Staff access:\
\
```text\
role + permission + legitimate business context\
```\
\
Auditors:\
\
```text\
read-only access\
```\
\
System workers:\
\
```text\
controlled service access\
```\
\
---\
\
# 26.30 — RLS\
\
Create:\
\
```text\
supabase/migrations/070_statement_rls.sql\
```\
\
Conceptually:\
\
```sql\
alter table public.account_statements enable row level security;\
\
create policy \"customers_read_own_statements\"\
on public.account_statements\
for select\
using (\
    customer_id = auth.uid()\
);\
```\
\
However, this assumes your authentication identity maps directly to `customers.id`.\
\
If your existing identity model uses a separate profile/customer mapping, use that mapping instead.\
\
The same principle applies to:\
\
```text\
documents\
receipts\
transaction history\
```\
\
Do not blindly use `auth.uid() = customer_id` if those are different identity domains.\
\
---\
\
# 26.31 — STATEMENT RLS PRINCIPLE\
\
A customer must never be able to retrieve another customer's statement by changing:\
\
```text\
statementId\
```\
\
from:\
\
```text\
abc\
```\
\
to:\
\
```text\
xyz\
```\
\
This is an IDOR vulnerability.\
\
The server must verify:\
\
```text\
statement.customer_id\
        =\
authenticated customer\
```\
\
before returning it.\
\
---\
\
# 26.32 — RECEIPT GENERATION\
\
Create:\
\
```text\
src/services/statements/receipt-service.ts\
```\
\
```ts\
export interface ReceiptService {\
  generateReceipt(\
    transactionId: string\
  ): Promise\u003c{\
    receiptId: string;\
    receiptNumber: string;\
    documentId: string;\
  }\u003e;\
\
  getReceipt(\
    receiptId: string\
  ): Promise\u003cTransactionReceipt\u003e;\
}\
```\
\
Receipt generation should be idempotent.\
\
If:\
\
```text\
transactionId = ABC\
```\
\
already has a receipt:\
\
```text\
return existing receipt\
```\
\
instead of generating another official receipt.\
\
---\
\
# 26.33 — PDF GENERATION\
\
Keep rendering separate from financial calculation.\
\
```text\
src/services/documents/\
├── pdf/\
│   ├── statement-pdf.ts\
│   ├── receipt-pdf.ts\
│   └── templates/\
│       ├── statement-template.ts\
│       └── receipt-template.ts\
```\
\
The PDF renderer receives already validated data:\
\
```ts\
type StatementRenderModel = {\
  bankName: string;\
  statementNumber: string;\
  customerName: string;\
  accountMasked: string;\
  currency: string;\
  periodStart: string;\
  periodEnd: string;\
  openingBalance: string;\
  closingBalance: string;\
  transactions: Array\u003c{\
    date: string;\
    description: string;\
    reference: string;\
    debit?: string;\
    credit?: string;\
    balance: string;\
  }\u003e;\
};\
```\
\
The renderer should not query the database or calculate balances.\
\
---\
\
# 26.34 — DOCUMENT VERSIONING\
\
Suppose a statement is generated:\
\
```text\
Statement\
Version 1\
```\
\
Later, a legitimate correction requires a new statement.\
\
Create:\
\
```text\
Version 2\
```\
\
Then:\
\
```text\
Version 1 → SUPERSEDED\
Version 2 → PUBLISHED\
```\
\
Do not overwrite the PDF in storage.\
\
---\
\
# 26.35 — IMMUTABILITY\
\
After publication:\
\
```text\
statement\
receipt\
financial transaction\
ledger journal\
```\
\
should be treated as immutable records.\
\
Correction mechanism:\
\
```text\
original\
   ↓\
new financial event\
   ↓\
new statement version\
```\
\
not:\
\
```text\
UPDATE old transaction amount\
```\
\
---\
\
# 26.36 — STATEMENT AUDIT EVENTS\
\
Add:\
\
```text\
STATEMENT_GENERATION_STARTED\
STATEMENT_GENERATED\
STATEMENT_PUBLISHED\
STATEMENT_SUPERSEDED\
\
RECEIPT_GENERATED\
RECEIPT_DOWNLOADED\
RECEIPT_VOIDED\
\
DOCUMENT_CREATED\
DOCUMENT_DOWNLOADED\
DOCUMENT_REVOKED\
DOCUMENT_EXPIRED\
```\
\
For sensitive downloads, record:\
\
```text\
actor\
customer\
document\
timestamp\
IP metadata where appropriate\
device/session reference where appropriate\
```\
\
Do not log the actual document contents.\
\
---\
\
# 26.37 — DOWNLOAD SECURITY\
\
For every sensitive document download:\
\
```text\
Authentication\
+\
Authorization\
+\
Document status\
+\
Ownership\
+\
Short-lived access\
+\
Audit event\
```\
\
Signed URLs should have a short expiration period.\
\
For example:\
\
```text\
60–300 seconds\
```\
\
depending on the deployment's operational requirements.\
\
---\
\
# 26.38 — STATEMENT WORKER\
\
Large statements should not necessarily be generated inside a normal request.\
\
Use:\
\
```text\
Request\
 ↓\
Create generation job\
 ↓\
Return GENERATING\
 ↓\
Worker\
 ↓\
Generate statement\
 ↓\
Generate PDF\
 ↓\
Upload\
 ↓\
Hash\
 ↓\
Link document\
 ↓\
Publish\
 ↓\
Notification\
```\
\
Job:\
\
```text\
src/server/workers/statement-worker.ts\
```\
\
This integrates with the existing jobs/outbox architecture.\
\
---\
\
# 26.39 — STATEMENT JOB IDEMPOTENCY\
\
A monthly statement should not accidentally generate five official statements because five worker instances processed the same job.\
\
Use:\
\
```text\
account\
+\
period_start\
+\
period_end\
+\
version\
```\
\
with appropriate database uniqueness.\
\
Workers should claim jobs using the existing leasing/locking approach.\
\
---\
\
# 26.40 — CUSTOMER STATEMENT SCREEN\
\
```text\
┌────────────────────────────────────────────┐\
│ Statements                                 │\
├────────────────────────────────────────────┤\
│ September 2026                             │\
│ ₦1,125,000 closing balance                 │\
│ [View] [Download PDF]                      │\
├────────────────────────────────────────────┤\
│ August 2026                                │\
│ ₦1,020,000 closing balance                 │\
│ [View] [Download PDF]                      │\
├────────────────────────────────────────────┤\
│ July 2026                                  │\
│ ₦980,000 closing balance                   │\
│ [View] [Download PDF]                      │\
└────────────────────────────────────────────┘\
```\
\
---\
\
# 26.41 — TRANSACTION SCREEN\
\
```text\
Transactions\
\
[ Search transactions... ]\
\
Filters\
Date     Type      Status      Direction\
\
────────────────────────────────────────────\
\
22 Sep\
Cash Deposit\
+₦250,000\
Completed\
\
22 Sep\
Transfer\
-₦50,000\
Completed\
\
21 Sep\
Card Purchase\
-₦15,000\
Completed\
\
20 Sep\
Refund\
+₦20,000\
Completed\
```\
\
---\
\
# 26.42 — TRANSACTION DETAIL\
\
```text\
Cash Deposit\
\
+ ₦250,000.00\
\
COMPLETED\
\
Reference\
WB-TXN-2026-00009281\
\
Account\
•••• 4821\
\
Date\
22 September 2026\
10:42 AM\
\
Description\
Cash deposit\
\
────────────────────\
\
Receipt\
[View receipt]\
\
[Download PDF]\
```\
\
---\
\
# 26.43 — CUSTOMER DOCUMENT CENTER\
\
```text\
Documents\
\
Statements\
Receipts\
Tax Documents\
Loan Documents\
Card Documents\
Other\
\
────────────────────────────\
\
September Statement\
PDF\
22 Sep 2026\
[Download]\
\
Cash Deposit Receipt\
PDF\
22 Sep 2026\
[Download]\
```\
\
---\
\
# 26.44 — ADMIN STATEMENT VIEW\
\
Add:\
\
```text\
src/app/admin/statements/\
├── page.tsx\
├── [statementId]/\
│   └── page.tsx\
├── generation/\
├── failed/\
├── superseded/\
└── reports/\
```\
\
Operations staff should be able to see:\
\
```text\
Statement number\
Account\
Customer\
Period\
Version\
Status\
Generation timestamp\
Document\
Validation status\
```\
\
But they should not have unrestricted ability to alter customer financial history.\
\
---\
\
# 26.45 — STATEMENT VALIDATION\
\
Before publication:\
\
```ts\
export function validateStatementTotals(input: {\
  opening: string;\
  credits: string;\
  debits: string;\
  closing: string;\
}): void {\
  /*\
   * Use Decimal/Money arithmetic.\
   *\
   * opening + credits - debits\
   * must equal closing.\
   */\
}\
```\
\
Additional checks:\
\
```text\
✓ account exists\
✓ account currency matches\
✓ period valid\
✓ no transaction outside period\
✓ no duplicate transaction\
✓ all completed transactions included\
✓ reversed transactions represented correctly\
✓ opening balance reconciles\
✓ closing balance reconciles\
✓ credits/debits reconcile\
```\
\
---\
\
# 26.46 — REVERSALS ON STATEMENTS\
\
Suppose:\
\
```text\
Original transfer:\
- ₦50,000\
```\
\
Later reversed:\
\
```text\
Reversal:\
+ ₦50,000\
```\
\
Do not erase the original transaction.\
\
Display:\
\
```text\
Transfer\
- ₦50,000\
Reversed\
\
Transfer Reversal\
+ ₦50,000\
Completed\
```\
\
This preserves the financial history.\
\
---\
\
# 26.47 — PENDING TRANSACTIONS\
\
A statement should generally distinguish completed/posted financial activity from pending activity according to the institution's accounting policy.\
\
For customer history:\
\
```text\
Pending Card Authorization\
- ₦20,000\
```\
\
may be shown separately from:\
\
```text\
Posted Card Transaction\
- ₦20,000\
```\
\
Do not treat a temporary authorization hold as an already-finalized ledger transaction.\
\
This connects directly to the card hold architecture from 
