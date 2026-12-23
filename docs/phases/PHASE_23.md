# Phase 23.

Phase 23.\
\
The central rule is:\
\
```text\
CARD DATA\
   ↓\
Card lifecycle\
   ↓\
Payment authorization\
   ↓\
Risk / limits / restrictions\
   ↓\
Hold\
   ↓\
Capture\
   ↓\
Settlement\
```\
\
The card system itself must **not** become a second financial ledger.\
\
---\
\
# 24.1 Card architecture\
\
The complete card architecture is:\
\
```text\
Customer\
   │\
   ▼\
Card Program\
   │\
   ▼\
Card Account\
   │\
   ├── Physical Card\
   ├── Virtual Card\
   └── Replacement Card\
          │\
          ▼\
       Card State\
          │\
          ├── Activation\
          ├── Freeze\
          ├── Unfreeze\
          ├── Block\
          ├── Replace\
          └── Close\
          │\
          ▼\
     Authorization\
          │\
          ├── Merchant\
          ├── Currency\
          ├── Limits\
          ├── Restrictions\
          ├── Fraud\
          └── Authentication\
          │\
          ▼\
        Hold\
          │\
          ▼\
       Capture\
          │\
          ▼\
      Settlement\
          │\
          ▼\
        Ledger\
```\
\
---\
\
# 24.2 Card lifecycle\
\
The lifecycle established earlier becomes:\
\
```text\
ORDERED\
   ↓\
ISSUED\
   ↓\
DELIVERED\
   ↓\
ACTIVATED\
   ↓\
ACTIVE\
```\
\
From `ACTIVE`:\
\
```text\
ACTIVE\
 ├── FROZEN\
 │     └── ACTIVE\
 │\
 ├── BLOCKED\
 │\
 ├── EXPIRED\
 │\
 ├── REPLACEMENT_PENDING\
 │\
 └── CLOSED\
```\
\
Replacement:\
\
```text\
ACTIVE\
   ↓\
REPLACEMENT_PENDING\
   ↓\
new card ORDERED\
   ↓\
ISSUED\
   ↓\
DELIVERED\
   ↓\
ACTIVATED\
   ↓\
ACTIVE\
```\
\
The old card must never silently become the new card.\
\
---\
\
# 24.3 Card database\
\
Create:\
\
```text id=\"r6q6z9\"\
supabase/migrations/046_cards.sql\
```\
\
```sql\
create type public.card_type as enum (\
    'PHYSICAL',\
    'VIRTUAL'\
);\
\
create type public.card_status as enum (\
    'ORDERED',\
    'ISSUED',\
    'DELIVERED',\
    'ACTIVATED',\
    'ACTIVE',\
    'FROZEN',\
    'BLOCKED',\
    'EXPIRED',\
    'REPLACEMENT_PENDING',\
    'CLOSED'\
);\
\
create table if not exists public.cards (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    customer_id uuid not null\
        references public.customers(id)\
        on delete restrict,\
\
    linked_account_id uuid not null\
        references public.bank_accounts(id)\
        on delete restrict,\
\
    type public.card_type not null,\
\
    status public.card_status not null\
        default 'ORDERED',\
\
    cardholder_name text not null,\
\
    masked_pan text,\
\
    last_four text,\
\
    expiry_month smallint,\
\
    expiry_year smallint,\
\
    provider text,\
\
    provider_card_id text,\
\
    card_product_code text,\
\
    is_contactless_enabled boolean not null\
        default true,\
\
    is_online_enabled boolean not null\
        default true,\
\
    is_international_enabled boolean not null\
        default true,\
\
    is_atm_enabled boolean not null\
        default true,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    activated_at timestamptz,\
\
    frozen_at timestamptz,\
\
    blocked_at timestamptz,\
\
    closed_at timestamptz\
);\
\
create index cards_customer_idx\
on public.cards(customer_id);\
\
create index cards_account_idx\
on public.cards(linked_account_id);\
\
create index cards_status_idx\
on public.cards(status);\
\
create index cards_provider_idx\
on public.cards(provider, provider_card_id);\
```\
\
---\
\
# 24.4 What we deliberately do NOT store\
\
Do not create ordinary application columns like:\
\
```text\
pan\
cvv\
pin\
pin_block\
track_data\
full_magnetic_stripe_data\
```\
\
The application should instead use:\
\
```text\
provider_card_id\
tokenized_card_reference\
masked_pan\
last_four\
```\
\
where appropriate.\
\
For sensitive payment-card data, use the appropriate PCI-compliant card/tokenization architecture and provider.\
\
The ordinary World Bank application database should not become a raw card-data vault.\
\
---\
\
# 24.5 Card provider abstraction\
\
Create:\
\
```text id=\"8qk2b8\"\
src/integrations/cards/card-provider.ts\
```\
\
```ts\
export interface CardProvider {\
  issueCard(\
    request: IssueCardRequest\
  ): Promise\u003cIssueCardResult\u003e;\
\
  activateCard(\
    request: ActivateCardRequest\
  ): Promise\u003cvoid\u003e;\
\
  freezeCard(\
    providerCardId: string\
  ): Promise\u003cvoid\u003e;\
\
  unfreezeCard(\
    providerCardId: string\
  ): Promise\u003cvoid\u003e;\
\
  blockCard(\
    providerCardId: string\
  ): Promise\u003cvoid\u003e;\
\
  replaceCard(\
    request: ReplaceCardRequest\
  ): Promise\u003cReplaceCardResult\u003e;\
\
  getCardStatus(\
    providerCardId: string\
  ): Promise\u003cProviderCardStatus\u003e;\
}\
```\
\
Your application talks to:\
\
```text\
CardProvider\
```\
\
rather than:\
\
```text\
ProviderA\
ProviderB\
ProviderC\
```\
\
throughout the codebase.\
\
---\
\
# 24.6 Card provider types\
\
Create:\
\
```text id=\"m9f4qz\"\
src/integrations/cards/types.ts\
```\
\
```ts\
export interface IssueCardRequest {\
  customerReference: string;\
\
  cardholderName: string;\
\
  cardType: \"PHYSICAL\" | \"VIRTUAL\";\
\
  currency: string;\
\
  productCode: string;\
}\
\
export interface IssueCardResult {\
  providerCardId: string;\
\
  maskedPan: string;\
\
  lastFour: string;\
\
  expiryMonth: number;\
\
  expiryYear: number;\
}\
\
export interface ActivateCardRequest {\
  providerCardId: string;\
}\
\
export interface ReplaceCardRequest {\
  providerCardId: string;\
\
  reason:\
    | \"LOST\"\
    | \"STOLEN\"\
    | \"DAMAGED\"\
    | \"EXPIRED\"\
    | \"COMPROMISED\";\
}\
\
export interface ReplaceCardResult {\
  providerCardId: string;\
}\
\
export type ProviderCardStatus =\
  | \"PENDING\"\
  | \"ACTIVE\"\
  | \"FROZEN\"\
  | \"BLOCKED\"\
  | \"EXPIRED\"\
  | \"CLOSED\";\
```\
\
---\
\
# 24.7 Card status transition engine\
\
Create:\
\
```text id=\"l9h5f1\"\
src/domain/cards/transitions.ts\
```\
\
```ts\
import type { CardStatus } from \"./status\";\
\
const transitions: Record\u003c\
  CardStatus,\
  CardStatus[]\
\u003e = {\
  ORDERED: [\
    \"ISSUED\",\
    \"CLOSED\",\
  ],\
\
  ISSUED: [\
    \"DELIVERED\",\
    \"CLOSED\",\
  ],\
\
  DELIVERED: [\
    \"ACTIVATED\",\
    \"CLOSED\",\
  ],\
\
  ACTIVATED: [\
    \"ACTIVE\",\
    \"CLOSED\",\
  ],\
\
  ACTIVE: [\
    \"FROZEN\",\
    \"BLOCKED\",\
    \"EXPIRED\",\
    \"REPLACEMENT_PENDING\",\
    \"CLOSED\",\
  ],\
\
  FROZEN: [\
    \"ACTIVE\",\
    \"BLOCKED\",\
    \"CLOSED\",\
  ],\
\
  BLOCKED: [\
    \"REPLACEMENT_PENDING\",\
    \"CLOSED\",\
  ],\
\
  EXPIRED: [\
    \"REPLACEMENT_PENDING\",\
    \"CLOSED\",\
  ],\
\
  REPLACEMENT_PENDING: [\
    \"CLOSED\",\
  ],\
\
  CLOSED: [],\
};\
\
export function canTransition(\
  from: CardStatus,\
  to: CardStatus\
): boolean {\
  return transitions[from].includes(to);\
}\
\
export function assertCardTransition(\
  from: CardStatus,\
  to: CardStatus\
): void {\
  if (!canTransition(from, to)) {\
    throw new Error(\
      `INVALID_CARD_TRANSITION:${from}:${to}`\
    );\
  }\
}\
```\
\
---\
\
# 24.8 Card status history\
\
Create:\
\
```text id=\"y6r2t1\"\
supabase/migrations/047_card_status_history.sql\
```\
\
```sql\
create table if not exists public.card_status_history (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    card_id uuid not null\
        references public.cards(id)\
        on delete restrict,\
\
    previous_status public.card_status,\
\
    new_status public.card_status not null,\
\
    reason text,\
\
    actor_user_id uuid,\
\
    source text not null\
        default 'APPLICATION',\
\
    metadata jsonb not null\
        default '{}'::jsonb,\
\
    created_at timestamptz not null\
        default now()\
);\
\
create index card_status_history_card_idx\
on public.card_status_history(card_id);\
\
create index card_status_history_created_idx\
on public.card_status_history(created_at);\
```\
\
Now the bank can answer:\
\
```text\
Who froze the card?\
When?\
Why?\
Was it customer initiated?\
Was it fraud automation?\
Was it an operations employee?\
Was it the provider?\
```\
\
---\
\
# 24.9 Card controls\
\
Customers should be able to control individual transaction categories.\
\
Create:\
\
```text id=\"f6q0xv\"\
supabase/migrations/048_card_controls.sql\
```\
\
```sql\
create table if not exists public.card_controls (\
    card_id uuid primary key\
        references public.cards(id)\
        on delete restrict,\
\
    online_enabled boolean not null\
        default true,\
\
    contactless_enabled boolean not null\
        default true,\
\
    atm_enabled boolean not null\
        default true,\
\
    international_enabled boolean not null\
        default true,\
\
    cash_withdrawal_enabled boolean not null\
        default true,\
\
    merchant_category_restrictions jsonb not null\
        default '[]'::jsonb,\
\
    country_restrictions jsonb not null\
        default '[]'::jsonb,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now()\
);\
```\
\
---\
\
# 24.10 Why controls must be evaluated server-side\
\
The customer might see:\
\
```text\
Online payments: OFF\
```\
\
in the UI.\
\
But an attacker can simply call:\
\
```text\
POST /api/card/authorize\
```\
\
directly.\
\
Therefore the authorization engine must perform:\
\
```text\
card_controls.online_enabled\
```\
\
itself.\
\
The UI is not a security boundary.\
\
---\
\
# 24.11 Card spending limits\
\
Create:\
\
```text id=\"a8frf3\"\
supabase/migrations/049_card_limits.sql\
```\
\
```sql\
create table if not exists public.card_limits (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    card_id uuid not null\
        references public.cards(id)\
        on delete restrict,\
\
    currency text not null,\
\
    per_transaction_limit numeric(24,8),\
\
    daily_limit numeric(24,8),\
\
    monthly_limit numeric(24,8),\
\
    daily_used numeric(24,8) not null\
        default 0,\
\
    monthly_used numeric(24,8) not null\
        default 0,\
\
    created_at timestamptz not null\
        default now(),\
\
    updated_at timestamptz not null\
        default now(),\
\
    unique(card_id, currency)\
);\
```\
\
---\
\
# 24.12 Limits should not be naïvely counters\
\
Avoid simply doing:\
\
```text\
daily_used += amount\
```\
\
without accounting for:\
\
```text\
refunds\
reversals\
failed authorizations\
partial captures\
expired holds\
time-zone boundaries\
concurrent authorizations\
```\
\
A stronger design is:\
\
```text\
authorization/capture history\
        ↓\
limit calculation\
        ↓\
current spend\
```\
\
with carefully controlled materialized counters where performance requires them.\
\
Counters can be projections.\
\
The financial transaction history remains authoritative.\
\
---\
\
# 24.13 Card spending policy\
\
Create:\
\
```text id=\"n8p1xj\"\
src/domain/cards/card-limit-policy.ts\
```\
\
```ts\
export interface CardLimitContext {\
  amount: string;\
\
  currency: string;\
\
  perTransactionLimit?: string;\
\
  dailyLimit?: string;\
\
  dailyUsed: string;\
\
  monthlyLimit?: string;\
\
  monthlyUsed: string;\
}\
\
export function assertCardLimit(\
  context: CardLimitContext\
): void {\
  if (\
    context.perTransactionLimit \u0026\u0026\
    BigInt(context.amount) \u003e\
      BigInt(context.perTransactionLimit)\
  ) {\
    throw new Error(\"CARD_TRANSACTION_LIMIT_EXCEEDED\");\
  }\
\
  if (\
    context.dailyLimit \u0026\u0026\
    BigInt(context.dailyUsed) +\
      BigInt(context.amount) \u003e\
      BigInt(context.dailyLimit)\
  ) {\
    throw new Error(\"CARD_DAILY_LIMIT_EXCEEDED\");\
  }\
\
  if (\
    context.monthlyLimit \u0026\u0026\
    BigInt(context.monthlyUsed) +\
      BigInt(context.amount) \u003e\
      BigInt(context.monthlyLimit)\
  ) {\
    throw new Error(\"CARD_MONTHLY_LIMIT_EXCEEDED\");\
  }\
}\
```\
\
For real financial amounts, use the project's established decimal/money abstraction rather than `BigInt` directly for fractional currency values.\
\
The important point is: **never use JavaScript floating-point arithmetic for money.**\
\
---\
\
# 24.14 Card activation\
\
Activation should require sufficient authentication.\
\
Flow:\
\
```text\
Card delivered\
      ↓\
Customer opens card\
      ↓\
Activation\
      ↓\
Strong authentication\
      ↓\
Provider activation\
      ↓\
Card ACTIVE\
```\
\
Create:\
\
```text id=\"7a6z7u\"\
src/application/cards/activate-card.ts\
```\
\
```ts\
export interface ActivateCardDependencies {\
  cardRepository: {\
    findOwned(\
      customerId: string,\
      cardId: string\
    ): Promise\u003cany\u003e;\
\
    updateStatus(\
      cardId: string,\
      status: string\
    ): Promise\u003cvoid\u003e;\
  };\
\
  provider: {\
    activateCard(\
      providerCardId: string\
    ): Promise\u003cvoid\u003e;\
  };\
}\
\
export async function activateCard(\
  customerId: string,\
  cardId: string,\
  deps: ActivateCardDependencies\
) {\
  const card =\
    await deps.cardRepository.findOwned(\
      customerId,\
      cardId\
    );\
\
  if (!card) {\
    throw new Error(\"CARD_NOT_FOUND\");\
  }\
\
  if (card.status !== \"DELIVERED\") {\
    throw new Error(\
      \"CARD_CANNOT_BE_ACTIVATED\"\
    );\
  }\
\
  await deps.provider.activateCard(\
    card.providerCardId\
  );\
\
  await deps.cardRepository.updateStatus(\
    card.id,\
    \"ACTIVE\"\
  );\
\
  return {\
    cardId: card.id,\
    status: \"ACTIVE\",\
  };\
}\
```\
\
In production, the provider call and internal state transition need an explicit failure/retry model rather than assuming the provider call always succeeds.\
\
---\
\
# 24.15 Freeze vs block\
\
These are different.\
\
### Freeze\
\
Temporary:\
\
```text\
ACTIVE\
  ↓\
FROZEN\
  ↓\
ACTIVE\
```\
\
Example:\
\
```text\
Customer suspects temporary misuse.\
```\
\
### Block\
\
Permanent security action:\
\
```text\
ACTIVE\
  ↓\
BLOCKED\
```\
\
Typically followed by:\
\
```text\
replacement\
```\
\
A blocked card should not simply be unblocked like a frozen card.\
\
---\
\
# 24.16 Freeze API\
\
Create:\
\
```text id=\"5l7xdr\"\
src/application/cards/freeze-card.ts\
```\
\
```ts\
export async function freezeCard(\
  customerId: string,\
  cardId: string,\
  deps: {\
    cardRepository: any;\
    provider: any;\
  }\
) {\
  const card =\
    await deps.cardRepository.findOwned(\
      customerId,\
      cardId\
    );\
\
  if (!card) {\
    throw new Error(\"CARD_NOT_FOUND\");\
  }\
\
  if (\
    card.status !== \"ACTIVE\"\
  ) {\
    throw new Error(\
      \"CARD_CANNOT_BE_FROZEN\"\
    );\
  }\
\
  await deps.provider.freezeCard(\
    card.providerCardId\
  );\
\
  await deps.cardRepository.updateStatus(\
    card.id,\
    \"FROZEN\"\
  );\
\
  return {\
    cardId: card.id,\
    status: \"FROZEN\",\
  };\
}\
```\
\
---\
\
# 24.17 Unfreeze\
\
```text id=\"t6w5s0\"\
FROZEN\
   ↓\
authentication\
   ↓\
risk checks\
   ↓\
provider\
   ↓\
ACTIVE\
```\
\
A high-risk account may require additional verification before unfreezing.\
\
For example:\
\
```text\
recent device change\
+\
recent password reset\
+\
card frozen after fraud alert\
```\
\
could require stronger authentication or staff review.\
\
---\
\
# 24.18 Lost or stolen card\
\
Flow:\
\
```text\
Customer\
   ↓\
Report lost/stolen\
   ↓\
Card immediately blocked\
   ↓\
Existing authorizations handled\
   ↓\
Replacement requested\
   ↓\
New card issued\
```\
\
Do not wait for physical replacement before blocking a stolen card.\
\
---\
\
# 24.19 Card replacement\
\
Create:\
\
```text id=\"9v0c3g\"\
supabase/migrations/050_card_replacements.sql\
```\
\
```sql\
create type public.card_replacement_reason as enum (\
    'LOST',\
    'STOLEN',\
    'DAMAGED',\
    'EXPIRED',\
    'COMPROMISED'\
);\
\
create table if not exists public.card_replacements (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    old_card_id uuid not null\
        references public.cards(id)\
        on delete restrict,\
\
    new_card_id uuid\
        references public.cards(id)\
        on delete restrict,\
\
    reason public.card_replacement_reason\
        not null,\
\
    status text not null\
        default 'REQUESTED',\
\
    requested_by uuid,\
\
    created_at timestamptz not null\
        default now(),\
\
    completed_at timestamptz\
);\
```\
\
---\
\
# 24.20 Replacement state\
\
```text\
REQUESTED\
   ↓\
APPROVED\
   ↓\
CARD_ORDERED\
   ↓\
CARD_ISSUED\
   ↓\
DELIVERED\
   ↓\
ACTIVATED\
   ↓\
COMPLETED\
```\
\
If provider ordering fails:\
\
```text\
REQUESTED\
   ↓\
FAILED\
```\
\
with retry capability.\
\
---\
\
# 24.21 Virtual cards\
\
Virtual cards should use the same underlying lifecycle but may have different controls.\
\
Example:\
\
```text\
Virtual Card\
├── online enabled\
├── ATM disabled\
├── contactless disabled\
└── international optional\
```\
\
A virtual card should not automatically inherit every physical-card capability.\
\
---\
\
# 24.22 Single-use virtual cards\
\
If the bank offers disposable virtual cards, model their lifecycle separately.\
\
```text\
ACTIVE\
   ↓\
USED\
   ↓\
CLOSED\
```\
\
The authorization engine should ensure the card cannot be reused after its permitted use.\
\
---\
\
# 24.23 Card tokenization\
\
Modern card ecosystems can involve multiple token types.\
\
Separate:\
\
```text\
Physical PAN\
Network token\
Wallet token\
Provider token\
Merchant token\
```\
\
Do not assume:\
\
```text\
token == PAN\
```\
\
Create:\
\
```text id=\"9d2t6j\"\
supabase/migrations/051_card_tokens.sql\
```\
\
```sql\
create table if not exists public.card_tokens (\
    id uuid primary key\
        default gen_random_uuid(),\
\
    card_id uuid not null\
        references public.cards(id)\
        on delete restrict,\
\
    token_type text not null,\
\
    provider text not null,\
\
    provider_token_reference text not null,\
\
    device_reference text,\
\
    status text not null\
        default 'ACTIVE',\
\
    created_at timestamptz not null\
        default now(),\
\
    revoked_at timestamptz\
);\
\
create unique index card_tokens_provider_ref_idx\
on public.card_tokens(\
    provider,\
    provider_token_reference\
);\
\
create index card_tokens_card_idx\
on public.card_tokens(card_id);\
```\
\
---\
\
# 24.24 Device wallet provisioning\
\
If integrating with a digital wallet:\
\
```text\
Customer\
   ↓\
Select card\
   ↓\
Provision token\
   ↓\
Provider verification\
   ↓\
Device authentication\
   ↓\
Token activated\
```\
\
The token should be independently revocable.\
\
For example:\
\
```text\
Physical card:\
ACTIVE\
\
Phone token:\
REVOKED\
```\
\
The physical card can remain active.\
\
---\
\
# 24.25 Card controls API\
\
Structure:\
\
```text id=\"0b9jj3\"\
src/app/api/cards/[cardId]/controls/\
├── route.ts\
├── online/\
│   └── route.ts\
├── contactless/\
│   └── route.ts\
├── atm/\
│   └── route.ts\
└── international/\
    └── route.ts\
```\
\
But you can also expose a single controlled endpoint:\
\
```http\
PATCH /api/cards/:cardId/controls\
```\
\
with:\
\
```json\
{\
  \"onlineEnabled\": false,\
  \"contactlessEnabled\": true,\
  \"atmEnabled\": true,\
  \"internationalEnabled\": false\
}\
```\
\
The server validates which controls the authenticated customer is permitted to change.\
\
---\
\
# 24.26 Card ownership\
\
Every card query must be scoped:\
\
```text\
customer_id = authenticated customer\
```\
\
Never:\
\
```ts\
supabase\
  .from(\"cards\")\
  .select(\"*\")\
  .eq(\"id\", cardId);\
```\
\
without verifying ownership through RLS/server authorization.\
\
The repository should expose:\
\
```ts\
findOwned(\
  customerId: string,\
  cardId: string\
)\
```\
\
rather than a generic customer-facing:\
\
```ts\
findById(cardId)\
```\
\
---\
\
# 24.27 Card RLS\
\
Create:\
\
```text id=\"e3d3ce\"\
supabase/migrations/052_card_rls.sql\
```\
\
```sql\
alter table public.cards\
enable row level security;\
\
create policy \"customers_can_read_own_cards\"\
on public.cards\
for select\
to authenticated\
using (\
    customer_id = auth.uid()\
);\
\
alter table public.card_controls\
enable row level security;\
\
create policy \"customers_can_read_own_card_controls\"\
on public.card_controls\
for select\
to authenticated\
using (\
    exists (\
        select 1\
        from public.cards c\
        where c.id = card_controls.card_id\
          and c.customer_id = auth.uid()\
    )\
);\
```\
\
For sensitive mutations, use controlled server actions rather than allowing arbitrary client updates.\
\
---\
\
# 24.28 Card authorization integration\
\

