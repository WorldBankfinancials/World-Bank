# PHASE 1

PHASE 1\
## Foundation, project setup, database core, authentication, RBAC, and security\
\
The first implementation layer should establish the infrastructure that every other banking feature will depend on.\
\
---\
\
# 1. Final project structure\
\
I would start the repository like this:\
\
```text\
world-bank/\
│\
├── src/\
│   │\
│   ├── app/\
│   │   ├── (public)/\
│   │   ├── (auth)/\
│   │   ├── onboarding/\
│   │   ├── dashboard/\
│   │   ├── admin/\
│   │   ├── api/\
│   │   ├── layout.tsx\
│   │   ├── globals.css\
│   │   ├── error.tsx\
│   │   ├── loading.tsx\
│   │   └── not-found.tsx\
│   │\
│   ├── components/\
│   │   ├── ui/\
│   │   ├── forms/\
│   │   ├── tables/\
│   │   ├── charts/\
│   │   ├── banking/\
│   │   ├── navigation/\
│   │   ├── feedback/\
│   │   └── security/\
│   │\
│   ├── features/\
│   │   ├── auth/\
│   │   ├── onboarding/\
│   │   ├── customers/\
│   │   ├── accounts/\
│   │   ├── wallets/\
│   │   ├── transactions/\
│   │   ├── ledger/\
│   │   ├── transfers/\
│   │   ├── payments/\
│   │   ├── beneficiaries/\
│   │   ├── cards/\
│   │   ├── deposits/\
│   │   ├── withdrawals/\
│   │   ├── cash/\
│   │   ├── savings/\
│   │   ├── loans/\
│   │   ├── investments/\
│   │   ├── KYC/\
│   │   ├── AML/\
│   │   ├── fraud/\
│   │   ├── risk/\
│   │   ├── disputes/\
│   │   ├── reconciliation/\
│   │   ├── settlement/\
│   │   ├── notifications/\
│   │   ├── statements/\
│   │   ├── documents/\
│   │   ├── support/\
│   │   ├── audit/\
│   │   ├── reporting/\
│   │   ├── administration/\
│   │   ├── security/\
│   │   ├── integrations/\
│   │   └── system/\
│   │\
│   ├── application/\
│   │   ├── auth/\
│   │   ├── customers/\
│   │   ├── accounts/\
│   │   ├── wallets/\
│   │   ├── transfers/\
│   │   ├── payments/\
│   │   ├── cards/\
│   │   ├── loans/\
│   │   ├── investments/\
│   │   ├── audit/\
│   │   ├── reconciliation/\
│   │   └── ...\
│   │\
│   ├── domain/\
│   │   ├── accounts/\
│   │   ├── wallets/\
│   │   ├── ledger/\
│   │   ├── transactions/\
│   │   ├── transfers/\
│   │   ├── payments/\
│   │   ├── cards/\
│   │   ├── loans/\
│   │   ├── fraud/\
│   │   └── ...\
│   │\
│   ├── services/\
│   ├── repositories/\
│   ├── integrations/\
│   ├── server/\
│   ├── security/\
│   ├── schemas/\
│   ├── types/\
│   ├── hooks/\
│   ├── lib/\
│   ├── config/\
│   ├── constants/\
│   ├── utils/\
│   └── styles/\
│\
├── supabase/\
│   ├── migrations/\
│   ├── schemas/\
│   ├── functions/\
│   ├── tests/\
│   ├── seed.sql\
│   └── config.toml\
│\
├── tests/\
│   ├── unit/\
│   ├── integration/\
│   ├── e2e/\
│   ├── security/\
│   └── fixtures/\
│\
├── scripts/\
├── docs/\
├── public/\
│\
├── .env.example\
├── .gitignore\
├── package.json\
├── tsconfig.json\
├── next.config.ts\
├── eslint.config.mjs\
├── prettier.config.mjs\
└── README.md\
```\
\
---\
\
# 2. Install the foundation\
\
The application needs these major categories:\
\
```text\
Next.js\
React\
TypeScript\
Supabase\
Zod\
React Hook Form\
Tailwind CSS\
UI component system\
date/time utilities\
logging\
testing\
```\
\
The important distinction is:\
\
```text\
UI\
 ↓\
Feature\
 ↓\
Application Use Case\
 ↓\
Domain\
 ↓\
Repository\
 ↓\
Supabase/Postgres\
```\
\
Not:\
\
```text\
UI\
 ↓\
Supabase table directly\
```\
\
That separation becomes extremely important once money movement is introduced.\
\
---\
\
# 3. Environment configuration\
\
Create:\
\
```text\
.env.example\
```\
\
```env\
NEXT_PUBLIC_SUPABASE_URL=\
NEXT_PUBLIC_SUPABASE_ANON_KEY=\
\
SUPABASE_SERVICE_ROLE_KEY=\
\
NEXT_PUBLIC_APP_URL=http://localhost:3000\
\
APP_ENV=development\
\
LOG_LEVEL=info\
\
SESSION_COOKIE_NAME=world_bank_session\
\
ENCRYPTION_KEY=\
\
AUDIT_SIGNING_KEY=\
\
WEBHOOK_SECRET=\
```\
\
The service-role key is **server-only**.\
\
It must never be placed in:\
\
```text\
NEXT_PUBLIC_*\
```\
\
and must never be imported into client components.\
\
---\
\
# 4. Supabase client architecture\
\
Create:\
\
```text\
src/lib/supabase/\
├── browser.ts\
├── server.ts\
├── admin.ts\
└── types.ts\
```\
\
### Browser client\
\
```ts\
// src/lib/supabase/browser.ts\
\
import { createBrowserClient } from \"@supabase/ssr\";\
\
export function createSupabaseBrowserClient() {\
  return createBrowserClient(\
    process.env.NEXT_PUBLIC_SUPABASE_URL!,\
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!\
  );\
}\
```\
\
---\
\
### Server client\
\
```ts\
// src/lib/supabase/server.ts\
\
import { createServerClient } from \"@supabase/ssr\";\
import { cookies } from \"next/headers\";\
\
export async function createSupabaseServerClient() {\
  const cookieStore = await cookies();\
\
  return createServerClient(\
    process.env.NEXT_PUBLIC_SUPABASE_URL!,\
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,\
    {\
      cookies: {\
        getAll() {\
          return cookieStore.getAll();\
        },\
\
        setAll(cookiesToSet) {\
          try {\
            cookiesToSet.forEach(({ name, value, options }) =\u003e {\
              cookieStore.set(name, value, options);\
            });\
          } catch {\
            // Server component may not allow cookie mutation.\
          }\
        },\
      },\
    }\
  );\
}\
```\
\
---\
\
# 5. Privileged server client\
\
```ts\
// src/lib/supabase/admin.ts\
\
import { createClient } from \"@supabase/supabase-js\";\
\
export function createSupabaseAdminClient() {\
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;\
\
  if (!serviceRoleKey) {\
    throw new Error(\
      \"SUPABASE_SERVICE_ROLE_KEY is not configured\"\
    );\
  }\
\
  return createClient(\
    process.env.NEXT_PUBLIC_SUPABASE_URL!,\
    serviceRoleKey,\
    {\
      auth: {\
        autoRefreshToken: false,\
        persistSession: false,\
      },\
    }\
  );\
}\
```\
\
And enforce:\
\
```text\
src/lib/supabase/admin.ts\
        ↓\
SERVER ONLY\
```\
\
It should never be imported by:\
\
```text\
\"use client\"\
```\
\
components.\
\
---\
\
# 6. Database foundation\
\
Now we establish the database in layers.\
\
```text\
supabase/schemas/\
```\
\
Start with:\
\
```text\
00_extensions.sql\
01_identity.sql\
02_customers.sql\
03_staff.sql\
04_roles_permissions.sql\
```\
\
Then:\
\
```text\
10_products.sql\
20_accounts.sql\
30_wallets.sql\
40_ledger.sql\
50_transactions.sql\
...\
```\
\
The numbering is intentional.\
\
It makes the dependency structure easier to understand.\
\
---\
\
# 7. Extensions\
\
```sql\
-- supabase/schemas/00_extensions.sql\
\
create extension if not exists pgcrypto;\
\
create extension if not exists citext;\
```\
\
Depending on the final design, additional extensions can be introduced later.\
\
---\
\
# 8. Identity foundation\
\
We need to distinguish:\
\
```text\
Supabase Auth identity\
        ↓\
application profile\
        ↓\
customer\
```\
\
These are not necessarily the same concept.\
\
Create:\
\
```sql\
create table public.profiles (\
    id uuid primary key references auth.users(id) on delete cascade,\
\
    email citext,\
    first_name text,\
    last_name text,\
\
    phone text,\
\
    avatar_url text,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 9. Customers\
\
```sql\
create table public.customers (\
    id uuid primary key default gen_random_uuid(),\
\
    profile_id uuid not null\
        references public.profiles(id),\
\
    customer_number text not null unique,\
\
    customer_type text not null default 'individual',\
\
    status text not null default 'pending',\
\
    kyc_status text not null default 'pending',\
\
    risk_level text not null default 'unknown',\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
Possible customer statuses:\
\
```text\
pending\
active\
restricted\
suspended\
closed\
```\
\
Possible KYC states:\
\
```text\
pending\
in_review\
verified\
rejected\
expired\
```\
\
---\
\
# 10. Customer addresses\
\
```sql\
create table public.customer_addresses (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete cascade,\
\
    address_type text not null,\
\
    address_line_1 text,\
    address_line_2 text,\
\
    city text,\
    state text,\
    postal_code text,\
\
    country_code text not null,\
\
    is_primary boolean not null default false,\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 11. Customer contacts\
\
```sql\
create table public.customer_contacts (\
    id uuid primary key default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete cascade,\
\
    contact_type text not null,\
\
    value text not null,\
\
    is_primary boolean not null default false,\
\
    verified_at timestamptz,\
\
    created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 12. Staff\
\
The customer and bank employee models should remain separate.\
\
```sql\
create table public.staff (\
    id uuid primary key default gen_random_uuid(),\
\
    profile_id uuid\
        references public.profiles(id),\
\
    staff_number text not null unique,\
\
    status text not null default 'active',\
\
    department text,\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
---\
\
# 13. RBAC\
\
Now we establish the authorization system.\
\
```sql\
create table public.roles (\
    id uuid primary key default gen_random_uuid(),\
\
    name text not null unique,\
\
    description text,\
\
    is_system_role boolean not null default false,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Permissions:\
\
```sql\
create table public.permissions (\
    id uuid primary key default gen_random_uuid(),\
\
    resource text not null,\
\
    action text not null,\
\
    description text,\
\
    unique(resource, action)\
);\
```\
\
Role permissions:\
\
```sql\
create table public.role_permissions (\
    role_id uuid not null\
        references public.roles(id)\
        on delete cascade,\
\
    permission_id uuid not null\
        references public.permissions(id)\
        on delete cascade,\
\
    primary key (role_id, permission_id)\
);\
```\
\
Staff roles:\
\
```sql\
create table public.staff_roles (\
    staff_id uuid not null\
        references public.staff(id)\
        on delete cascade,\
\
    role_id uuid not null\
        references public.roles(id)\
        on delete cascade,\
\
    assigned_at timestamptz not null default now(),\
\
    assigned_by uuid,\
\
    primary key (staff_id, role_id)\
);\
```\
\
---\
\
# 14. Initial system roles\
\
The architecture already has the following roles:\
\
```text\
super_admin\
bank_admin\
operations_admin\
finance_admin\
compliance_officer\
kyc_officer\
fraud_analyst\
transaction_reviewer\
customer_support\
auditor\
read_only\
```\
\
Seed them:\
\
```sql\
insert into public.roles\
(name, description, is_system_role)\
values\
('super_admin', 'Full platform administration', true),\
('bank_admin', 'Bank administration', true),\
('operations_admin', 'Operational banking administration', true),\
('finance_admin', 'Financial operations and accounting', true),\
('compliance_officer', 'Compliance operations', true),\
('kyc_officer', 'Customer identity verification', true),\
('fraud_analyst', 'Fraud investigation and monitoring', true),\
('transaction_reviewer', 'Transaction review and approval', true),\
('customer_support', 'Customer support operations', true),\
('auditor', 'Audit access', true),\
('read_only', 'Read-only administrative access', true);\
```\
\
---\
\
# 15. Permission model\
\
Instead of hardcoding:\
\
```ts\
if (user.role === \"admin\")\
```\
\
use permissions.\
\
For example:\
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
wallets.read\
wallets.create\
wallets.withdraw\
wallets.freeze\
\
audit.read\
audit.export\
\
staff.read\
staff.create\
staff.update\
\
roles.read\
roles.assign\
```\
\
This makes the authorization system much more flexible.\
\
---\
\
# 16. Application authorization layer\
\
Create:\
\
```text\
src/security/\
├── authentication/\
│   ├── get-current-user.ts\
│   ├── require-authenticated-user.ts\
│   └── session.ts\
│\
├── authorization/\
│   ├── permissions.ts\
│   ├── roles.ts\
│   ├── require-permission.ts\
│   ├── require-role.ts\
│   └── authorization-context.ts\
│\
├── audit/\
│   ├── audit-context.ts\
│   └── audit-required.ts\
│\
└── index.ts\
```\
\
Example:\
\
```ts\
// src/security/authorization/require-permission.ts\
\
import { getAuthorizationContext } from \"./authorization-context\";\
\
export async function requirePermission(\
  resource: string,\
  action: string\
) {\
  const context = await getAuthorizationContext();\
\
  const allowed = context.permissions.some(\
    permission =\u003e\
      permission.resource === resource \u0026\u0026\
      permission.action === action\
  );\
\
  if (!allowed) {\
    throw new Error(\"Forbidden\");\
  }\
\
  return context;\
}\
```\
\
Then an admin operation can say:\
\
```ts\
await requirePermission(\
  \"transactions\",\
  \"reverse\"\
);\
```\
\
instead of checking arbitrary role names.\
\
---\
\
# 17. Audit must begin now\
\
Do **not** wait until the transaction system is finished.\
\
Audit should exist from the beginning because these operations already need auditing:\
\
```text\
login\
logout\
password change\
MFA changes\
role assignment\
permission changes\
customer changes\
account creation\
account status changes\
admin actions\
configuration changes\
```\
\
Create:\
\
```sql\
create table public.audit_events (\
    id uuid primary key default gen_random_uuid(),\
\
    event_type text not null,\
\
    actor_type text not null,\
    actor_id uuid,\
\
    resource_type text,\
    resource_id uuid,\
\
    action text not null,\
\
    result text not null,\
\
    reason text,\
\
    request_id text,\
    session_id text,\
\
    ip_address inet,\
    user_agent text,\
\
    metadata jsonb,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Then changes:\
\
```sql\
create table public.audit_event_changes (\
    id uuid primary key default gen_random_uuid(),\
\
    audit_event_id uuid not null\
        references public.audit_events(id)\
        on delete cascade,\
\
    field_name text not null,\
\
    old_value jsonb,\
    new_value jsonb,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This lets us record:\
\
```text\
WHO\
WHAT\
WHEN\
WHERE\
TARGET\
OLD VALUE\
NEW VALUE\
REASON\
REQUEST\
SESSION\
RESULT\
```\
\
---\
\
# 18. Idempotency\
\
Before we implement money movement, we also need:\
\
```sql\
create table public.idempotency_keys (\
    id uuid primary key default gen_random_uuid(),\
\
    key text not null unique,\
\
    actor_id uuid,\
\
    operation text not null,\
\
    request_hash text not null,\
\
    status text not null default 'processing',\
\
    created_at timestamptz not null default now(),\
\
    expires_at timestamptz\
);\
```\
\
And:\
\
```sql\
create table public.idempotency_results (\
    id uuid primary key default gen_random_uuid(),\
\
    idempotency_key_id uuid not null\
        references public.idempotency_keys(id)\
        on delete cascade,\
\
    response_code integer,\
\
    response_body jsonb,\
\
    created_at timestamptz not null default now()\
);\
```\
\
This protects against situations such as:\
\
```text\
Customer clicks SEND\
       ↓\
request reaches server\
       ↓\
network timeout\
       ↓\
customer clicks SEND again\
```\
\
Without idempotency, the system could potentially process the same logical request twice.\
\
With idempotency:\
\
```text\
Request #1\
   ↓\
idempotency key ABC\
   ↓\
processed\
\
Request #2\
   ↓\
same key ABC\
   ↓\
return original result\
```\
\
---\
\
# 19. Outbox/event system\
\
Then:\
\
```sql\
create table public.outbox_events (\
    id uuid primary key default gen_random_uuid(),\
\
    event_type text not null,\
\
    aggregate_type text,\
    aggregate_id uuid,\
\
    payload jsonb not null,\
\
    status text not null default 'pending',\
\
    created_at timestamptz not null default now(),\
\
    processed_at timestamptz\
);\
```\
\
This becomes the bridge between financial operations and:\
\
```text\
notifications\
webhooks\
fraud processing\
analytics\
reconciliation\
external providers\
background jobs\
```\
\
---\
\
# 20. Job queue\
\
```sql\
create table public.job_queue (\
    id uuid primary key default gen_random_uuid(),\
\
    job_type text not null,\
\
    payload jsonb not null,\
\
    status text not null default 'pending',\
\
    attempts integer not null default 0,\
\
    max_attempts integer not null default 5,\
\
    available_at timestamptz not null default now(),\
\
    locked_at timestamptz,\
\
    locked_by text,\
\
    completed_at timestamptz,\
\
    failed_at timestamptz,\
\
    error_message text,\
\
    created_at timestamptz not null default now()\
);\
```\
\
Now World Bank has the foundation for asynchronous operations.\
\
---\
\
# 21. The first actual banking domain: accounts\
\
Next we establish:\
\
```text\
Products\
   ↓\
Bank Accounts\
   ↓\
Account Holders\
   ↓\
Account Limits\
   ↓\
Account Holds\
   ↓\
Account Status\
```\
\
The database relationship becomes:\
\
```text\
Customer\
   │\
   └── Account Holder\
           │\
           └── Bank Account\
                    │\
                    ├── Account Product\
                    ├── Limits\
                    ├── Holds\
                    ├── Fees\
                    ├── Interest\
                    └── Transactions\
```\
\
This is much safer than putting everything into one `accounts` table.\
\
---\
\
# 22. Account products\
\
```sql\
create table public.account_products (\
    id uuid primary key default gen_random_uuid(),\
\
    code text not null unique,\
\
    name text not null,\
\
    account_type text not null,\
\
    currency_code text not null,\
\
    minimum_balance numeric(20, 4) not null default 0,\
\
    interest_rate numeric(12, 6),\
\
    monthly_fee numeric(20, 4) not null default 0,\
\
    status text not null default 'active',\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
Examples:\
\
```text\
PERSONAL_CHECKING\
PERSONAL_SAVINGS\
BUSINESS_CHECKING\
BUSINESS_SAVINGS\
FIXED_DEPOSIT\
```\
\
---\
\
# 23. Bank accounts\
\
```sql\
create table public.bank_accounts (\
    id uuid primary key default gen_random_uuid(),\
\
    account_number text not null unique,\
\
    account_product_id uuid not null\
        references public.account_products(id),\
\
    currency_code text not null,\
\
    status text not null default 'active',\
\
    available_balance numeric(20, 4) not null default 0,\
\
    ledger_balance numeric(20, 4) not null default 0,\
\
    pending_balance numeric(20, 4) not null default 0,\
\
    opened_at timestamptz not null default now(),\
\
    closed_at timestamptz,\
\
    created_at timestamptz not null default now(),\
    updated_at timestamptz not null default now()\
);\
```\
\
Important distinction:\
\
```text\
available_balance\
ledger_balance\
pending_balance\
```\
\
should not casually be treated as the same thing.\
\
---\
\
# 24. Account holders\
\
```sql\
create table public.account_holders (\
    account_id uuid not null\
        references public.bank_accounts(id)\
        on delete cascade,\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete cascade,\
\
    holder_type text not null,\
\
    is_primary boolean not null default false,\
\
    added_at timestamptz not null default now(),\
\
    primary key (account_id, customer_id)\
);\
```\
\
This supports:\
\
```text\
single account\
joint account\
business account\
multiple authorized holders\
```\
\
---\
\
# 25. Account holds\
\
```sql\
create table public.account_holds (\
    id uuid primary key default gen_random_uuid(),\
\
    account_id uuid not null\
        references public.bank_accounts(id),\
\
    amount numeric(20, 4) not null,\
\
    currency_code text not null,\
\
    reason text not null,\
\
    status text not null default 'active',\
\
    reference_type text,\
\
    reference_id uuid,\
\
    created_at timestamptz not null default now(),\
\
    released_at timestamptz\
);\
```\
\
This will later support:\
\
```text\
pending card transaction\
pending transfer\
legal hold\
fraud hold\
manual operational hold\
authorization hold\
```\
\
---\
\
# 26. The architecture now becomes vertical\
\
For accounts:\
\
```text\
src/app/dashboard/accounts/\
              ↓\
src/features/accounts/\
              ↓\
src/application/accounts/\
              ↓\
src/domain/accounts/\
              ↓\
src/services/accounts/\
              ↓\
src/repositories/accounts/\
              ↓\
Supabase/Postgres\
```\
\
And security cuts across the entire path:\
\
```text\
Authentication\
      ↓\
Authorization\
      ↓\
Validation\
      ↓\
Business rules\
      ↓\
Database\
      ↓\
Audit\
```\
\
---\
\
# 27. What comes immediately after this\
\
The next implementation layers should be built in this order:\
\
```text\

