# PHASE 20 — ACTUAL WORLD BANK SOURCE CODE FOUNDATION

PHASE 20 — ACTUAL WORLD BANK SOURCE CODE FOUNDATION\
\
We now move from the architecture into the **real implementation layer**.\
\
The goal of this phase is to make the repository bootable and establish the security/financial foundations that every later feature will use.\
\
---\
\
## 20.1 — `package.json`\
\
```json\
{\
  \"name\": \"world-bank\",\
  \"version\": \"1.0.0\",\
  \"private\": true,\
  \"scripts\": {\
    \"dev\": \"next dev\",\
    \"build\": \"next build\",\
    \"start\": \"next start\",\
    \"lint\": \"eslint .\",\
    \"format\": \"prettier --write .\",\
    \"format:check\": \"prettier --check .\",\
    \"typecheck\": \"tsc --noEmit\",\
\
    \"test\": \"vitest run\",\
    \"test:watch\": \"vitest\",\
    \"test:unit\": \"vitest run tests/unit\",\
    \"test:integration\": \"vitest run tests/integration\",\
    \"test:security\": \"vitest run tests/security\",\
    \"test:ledger\": \"vitest run tests/ledger\",\
    \"test:financial\": \"vitest run tests/financial\",\
    \"test:concurrency\": \"vitest run tests/concurrency\",\
    \"test:idempotency\": \"vitest run tests/idempotency\",\
    \"test:rls\": \"vitest run tests/RLS\",\
    \"test:e2e\": \"playwright test\",\
\
    \"db:types\": \"tsx scripts/generate-types.ts\",\
    \"db:validate\": \"tsx scripts/validate-migrations.ts\",\
    \"db:seed\": \"tsx scripts/seed-development.ts\",\
    \"health\": \"tsx scripts/run-health-check.ts\",\
    \"integrity\": \"tsx scripts/run-integrity-check.ts\",\
    \"reconciliation\": \"tsx scripts/run-reconciliation.ts\",\
\
    \"check\": \"npm run typecheck \u0026\u0026 npm run lint \u0026\u0026 npm run test\",\
    \"ci\": \"npm run check \u0026\u0026 npm run build\"\
  },\
  \"dependencies\": {\
    \"@supabase/ssr\": \"^0.7.0\",\
    \"@supabase/supabase-js\": \"^2.57.0\",\
    \"next\": \"^15.5.0\",\
    \"react\": \"^19.1.0\",\
    \"react-dom\": \"^19.1.0\",\
    \"zod\": \"^4.0.0\",\
    \"decimal.js\": \"^10.6.0\",\
    \"clsx\": \"^2.1.1\",\
    \"tailwind-merge\": \"^3.3.0\",\
    \"lucide-react\": \"^0.468.0\"\
  },\
  \"devDependencies\": {\
    \"@playwright/test\": \"^1.55.0\",\
    \"@types/node\": \"^22.0.0\",\
    \"@types/react\": \"^19.0.0\",\
    \"@types/react-dom\": \"^19.0.0\",\
    \"eslint\": \"^9.0.0\",\
    \"eslint-config-next\": \"^15.5.0\",\
    \"prettier\": \"^3.6.0\",\
    \"tsx\": \"^4.19.0\",\
    \"typescript\": \"^5.9.0\",\
    \"vitest\": \"^3.2.0\"\
  }\
}\
```\
\
---\
\
# 20.2 — TypeScript configuration\
\
`tsconfig.json`\
\
```json\
{\
  \"compilerOptions\": {\
    \"target\": \"ES2022\",\
    \"lib\": [\
      \"dom\",\
      \"dom.iterable\",\
      \"es2022\"\
    ],\
    \"allowJs\": false,\
    \"skipLibCheck\": true,\
    \"strict\": true,\
    \"noEmit\": true,\
    \"esModuleInterop\": true,\
    \"module\": \"esnext\",\
    \"moduleResolution\": \"bundler\",\
    \"resolveJsonModule\": true,\
    \"isolatedModules\": true,\
    \"jsx\": \"preserve\",\
    \"incremental\": true,\
\
    \"plugins\": [\
      {\
        \"name\": \"next\"\
      }\
    ],\
\
    \"baseUrl\": \".\",\
\
    \"paths\": {\
      \"@/*\": [\"./src/*\"],\
      \"@/app/*\": [\"./src/app/*\"],\
      \"@/components/*\": [\"./src/components/*\"],\
      \"@/features/*\": [\"./src/features/*\"],\
      \"@/domain/*\": [\"./src/domain/*\"],\
      \"@/application/*\": [\"./src/application/*\"],\
      \"@/services/*\": [\"./src/services/*\"],\
      \"@/repositories/*\": [\"./src/repositories/*\"],\
      \"@/integrations/*\": [\"./src/integrations/*\"],\
      \"@/server/*\": [\"./src/server/*\"],\
      \"@/security/*\": [\"./src/security/*\"],\
      \"@/schemas/*\": [\"./src/schemas/*\"],\
      \"@/types/*\": [\"./src/types/*\"],\
      \"@/hooks/*\": [\"./src/hooks/*\"],\
      \"@/lib/*\": [\"./src/lib/*\"],\
      \"@/config/*\": [\"./src/config/*\"],\
      \"@/constants/*\": [\"./src/constants/*\"],\
      \"@/utils/*\": [\"./src/utils/*\"],\
      \"@/i18n/*\": [\"./src/i18n/*\"],\
      \"@/observability/*\": [\"./src/observability/*\"]\
    }\
  },\
  \"include\": [\
    \"next-env.d.ts\",\
    \".next/types/**/*.ts\",\
    \"**/*.ts\",\
    \"**/*.tsx\"\
  ],\
  \"exclude\": [\
    \"node_modules\"\
  ]\
}\
```\
\
---\
\
# 20.3 — Environment variables\
\
`.env.example`\
\
```env\
# ============================================================\
# APPLICATION\
# ============================================================\
\
NEXT_PUBLIC_APP_NAME=World Bank\
NEXT_PUBLIC_APP_URL=http://localhost:3000\
NODE_ENV=development\
\
# ============================================================\
# SUPABASE\
# ============================================================\
\
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co\
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key\
\
# SERVER ONLY\
SUPABASE_SERVICE_ROLE_KEY=server-only-service-role-key\
\
# ============================================================\
# SECURITY\
# ============================================================\
\
SESSION_COOKIE_NAME=world_bank_session\
\
# Generate strong random values for actual environments.\
APP_ENCRYPTION_KEY=replace-with-secure-key\
\
# ============================================================\
# STORAGE\
# ============================================================\
\
SUPABASE_STORAGE_BUCKET_PRIVATE=private-documents\
\
# ============================================================\
# OBSERVABILITY\
# ============================================================\
\
LOG_LEVEL=info\
ENABLE_REQUEST_LOGGING=true\
ENABLE_FINANCIAL_LOGGING=false\
\
# ============================================================\
# BANKING PROVIDERS\
# ============================================================\
\
PAYMENT_PROVIDER_API_URL=\
PAYMENT_PROVIDER_API_KEY=\
\
TRANSFER_PROVIDER_API_URL=\
TRANSFER_PROVIDER_API_KEY=\
\
CARD_PROVIDER_API_URL=\
CARD_PROVIDER_API_KEY=\
\
# ============================================================\
# NOTIFICATIONS\
# ============================================================\
\
EMAIL_PROVIDER_API_KEY=\
SMS_PROVIDER_API_KEY=\
\
# ============================================================\
# APPLICATION FLAGS\
# ============================================================\
\
ENABLE_SIGNUPS=true\
ENABLE_TRANSFERS=true\
ENABLE_PAYMENTS=true\
ENABLE_CARDS=false\
ENABLE_LOANS=false\
ENABLE_INVESTMENTS=false\
```\
\
**Important:** only variables prefixed with `NEXT_PUBLIC_` should ever be considered browser-visible.\
\
---\
\
# 20.4 — Environment validation\
\
Create:\
\
```text\
src/config/env.ts\
```\
\
```ts\
import { z } from \"zod\";\
\
const serverSchema = z.object({\
  NODE_ENV: z.enum([\
    \"development\",\
    \"test\",\
    \"production\"\
  ]).default(\"development\"),\
\
  SUPABASE_SERVICE_ROLE_KEY: z\
    .string()\
    .min(1),\
\
  APP_ENCRYPTION_KEY: z\
    .string()\
    .min(32),\
\
  LOG_LEVEL: z\
    .string()\
    .default(\"info\"),\
\
  ENABLE_REQUEST_LOGGING: z\
    .string()\
    .default(\"true\"),\
\
  ENABLE_FINANCIAL_LOGGING: z\
    .string()\
    .default(\"false\")\
});\
\
const publicSchema = z.object({\
  NEXT_PUBLIC_APP_NAME: z\
    .string()\
    .default(\"World Bank\"),\
\
  NEXT_PUBLIC_APP_URL: z\
    .url(),\
\
  NEXT_PUBLIC_SUPABASE_URL: z\
    .url(),\
\
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z\
    .string()\
    .min(1)\
});\
\
function parseBoolean(value: string | undefined): boolean {\
  return value === \"true\";\
}\
\
export const env = {\
  server: serverSchema.parse({\
    NODE_ENV: process.env.NODE_ENV,\
    SUPABASE_SERVICE_ROLE_KEY:\
      process.env.SUPABASE_SERVICE_ROLE_KEY,\
    APP_ENCRYPTION_KEY:\
      process.env.APP_ENCRYPTION_KEY,\
    LOG_LEVEL:\
      process.env.LOG_LEVEL,\
    ENABLE_REQUEST_LOGGING:\
      process.env.ENABLE_REQUEST_LOGGING,\
    ENABLE_FINANCIAL_LOGGING:\
      process.env.ENABLE_FINANCIAL_LOGGING\
  }),\
\
  public: publicSchema.parse({\
    NEXT_PUBLIC_APP_NAME:\
      process.env.NEXT_PUBLIC_APP_NAME,\
\
    NEXT_PUBLIC_APP_URL:\
      process.env.NEXT_PUBLIC_APP_URL,\
\
    NEXT_PUBLIC_SUPABASE_URL:\
      process.env.NEXT_PUBLIC_SUPABASE_URL,\
\
    NEXT_PUBLIC_SUPABASE_ANON_KEY:\
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY\
  }),\
\
  flags: {\
    signups:\
      parseBoolean(process.env.ENABLE_SIGNUPS),\
\
    transfers:\
      parseBoolean(process.env.ENABLE_TRANSFERS),\
\
    payments:\
      parseBoolean(process.env.ENABLE_PAYMENTS),\
\
    cards:\
      parseBoolean(process.env.ENABLE_CARDS),\
\
    loans:\
      parseBoolean(process.env.ENABLE_LOANS),\
\
    investments:\
      parseBoolean(process.env.ENABLE_INVESTMENTS)\
  }\
};\
```\
\
---\
\
# 20.5 — Supabase browser client\
\
`src/lib/supabase/browser.ts`\
\
```ts\
import { createBrowserClient } from \"@supabase/ssr\";\
\
export function createBrowserSupabaseClient() {\
  return createBrowserClient(\
    process.env.NEXT_PUBLIC_SUPABASE_URL!,\
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!\
  );\
}\
```\
\
---\
\
# 20.6 — Supabase server client\
\
`src/lib/supabase/server.ts`\
\
```ts\
import { createServerClient } from \"@supabase/ssr\";\
import { cookies } from \"next/headers\";\
\
export async function createServerSupabaseClient() {\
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
            for (const {\
              name,\
              value,\
              options\
            } of cookiesToSet) {\
              cookieStore.set(\
                name,\
                value,\
                options\
              );\
            }\
          } catch {\
            // Server components may not always\
            // be allowed to mutate cookies.\
          }\
        }\
      }\
    }\
  );\
}\
```\
\
---\
\
# 20.7 — Privileged Supabase client\
\
This file is **server-only**.\
\
`src/lib/supabase/admin.ts`\
\
```ts\
import \"server-only\";\
\
import { createClient } from \"@supabase/supabase-js\";\
import { env } from \"@/config/env\";\
\
export function createAdminSupabaseClient() {\
  return createClient(\
    env.public.NEXT_PUBLIC_SUPABASE_URL,\
    env.server.SUPABASE_SERVICE_ROLE_KEY,\
    {\
      auth: {\
        autoRefreshToken: false,\
        persistSession: false\
      }\
    }\
  );\
}\
```\
\
The service-role client bypasses normal RLS behavior, so it must only be called from carefully controlled server-side code.\
\
---\
\
# 20.8 — Database types\
\
Create:\
\
```text\
src/types/database.ts\
```\
\
Initially:\
\
```ts\
export type Database = {\
  public: {\
    Tables: {\
      profiles: {\
        Row: {\
          id: string;\
          email: string | null;\
          first_name: string | null;\
          last_name: string | null;\
          phone: string | null;\
          created_at: string;\
          updated_at: string;\
        };\
\
        Insert: {\
          id: string;\
          email?: string | null;\
          first_name?: string | null;\
          last_name?: string | null;\
          phone?: string | null;\
        };\
\
        Update: {\
          email?: string | null;\
          first_name?: string | null;\
          last_name?: string | null;\
          phone?: string | null;\
          updated_at?: string;\
        };\
      };\
    };\
\
    Views: Record\u003c\
      string,\
      never\
    \u003e;\
\
    Functions: Record\u003c\
      string,\
      never\
    \u003e;\
\
    Enums: Record\u003c\
      string,\
      string\
    \u003e;\
\
    CompositeTypes: Record\u003c\
      string,\
      never\
    \u003e;\
  };\
};\
```\
\
Later this file should be generated from the Supabase schema rather than maintained manually.\
\
---\
\
# 20.9 — Money abstraction\
\
Financial amounts should **not** use JavaScript floating-point arithmetic.\
\
Create:\
\
```text\
src/domain/money/money.ts\
```\
\
```ts\
import Decimal from \"decimal.js\";\
\
export class Money {\
  private readonly amount: Decimal;\
\
  public readonly currency: string;\
\
  constructor(\
    amount: string | number | Decimal,\
    currency: string\
  ) {\
    if (!currency) {\
      throw new Error(\
        \"Currency is required\"\
      );\
    }\
\
    const normalizedCurrency =\
      currency.toUpperCase();\
\
    this.amount =\
      new Decimal(amount);\
\
    this.currency =\
      normalizedCurrency;\
  }\
\
  static zero(currency: string) {\
    return new Money(\
      \"0\",\
      currency\
    );\
  }\
\
  add(other: Money): Money {\
    this.assertSameCurrency(other);\
\
    return new Money(\
      this.amount.plus(other.amount),\
      this.currency\
    );\
  }\
\
  subtract(other: Money): Money {\
    this.assertSameCurrency(other);\
\
    return new Money(\
      this.amount.minus(other.amount),\
      this.currency\
    );\
  }\
\
  multiply(\
    multiplier: string | number\
  ): Money {\
    return new Money(\
      this.amount.mul(multiplier),\
      this.currency\
    );\
  }\
\
  isPositive(): boolean {\
    return this.amount.gt(0);\
  }\
\
  isNegative(): boolean {\
    return this.amount.lt(0);\
  }\
\
  isZero(): boolean {\
    return this.amount.eq(0);\
  }\
\
  greaterThan(other: Money): boolean {\
    this.assertSameCurrency(other);\
\
    return this.amount.gt(\
      other.amount\
    );\
  }\
\
  greaterThanOrEqual(\
    other: Money\
  ): boolean {\
    this.assertSameCurrency(other);\
\
    return this.amount.gte(\
      other.amount\
    );\
  }\
\
  lessThan(other: Money): boolean {\
    this.assertSameCurrency(other);\
\
    return this.amount.lt(\
      other.amount\
    );\
  }\
\
  toDecimal(): Decimal {\
    return this.amount;\
  }\
\
  toString(): string {\
    return this.amount.toFixed();\
  }\
\
  toJSON() {\
    return {\
      amount: this.toString(),\
      currency: this.currency\
    };\
  }\
\
  private assertSameCurrency(\
    other: Money\
  ) {\
    if (\
      this.currency !== other.currency\
    ) {\
      throw new Error(\
        `Currency mismatch: ${this.currency} vs ${other.currency}`\
      );\
    }\
  }\
}\
```\
\
---\
\
# 20.10 — Ledger domain\
\
Create:\
\
```text\
src/domain/ledger/ledger-entry.ts\
```\
\
```ts\
import { Money } from \"@/domain/money/money\";\
\
export type LedgerEntryType =\
  | \"DEBIT\"\
  | \"CREDIT\";\
\
export interface LedgerEntry {\
  id: string;\
\
  journalId: string;\
\
  ledgerAccountId: string;\
\
  type: LedgerEntryType;\
\
  amount: Money;\
\
  description?: string;\
\
  createdAt: Date;\
}\
```\
\
Now create:\
\
```text\
src/domain/ledger/journal.ts\
```\
\
```ts\
import { LedgerEntry } from \"./ledger-entry\";\
import { Money } from \"@/domain/money/money\";\
\
export interface Journal {\
  id: string;\
\
  reference: string;\
\
  description: string;\
\
  entries: LedgerEntry[];\
\
  createdAt: Date;\
}\
\
export function assertBalancedJournal(\
  journal: Journal\
): void {\
  if (journal.entries.length \u003c 2) {\
    throw new Error(\
      \"A journal must contain at least two entries.\"\
    );\
  }\
\
  const currencies =\
    new Set(\
      journal.entries.map(\
        entry =\u003e entry.amount.currency\
      )\
    );\
\
  if (currencies.size !== 1) {\
    throw new Error(\
      \"A journal must contain entries in one currency.\"\
    );\
  }\
\
  const currency =\
    journal.entries[0].amount.currency;\
\
  let debits =\
    Money.zero(currency);\
\
  let credits =\
    Money.zero(currency);\
\
  for (const entry of journal.entries) {\
    if (entry.type === \"DEBIT\") {\
      debits =\
        debits.add(entry.amount);\
    }\
\
    if (entry.type === \"CREDIT\") {\
      credits =\
        credits.add(entry.amount);\
    }\
  }\
\
  if (\
    debits.toString() !==\
    credits.toString()\
  ) {\
    throw new Error(\
      `Unbalanced journal: debits=${debits.toString()} credits=${credits.toString()}`\
    );\
  }\
}\
```\
\
This becomes one of the most important financial invariants in World Bank.\
\
---\
\
# 20.11 — RBAC permission model\
\
Create:\
\
```text\
src/security/authorization/permissions.ts\
```\
\
```ts\
export const PERMISSIONS = {\
  customersRead:\
    \"customers.read\",\
\
  customersUpdate:\
    \"customers.update\",\
\
  accountsRead:\
    \"accounts.read\",\
\
  accountsCreate:\
    \"accounts.create\",\
\
  accountsFreeze:\
    \"accounts.freeze\",\
\
  accountsClose:\
    \"accounts.close\",\
\
  transactionsRead:\
    \"transactions.read\",\
\
  transactionsCreate:\
    \"transactions.create\",\
\
  transactionsReverse:\
    \"transactions.reverse\",\
\
  transfersRead:\
    \"transfers.read\",\
\
  transfersCreate:\
    \"transfers.create\",\
\
  transfersApprove:\
    \"transfers.approve\",\
\
  transfersCancel:\
    \"transfers.cancel\",\
\
  walletsRead:\
    \"wallets.read\",\
\
  walletsCreate:\
    \"wallets.create\",\
\
  walletsWithdraw:\
    \"wallets.withdraw\",\
\
  walletsFreeze:\
    \"wallets.freeze\",\
\
  auditRead:\
    \"audit.read\",\
\
  auditExport:\
    \"audit.export\",\
\
  staffRead:\
    \"staff.read\",\
\
  staffCreate:\
    \"staff.create\",\
\
  staffUpdate:\
    \"staff.update\",\
\
  rolesRead:\
    \"roles.read\",\
\
  rolesAssign:\
    \"roles.assign\"\
} as const;\
\
export type Permission =\
  typeof PERMISSIONS[\
    keyof typeof PERMISSIONS\
  ];\
```\
\
---\
\
# 20.12 — Authorization service\
\
`src/security/authorization/authorize.ts`\
\
```ts\
import \"server-only\";\
\
import { createServerSupabaseClient } from \"@/lib/supabase/server\";\
import type { Permission } from \"./permissions\";\
\
export async function hasPermission(\
  permission: Permission\
): Promise\u003cboolean\u003e {\
  const supabase =\
    await createServerSupabaseClient();\
\
  const {\
    data: {\
      user\
    }\
  } = await supabase.auth.getUser();\
\
  if (!user) {\
    return false;\
  }\
\
  const { data, error } =\
    await supabase.rpc(\
      \"user_has_permission\",\
      {\
        requested_permission:\
          permission\
      }\
    );\
\
  if (error) {\
    throw error;\
  }\
\
  return Boolean(data);\
}\
\
export async function requirePermission(\
  permission: Permission\
): Promise\u003cvoid\u003e {\
  const allowed =\
    await hasPermission(permission);\
\
  if (!allowed) {\
    throw new Error(\
      \"FORBIDDEN\"\
    );\
  }\
}\
```\
\
The actual permission check should ultimately be backed by PostgreSQL/RLS rather than trusting a frontend role field.\
\
---\
\
# 20.13 — Authentication helper\
\
Create:\
\
```text\
src/security/authentication/session.ts\
```\
\
```ts\
import \"server-only\";\
\
import { createServerSupabaseClient } from \"@/lib/supabase/server\";\
\
export async function getCurrentUser() {\
  const supabase =\
    await createServerSupabaseClient();\
\
  const {\
    data,\
    error\
  } = await supabase.auth.getUser();\
\
  if (error) {\
    throw error;\
  }\
\
  return data.user;\
}\
\
export async function requireUser() {\
  const user =\
    await getCurrentUser();\
\
  if (!user) {\
    throw new Error(\
      \"UNAUTHENTICATED\"\
    );\
  }\
\
  return user;\
}\
```\
\
---\
\
# 20.14 — Database migration foundation\
\
Create:\
\
```text\
supabase/migrations/\
001_identity.sql\
```\
\
```sql\
create extension if not exists pgcrypto;\
\
create table if not exists public.profiles (\
    id uuid primary key\
        references auth.users(id)\
        on delete cascade,\
\
    email text,\
    first_name text,\
    last_name text,\
    phone text,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
\
create index if not exists profiles_email_idx\
    on public.profiles(email);\
```\
\
---\
\
# 20.15 — Automatic profile creation\
\
Create:\
\
```text\
supabase/migrations/\
002_auth_profile_trigger.sql\
```\
\
```sql\
create or replace function public.handle_new_user()\
returns trigger\
language plpgsql\
security definer\
set search_path = public\
as $$\
begin\
    insert into public.profiles (\
        id,\
        email,\
        first_name,\
        last_name,\
        phone\
    )\
    values (\
        new.id,\
        new.email,\
        new.raw_user_meta_data -\u003e\u003e 'first_name',\
        new.raw_user_meta_data -\u003e\u003e 'last_name',\
        new.phone\
    );\
\
    return new;\
end;\
$$;\
\
drop trigger if exists\
on_auth_user_created\
on auth.users;\
\
create trigger\
on_auth_user_created\
\
after insert on auth.users\
\
for each row\
execute function\
public.handle_new_user();\
```\
\
---\
\
# 20.16 — Customer model\
\
`003_customers.sql`\
\
```sql\
create type public.customer_status as enum (\
    'ACTIVE',\
    'SUSPENDED',\
    'RESTRICTED',\
    'CLOSED'\
);\
\
create table if not exists public.customers (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    profile_id uuid not null unique\
        references public.profiles(id)\
        on delete restrict,\
\
    customer_number text not null unique,\
\
    status public.customer_status\
        not null default 'ACTIVE',\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
\
create index if not exists\
customers_profile_id_idx\
on public.customers(profile_id);\
\
create index if not exists\
customers_status_idx\
on public.customers(status);\
```\
\
---\
\
# 20.17 — Roles\
\
`004_roles.sql`\
\
```sql\
create table if not exists public.roles (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    name text not null unique,\
\
    description text,\
\
    is_system_role boolean\
        not null default false,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create table if not exists public.permissions (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    code text not null unique,\
\
    description text,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create table if not exists public.role_permissions (\
    role_id uuid not null\
        references public.roles(id)\
        on delete cascade,\
\
    permission_id uuid not null\
        references public.permissions(id)\
        on delete cascade,\
\
    primary key (\
        role_id,\
        permission_id\
    )\
);\
\
create table if not exists public.user_roles (\
    user_id uuid not null\
        references auth.users(id)\
        on delete cascade,\
\
    role_id uuid not null\
        references public.roles(id)\
        on delete cascade,\
\
    created_at timestamptz not null\
        default now(),\
\
    primary key (\
        user_id,\
        role_id\
    )\
);\
```\
\
---\
\
# 20.18 — Permission RPC\
\
`005_permission_function.sql`\
\
```sql\
create or replace function public.user_has_permission(\
    requested_permission text\
)\
returns boolean\
language sql\
security definer\
set search_path = public\
stable\
as $$\
    select exists (\
        select 1\
        from public.user_roles ur\
        join public.role_permissions rp\
            on rp.role_id = ur.role_id\
        join public.permissions p\
            on p.id = rp.permission_id\
        where ur.user_id = auth.uid()\
          and p.code = requested_permission\
    );\
$$;\
```\
\
Later, this function can be strengthened with staff status, role scope, organization scope, resource scope, and emergency restrictions.\
\
---\
\
# 20.19 — Accounts foundation\
\
Now create the core bank-account table.\
\
`006_accounts.sql`\
\
```sql\
create type public.account_status as enum (\
    'PENDING',\
    'ACTIVE',\
    'FROZEN',\
    'RESTRICTED',\
    'CLOSED'\
);\
\
create type public.account_type as enum (\
    'CHECKING',\
    'SAVINGS',\
    'BUSINESS',\
    'JOINT',\
    'FIXED_DEPOSIT'\
);\
\
create table if not exists public.bank_accounts (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    account_number text not null unique,\
\
    account_type public.account_type\
        not null,\
\
    currency char(3) not null,\
\
    status public.account_status\
        not null default 'PENDING',\
\
    available_balance numeric(24,8)\
        not null default 0,\
\
    ledger_balance numeric(24,8)\
        not null default 0,\
\
    pending_balance numeric(24,8)\
        not null default 0,\
\
    held_balance numeric(24,8)\
        not null default 0,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    constraint account_currency_format\
        check (\
            currency ~ '^[A-Z]{3}$'\
        ),\
\
    constraint available_balance_nonnegative\
        check (\
            available_balance \u003e= 0\
        ),\
\
    constraint held_balance_nonnegative\
        check (\
            held_balance \u003e= 0\
        )\
);\
\
create index if not exists\
bank_accounts_customer_idx\
on public.bank_accounts(customer_id);\
\
create index if not exists\
bank_accounts_status_idx\
on public.bank_accounts(status);\
\
create index if not exists\
bank_accounts_currency_idx\
on public.bank_accounts(currency);\
```\
\
---\
\
# 20.20 — Ledger foundation\
\
`007_ledger.sql`\
\
```sql\
create type public.ledger_account_type as enum (\
    'ASSET',\
    'LIABILITY',\
    'EQUITY',\
    'REVENUE',\
    'EXPENSE'\
);\
\
create table if not exists public.ledger_accounts (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    code text not null unique,\
\
    name text not null,\
\
    account_type\
        public.ledger_account_type\
        not null,\
\
    currency char(3),\
\
    is_active boolean\
        not null default true,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create table if not exists public.journals (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    reference text not null unique,\
\
    description text not null,\
\
    source_type text not null,\
\
    source_id uuid,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create type public.ledger_entry_type as enum (\
    'DEBIT',\
    'CREDIT'\
);\
\
create table if not exists public.ledger_entries (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    journal_id uuid not null\
        references public.journals(id)\
        on delete restrict,\
\
    ledger_account_id uuid not null\
        references public.ledger_accounts(id)\
        on delete restrict,\
\
    entry_type\
        public.ledger_entry_type\
        not null,\
\
    amount numeric(24,8) not null,\
\
    currency char(3) not null,\
\
    description text,\
\
    created_at timestamptz not null\
        default now(),\
\
    constraint ledger_amount_positive\
        check (amount \u003e 0),\
\
    constraint ledger_currency_format\
        check (\
            currency ~ '^[A-Z]{3}$'\
        )\
);\
\
create index if not exists\
ledger_entries_journal_idx\
on public.ledger_entries(journal_id);\
\
create index if not exists\
ledger_entries_account_idx\
on public.ledger_entries(ledger_account_id);\
\
create index if not exists\
ledger_entries_created_idx\
on public.ledger_entries(created_at);\
```\
\
---\
\
# 20.21 — Transactions\
\
`008_transactions.sql`\
\
```sql\
create type public.transaction_status as enum (\
    'PENDING',\
    'PROCESSING',\
    'COMPLETED',\
    'FAILED',\
    'CANCELLED',\
    'REVERSED'\
);\
\
create type public.transaction_type as enum (\
    'TRANSFER',\
    'DEPOSIT',\
    'WITHDRAWAL',\
    'PAYMENT',\
    'FEE',\
    'INTEREST',\
    'REFUND',\
    'REVERSAL',\
    'ADJUSTMENT'\
);\
\
create table if not exists public.transactions (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    account_id uuid\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    reference text not null unique,\
\
    type public.transaction_type\
        not null,\
\
    status public.transaction_status\
        not null default 'PENDING',\
\
    amount numeric(24,8) not null,\
\
    currency char(3) not null,\
\
    description text,\
\
    idempotency_key text,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    completed_at timestamptz,\
\
    constraint transaction_amount_positive\
        check (amount \u003e 0),\
\
    constraint transaction_currency_format\
        check (\
            currency ~ '^[A-Z]{3}$'\
        )\
);\
\
create unique index if not exists\
transactions_idempotency_idx\
on public.transactions(\
    customer_id,\
    idempotency_key\
)\
where idempotency_key is not null;\
\
create index if not exists\
transactions_customer_idx\
on public.transactions(customer_id);\
\
create index if not exists\
transactions_account_idx\
on public.transactions(account_id);\
\
create index if not exists\
transactions_status_idx\
on public.transactions(status);\
\
create index if not exists\
transactions_created_idx\
on public.transactions(created_at);\
```\
\
---\
\
# 20.22 — Idempotency\
\
`009_idempotency.sql`\
\
```sql\
create table if not exists public.idempotency_keys (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid\
        references public.customers(id)\
        on delete restrict,\
\
    key text not null,\
\
    request_hash text not null,\
\
    status text not null,\
\
    response_status integer,\
\
    response_body jsonb,\
\
    created_at timestamptz not null\
        default now(),\
\
    expires_at timestamptz,\
\
    unique (\
        customer_id,\
        key\
    )\
);\
\
create index if not exists\
idempotency_expiry_idx\
on public.idempotency_keys(expires_at);\
```\
\
The important property is:\
\
```text\
same customer\
+\
same idempotency key\
=\
same operation\
```\
\
A client retry must not create a second transfer.\
\
---\
\
# 20.23 — Audit log\
\
`010_audit.sql`\
\
```sql\
create table if not exists public.audit_events (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    actor_user_id uuid\
        references auth.users(id)\
        on delete set null,\
\
    customer_id uuid\
        references public.customers(id)\
        on delete set null,\
\
    action text not null,\
\
    resource_type text not null,\
\
    resource_id uuid,\
\
    outcome text not null,\
\
    ip_address inet,\
\
    user_agent text,\
\
    metadata jsonb,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create index if not exists\
audit_events_actor_idx\
on public.audit_events(actor_user_id);\
\
create index if not exists\
audit_events_customer_idx\
on public.audit_events(customer_id);\
\
create index if not exists\
audit_events_resource_idx\
on public.audit_events(\
    resource_type,\
    resource_id\
);\
\
create index if not exists\
audit_events_created_idx\
on public.audit_events(created_at);\
```\
\
---\
\
# 20.24 — Outbox\
\
`011_outbox.sql`\
\
```sql\
create table if not exists public.outbox_events (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    event_type text not null,\
\
    aggregate_type text not null,\
\
    aggregate_id uuid,\
\
    payload jsonb not null,\
\
    status text not null\
        default 'PENDING',\
\
    attempts integer not null\
        default 0,\
\
    available_at timestamptz\
        not null default now(),\
\
    processed_at timestamptz,\
\
    last_error text,\
\
    created_at timestamptz\
        not null default now()\
);\
\
create index if not exists\
outbox_pending_idx\
on public.outbox_events(\
    status,\
    available_at\
);\
```\
\
This gives us:\
\
```text\
DATABASE TRANSACTION\
        ↓\
Financial state\
        +\
Outbox event\
        ↓\
COMMIT\
        ↓\
Worker\
        ↓\
Email / provider / notification / settlement\
```\
\
The external provider should not be called before the database transaction has safely committed.\
\
---\
\
# 20.25 — RLS foundation\
\
Now enable Row Level Security.\
\
`012_rls.sql`\
\
```sql\
alter table public.profiles\
enable row level security;\
\
alter table public.customers\
enable row level security;\
\
alter table public.bank_accounts\
enable row level security;\
\
alter table public.transactions\
enable row level security;\
\
alter table public.audit_events\
enable row level security;\
\
alter table public.outbox_events\
enable row level security;\
\
alter table public.idempotency_keys\
enable row level security;\
```\
\
---\
\
# 20.26 — Profile policy\
\
```sql\
create policy\
profiles_select_own\
on public.profiles\
for select\
to authenticated\
using (\
    id = auth.uid()\
);\
```\
\
Allow a user to update only their own profile:\
\
```sql\
create policy\
profiles_update_own\
on public.profiles\
for update\
to authenticated\
using (\
    id = auth.uid()\
)\
with check (\
    id = auth.uid()\
);\
```\
\
---\
\
# 20.27 — Customer RLS\
\
```sql\
create policy\
customers_select_own\
on public.customers\
for select\
to authenticated\
using (\
    profile_id = auth.uid()\
);\
```\
\
The customer should not be able to change:\
\
```text\
customer_number\
status\
KYC state\
risk state\
compliance data\
```\
\
from the client.\
\
Those are controlled by backend workflows.\
\
---\
\
# 20.28 — Account RLS\
\
```sql\
create policy\
accounts_select_own\
on public.bank_accounts\
for select\
to authenticated\
using (\
    customer_id in (\
        select c.id\
        from public.customers c\
        where c.profile_id = auth.uid()\
    )\
);\
```\
\
Notice what is **not** provided:\
\
```sql\
create policy accounts_update_own ...\
```\
\
We deliberately do not allow a customer to directly update:\
\
```text\
available_balance\
ledger_balance\
held_balance\
status\
account_number\
```\
\
Those values are controlled by financial services.\
\
---\
\
# 20.29 — Transaction RLS\
\
```sql\
create policy\
transactions_select_own\
on public.transactions\
for select\
to authenticated\
using (\
    customer_id in (\
        select c.id\
        from public.customers c\
        where c.profile_id = auth.uid()\
    )\
);\
```\
\
There should be no client policy allowing:\
\
```text\
UPDATE transactions\
DELETE transactions\
```\
\
for completed financial history.\
\
---\
\
# 20.30 — Customer bootstrap function\
\
Create:\
\
```text\
src/services/customers/customer-service.ts\
```\
\
```ts\
import \"server-only\";\
\
import { createAdminSupabaseClient } from \"@/lib/supabase/admin\";\
\
function generateCustomerNumber(): string {\
  const timestamp =\
    Date.now()\
      .toString()\
      .slice(-8);\
\
  const random =\
    Math.floor(\
      Math.random() * 10000\
    )\
      .toString()\
      .padStart(4, \"0\");\
\
  return `WB${timestamp}${random}`;\
}\
\
export async function ensureCustomerForUser(\
  userId: string\
) {\
  const supabase =\
    createAdminSupabaseClient();\
\
  const {\
    data: existing,\
    error: lookupError\
  } = await supabase\
    .from(\"customers\")\
    .select(\"*\")\
    .eq(\"profile_id\", userId)\
    .maybeSingle();\
\
  if (lookupError) {\
    throw lookupError;\
  }\
\
  if (existing) {\
    return existing;\
  }\
\
  const {\
    data,\
    error\
  } = await supabase\
    .from(\"customers\")\
    .insert({\
      profile_id: userId,\
      customer_number:\
        generateCustomerNumber()\
    })\
    .select()\
    .single();\
\
  if (error) {\
    throw error;\
  }\
\
  return data;\
}\
```\
\
For production, customer-number generation should eventually be backed by a database sequence or another collision-safe mechanism rather than relying on randomness.\
\
---\
\
# 20.31 — Account repository\
\
Create:\
\
```text\
src/repositories/accounts/account-repository.ts\
```\
\
```ts\
import \"server-only\";\
\
import {\
  createServerSupabaseClient\
} from \"@/lib/supabase/server\";\
\
export class AccountRepository {\
  async findCustomerAccounts(\
    customerId: string\
  ) {\
    const supabase =\
      await createServerSupabaseClient();\
\
    const {\
      data,\
      error\
    } = await supabase\
      .from(\"bank_accounts\")\
      .select(`\
        id,\
        account_number,\
        account_type,\
        currency,\
        status,\
        available_balance,\
        ledger_balance,\
        pending_balance,\
        held_balance,\
        created_at\
      `)\
      .eq(\
        \"customer_id\",\
        customerId\
      )\
      .order(\
        \"created_at\",\
        {\
          ascending: false\
        }\
      );\
\
    if (error) {\
      throw error;\
    }\
\
    return data;\
  }\
\
  async findById(\
    accountId: string\
  ) {\
    const supabase =\
      await createServerSupabaseClient();\
\
    const {\
      data,\
      error\
    } = await supabase\
      .from(\"bank_accounts\")\
      .select(\"*\")\
      .eq(\"id\", accountId)\
