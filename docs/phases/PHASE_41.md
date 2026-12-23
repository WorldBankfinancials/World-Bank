# Phase 41:

Phase 41:\
\
```text\
422_investment_profiles.sql\
423_investment_accounts.sql\
424_investment_account_permissions.sql\
425_investment_products_advanced.sql\
426_security_master.sql\
427_security_identifiers.sql\
428_security_prices.sql\
429_security_price_sources.sql\
430_market_venues.sql\
431_broker_accounts.sql\
432_broker_connections.sql\
433_order_rules.sql\
434_investment_orders_advanced.sql\
435_order_events.sql\
436_order_allocations.sql\
437_trade_executions.sql\
438_trade_confirmations.sql\
439_clearing_transactions.sql\
440_investment_settlements.sql\
441_custody_accounts.sql\
442_custody_positions.sql\
443_investment_positions.sql\
444_investment_lots.sql\
445_position_movements.sql\
446_portfolio_valuations.sql\
447_portfolio_snapshots.sql\
448_investment_income.sql\
449_dividends.sql\
450_interest_income.sql\
451_corporate_actions.sql\
452_corporate_action_events.sql\
453_corporate_action_allocations.sql\
454_investment_transfers.sql\
455_investment_fees.sql\
456_investment_tax_events.sql\
457_investment_cost_basis.sql\
458_portfolio_performance.sql\
459_suitability_assessments.sql\
460_investment_restrictions.sql\
461_investment_reconciliation.sql\
462_investment_exceptions.sql\
463_investment_rls.sql\
464_investment_indexes.sql\
465_investment_functions.sql\
```\
\
---\
\
# 42.4 — INVESTMENT PROFILE\
\
Not every banking customer should automatically be permitted to trade every investment.\
\
Create:\
\
```text\
Investment Profile\
```\
\
containing:\
\
```text\
Customer\
Experience level\
Risk tolerance\
Investment objective\
Investment horizon\
Liquidity needs\
Knowledge assessment\
Suitability status\
Approved product categories\
Restrictions\
Assessment version\
Assessment date\
Expiry/review date\
```\
\
---\
\
# 42.5 — INVESTMENT ACCOUNT\
\
An investment account is distinct from the customer's ordinary bank account.\
\
```sql\
create table public.investment_accounts (\
  id uuid primary key default gen_random_uuid(),\
\
  customer_id uuid not null,\
\
  account_reference text not null unique,\
\
  base_currency text not null,\
\
  status text not null\
    check (status in (\
      'PENDING',\
      'ACTIVE',\
      'RESTRICTED',\
      'SUSPENDED',\
      'CLOSED'\
    )),\
\
  custody_model text not null\
    check (custody_model in (\
      'INTERNAL',\
      'EXTERNAL_CUSTODIAN',\
      'OMNIBUS',\
      'SEGREGATED'\
    )),\
\
  created_at timestamptz not null default now(),\
\
  closed_at timestamptz\
);\
```\
\
---\
\
# 42.6 — SECURITY MASTER\
\
The security master is the authoritative instrument reference.\
\
```text\
Security\
 ├── Identity\
 ├── Classification\
 ├── Currency\
 ├── Market\
 ├── Issuer\
 ├── Identifiers\
 ├── Trading status\
 ├── Settlement rules\
 └── Corporate actions\
```\
\
Do not identify securities by display name alone.\
\
---\
\
# 42.7 — SECURITY IDENTIFIERS\
\
Support identifiers such as:\
\
```text\
ISIN\
CUSIP\
SEDOL\
Ticker\
Exchange symbol\
Internal security ID\
Provider security ID\
```\
\
A security can have multiple identifiers.\
\
```sql\
create table public.security_identifiers (\
  id uuid primary key default gen_random_uuid(),\
\
  security_id uuid not null,\
\
  identifier_type text not null,\
\
  identifier_value text not null,\
\
  source text,\
\
  is_primary boolean not null default false,\
\
  unique(identifier_type, identifier_value)\
);\
```\
\
---\
\
# 42.8 — SECURITY TYPES\
\
Support configuration-driven categories:\
\
```text\
EQUITY\
BOND\
ETF\
MUTUAL_FUND\
MONEY_MARKET\
TREASURY_SECURITY\
CERTIFICATE_OF_DEPOSIT\
COMMERCIAL_PAPER\
OTHER_FIXED_INCOME\
```\
\
The architecture should allow additional instrument types without redesigning the portfolio engine.\
\
---\
\
# 42.9 — MARKET VENUES\
\
```sql\
create table public.market_venues (\
  id uuid primary key default gen_random_uuid(),\
\
  code text not null unique,\
\
  name text not null,\
\
  country_code text,\
\
  timezone text,\
\
  trading_calendar text,\
\
  status text not null\
    check (status in (\
      'ACTIVE',\
      'SUSPENDED',\
      'CLOSED'\
    ))\
);\
```\
\
Trading calendars are important for:\
\
```text\
Market holidays\
Weekends\
Opening hours\
Closing hours\
Settlement dates\
```\
\
---\
\
# 42.10 — BROKER ABSTRACTION\
\
Never couple the investment domain directly to one broker.\
\
```ts\
export interface BrokerProvider {\
  submitOrder(\
    request: SubmitBrokerOrderRequest\
  ): Promise\u003cBrokerOrderResult\u003e;\
\
  cancelOrder(\
    providerOrderReference: string\
  ): Promise\u003cBrokerOrderStatus\u003e;\
\
  getOrderStatus(\
    providerOrderReference: string\
  ): Promise\u003cBrokerOrderStatus\u003e;\
\
  getExecutions(\
    providerOrderReference: string\
  ): Promise\u003cBrokerExecution[]\u003e;\
\
  getPositions(\
    request: BrokerPositionRequest\
  ): Promise\u003cBrokerPosition[]\u003e;\
\
  getCashBalance(\
    request: BrokerCashRequest\
  ): Promise\u003cBrokerCashBalance\u003e;\
}\
```\
\
---\
\
# 42.11 — MARKET DATA ABSTRACTION\
\
```ts\
export interface MarketDataProvider {\
  getQuote(\
    securityId: string\
  ): Promise\u003cSecurityQuote\u003e;\
\
  getPriceHistory(\
    request: PriceHistoryRequest\
  ): Promise\u003cSecurityPrice[]\u003e;\
\
  getReferencePrice(\
    securityId: string,\
    valuationDate: string\
  ): Promise\u003cSecurityPrice\u003e;\
}\
```\
\
Do not use market-data values as accounting truth without controlled valuation rules.\
\
---\
\
# 42.12 — ORDER\
\
The customer creates an order.\
\
```text\
BUY\
SELL\
```\
\
Potential order types:\
\
```text\
MARKET\
LIMIT\
STOP\
STOP_LIMIT\
```\
\
Exact supported types depend on the market/broker.\
\
---\
\
# 42.13 — ORDER LIFECYCLE\
\
```text\
DRAFT\
  ↓\
SUBMITTED\
  ↓\
VALIDATING\
  ↓\
ACCEPTED\
  ↓\
SENT_TO_MARKET\
  ↓\
PARTIALLY_FILLED\
  ↓\
FILLED\
  ↓\
SETTLEMENT_PENDING\
  ↓\
SETTLED\
```\
\
Alternative states:\
\
```text\
REJECTED\
FAILED\
CANCEL_REQUESTED\
CANCELLED\
EXPIRED\
```\
\
---\
\
# 42.14 — ORDER TABLE\
\
```sql\
create table public.investment_orders (\
  id uuid primary key default gen_random_uuid(),\
\
  investment_account_id uuid not null,\
\
  security_id uuid not null,\
\
  side text not null\
    check (side in ('BUY', 'SELL')),\
\
  order_type text not null,\
\
  quantity numeric(38,18),\
\
  limit_price numeric(38,18),\
\
  stop_price numeric(38,18),\
\
  currency text not null,\
\
  time_in_force text,\
\
  status text not null,\
\
  client_reference text not null,\
\
  provider_reference text,\
\
  idempotency_key text not null,\
\
  created_at timestamptz not null default now(),\
\
  unique(investment_account_id, idempotency_key)\
);\
```\
\
---\
\
# 42.15 — PRE-TRADE VALIDATION\
\
Before submitting an order:\
\
```text\
Order\
 ↓\
Account active?\
 ↓\
Security tradable?\
 ↓\
Market open?\
 ↓\
Suitability\
 ↓\
Investment restrictions\
 ↓\
Buying power\
 ↓\
Position availability for SELL\
 ↓\
Quantity validation\
 ↓\
Price validation\
 ↓\
Currency\
 ↓\
Risk\
 ↓\
Compliance\
 ↓\
Limits\
 ↓\
Broker availability\
```\
\
---\
\
# 42.16 — BUYING POWER\
\
For a buy order:\
\
```text\
Required Funds\
=\
Estimated Notional\
+\
Estimated Fees\
+\
Applicable Taxes\
```\
\
The system should reserve the required amount where appropriate.\
\
```text\
Available cash\
        ↓\
Investment hold\
        ↓\
Order\
        ↓\
Execution\
```\
\
A cancelled order releases the reservation.\
\
---\
\
# 42.17 — SELL VALIDATION\
\
For selling:\
\
```text\
Requested quantity\
≤\
Available settled quantity\
```\
\
unless the specific market and account explicitly support another model.\
\
Prevent accidental double-selling of the same position.\
\
---\
\
# 42.18 — ORDER EVENTS\
\
Every significant state transition is preserved.\
\
```sql\
create table public.order_events (\
  id uuid primary key default gen_random_uuid(),\
\
  order_id uuid not null,\
\
  previous_status text,\
\
  new_status text not null,\
\
  event_type text not null,\
\
  provider_reference text,\
\
  metadata jsonb,\
\
  occurred_at timestamptz not null default now()\
);\
```\
\
---\
\
# 42.19 — EXECUTIONS\
\
One order can produce many executions.\
\
Example:\
\
```text\
Order:\
BUY 1,000 shares\
\
Execution 1:\
400 @ ₦100\
\
Execution 2:\
300 @ ₦100.20\
\
Execution 3:\
300 @ ₦99.80\
```\
\
Therefore:\
\
```text\
ORDER ≠ EXECUTION\
```\
\
---\
\
# 42.20 — EXECUTION TABLE\
\
```sql\
create table public.trade_executions (\
  id uuid primary key default gen_random_uuid(),\
\
  order_id uuid not null,\
\
  provider_execution_reference text,\
\
  execution_time timestamptz not null,\
\
  quantity numeric(38,18) not null,\
\
  execution_price numeric(38,18) not null,\
\
  gross_amount numeric(38,18) not null,\
\
  currency text not null,\
\
  venue_id uuid,\
\
  fees numeric(38,18) not null default 0,\
\
  taxes numeric(38,18) not null default 0,\
\
  net_amount numeric(38,18) not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 42.21 — TRADE\
\
A trade can be represented as the normalized financial result of execution.\
\
```text\
Order\
 ↓\
Execution(s)\
 ↓\
Trade\
```\
\
This lets the system handle partial fills cleanly.\
\
---\
\
# 42.22 — TRADE CONFIRMATION\
\
After execution, create a trade confirmation.\
\
It should include:\
\
```text\
Trade reference\
Security\
Quantity\
Price\
Gross consideration\
Fees\
Taxes\
Net consideration\
Execution date\
Settlement date\
Currency\
Venue\
Broker\
```\
\
The confirmation becomes part of the customer's investment document center.\
\
---\
\
# 42.23 — ALLOCATION\
\
For omnibus brokerage structures:\
\
```text\
Broker execution\
      ↓\
Allocation engine\
      ↓\
Customer A\
Customer B\
Customer C\
```\
\
Allocation must be deterministic and auditable.\
\
Never allow an operator to silently move execution quantities between customers.\
\
---\
\
# 42.24 — ALLOCATION TABLE\
\
```sql\
create table public.order_allocations (\
  id uuid primary key default gen_random_uuid(),\
\
  execution_id uuid not null,\
\
  investment_account_id uuid not null,\
\
  quantity numeric(38,18) not null,\
\
  allocated_price numeric(38,18) not null,\
\
  allocated_amount numeric(38,18) not null,\
\
  fees numeric(38,18) not null default 0,\
\
  taxes numeric(38,18) not null default 0,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Invariant:\
\
```text\
Sum(customer allocations)\
=\
Execution quantity\
```\
\
---\
\
# 42.25 — CLEARING\
\
After execution:\
\
```text\
EXECUTED\
   ↓\
CLEARING\
   ↓\
SETTLEMENT\
```\
\
Do not mark a trade settled merely because it executed.\
\
---\
\
# 42.26 — SETTLEMENT\
\
Settlement contains:\
\
```text\
Trade\
Settlement date\
Cash amount\
Security quantity\
Custodian\
Settlement account\
Status\
```\
\
States:\
\
```text\
EXPECTED\
INSTRUCTED\
PROCESSING\
SETTLED\
FAILED\
PARTIALLY_SETTLED\
```\
\
---\
\
# 42.27 — CUSTODY\
\
Custody tracks where securities are held.\
\
```text\
Investment Account\
       ↓\
Custody Account\
       ↓\
Security Position\
```\
\
Custody must distinguish:\
\
```text\
Customer beneficial ownership\
≠\
Custodian account\
≠\
Broker omnibus account\
```\
\
---\
\
# 42.28 — CUSTODY POSITION\
\
```sql\
create table public.custody_positions (\
  id uuid primary key default gen_random_uuid(),\
\
  custody_account_id uuid not null,\
\
  security_id uuid not null,\
\
  quantity numeric(38,18) not null default 0,\
\
  available_quantity numeric(38,18) not null default 0,\
\
  pledged_quantity numeric(38,18) not null default 0,\
\
  pending_settlement_quantity numeric(38,18) not null default 0,\
\
  as_of timestamptz not null\
);\
```\
\
---\
\
# 42.29 — CUSTOMER POSITION\
\
The customer portfolio position is a separate read model.\
\
```text\
Custody\
   ↓\
Allocation\
   ↓\
Customer Position\
```\
\
Example:\
\
```text\
AAPL\
Quantity: 100\
Available: 80\
Pending settlement: 20\
```\
\
---\
\
# 42.30 — POSITION MOVEMENTS\
\
Never simply overwrite position history.\
\
Record:\
\
```text\
BUY\
SELL\
TRANSFER_IN\
TRANSFER_OUT\
DIVIDEND\
STOCK_SPLIT\
BONUS\
MERGER\
CORPORATE_ACTION\
ADJUSTMENT\
```\
\
Then maintain a position projection.\
\
---\
\
# 42.31 — LOT ACCOUNTING\
\
Each acquisition can create a lot.\
\
```text\
Lot A:\
100 shares @ ₦100\
\
Lot B:\
50 shares @ ₦120\
```\
\
Selling 70 shares requires a cost-basis policy.\
\
---\
\
# 42.32 — COST BASIS\
\
Support:\
\
```text\
AVERAGE_COST\
FIFO\
SPECIFIC_LOT\
```\
\
as previously established.\
\
Store:\
\
```text\
Lot\
Acquisition date\
Quantity\
Unit cost\
Total cost\
Remaining quantity\
Currency\
Source trade\
```\
\
---\
\
# 42.33 — COST BASIS TABLE\
\
```sql\
create table public.investment_lots (\
  id uuid primary key default gen_random_uuid(),\
\
  investment_account_id uuid not null,\
\
  security_id uuid not null,\
\
  source_trade_id uuid,\
\
  acquisition_date date not null,\
\
  original_quantity numeric(38,18) not null,\
\
  remaining_quantity numeric(38,18) not null,\
\
  unit_cost numeric(38,18) not null,\
\
  total_cost numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'OPEN',\
      'PARTIALLY_CLOSED',\
      'CLOSED'\
    ))\
);\
```\
\
---\
\
# 42.34 — SELL ALLOCATION\
\
If the customer sells:\
\
```text\
70 shares\
```\
\
the system must determine which lots are disposed.\
\
Example FIFO:\
\
```text\
Lot A: 100\
Sell: 70\
\
Remaining Lot A: 30\
```\
\
Specific-lot instructions require explicit authorization.\
\
---\
\
# 42.35 — REALIZED GAIN/LOSS\
\
Conceptually:\
\
```text\
Sale Proceeds\
-\
Allocated Cost Basis\
-\
Applicable Selling Costs\
=\
Realized Gain/Loss\
```\
\
Store the calculation rather than deriving historical tax figures from mutable current positions.\
\
---\
\
# 42.36 — UNREALIZED GAIN/LOSS\
\
```text\
Current Valuation\
-\
Current Cost Basis\
=\
Unrealized Gain/Loss\
```\
\
This is valuation information, not necessarily a posted accounting event.\
\
---\
\
# 42.37 — PRICE DATA\
\
Store prices with provenance.\
\
```sql\
create table public.security_prices (\
  id uuid primary key default gen_random_uuid(),\
\
  security_id uuid not null,\
\
  price numeric(38,18) not null,\
\
  currency text not null,\
\
  price_type text not null,\
\
  source text not null,\
\
  observed_at timestamptz not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
Price types may include:\
\
```text\
OPEN\
HIGH\
LOW\
CLOSE\
LAST\
NAV\
REFERENCE\
VALUATION\
```\
\
---\
\
# 42.38 — PRICE PROVENANCE\
\
For every valuation:\
\
```text\
Security\
Price\
Price source\
Observed timestamp\
Valuation timestamp\
Currency\
Methodology version\
```\
\
This is essential for reproducibility.\
\
---\
\
# 42.39 — PORTFOLIO VALUATION\
\
```text\
Position\
   ×\
Valuation Price\
   =\
Market Value\
```\
\
Portfolio:\
\
```text\
Σ security market values\
+\
cash\
+\
accrued income\
-\
applicable liabilities\
=\
portfolio value\
```\
\
The exact valuation model depends on the portfolio type.\
\
---\
\
# 42.40 — PORTFOLIO SNAPSHOT\
\
```sql\
create table public.portfolio_snapshots (\
  id uuid primary key default gen_random_uuid(),\
\
  investment_account_id uuid not null,\
\
  valuation_date date not null,\
\
  total_market_value numeric(38,18) not null,\
\
  total_cash numeric(38,18) not null,\
\
  total_cost_basis numeric(38,18) not null,\
\
  unrealized_gain_loss numeric(38,18) not null,\
\
  realized_gain_loss numeric(38,18) not null,\
\
  accrued_income numeric(38,18) not null default 0,\
\
  currency text not null,\
\
  methodology_version text not null,\
\
  created_at timestamptz not null default now()\
);\
```\
\
---\
\
# 42.41 — DIVIDENDS\
\
Dividend flow:\
\
```text\
Corporate announcement\
       ↓\
Record date\
       ↓\
Ex-date\
       ↓\
Eligibility\
       ↓\
Pay date\
       ↓\
Customer entitlement\
       ↓\
Cash / reinvestment\
       ↓\
Ledger\
```\
\
Do not pay dividends merely because a position exists on the payment date.\
\
Eligibility is based on the applicable corporate-action rules.\
\
---\
\
# 42.42 — DIVIDEND TABLE\
\
```sql\
create table public.dividends (\
  id uuid primary key default gen_random_uuid(),\
\
  security_id uuid not null,\
\
  declaration_date date,\
\
  ex_date date,\
\
  record_date date,\
\
  payment_date date not null,\
\
  amount_per_unit numeric(38,18) not null,\
\
  currency text not null,\
\
  status text not null\
    check (status in (\
      'ANNOUNCED',\
      'CONFIRMED',\
      'PROCESSING',\
      'PAID',\
      'CANCELLED'\
    ))\
);\
```\
\
---\
\
# 42.43 — CUSTOMER DIVIDEND ALLOCATION\
\
```text\
Eligible quantity\
×\
Dividend per unit\
=\
Gross dividend\
```\
\
Then:\
\
```text\
Gross dividend\
-\
Tax\
-\
Fees where applicable\
=\
Net dividend\
```\
\
Record each separately.\
\
---\
\
# 42.44 — CORPORATE ACTIONS\
\
Support:\
\
```text\
CASH_DIVIDEND\
STOCK_DIVIDEND\
STOCK_SPLIT\
REVERSE_SPLIT\
BONUS_ISSUE\
RIGHTS_ISSUE\
MERGER\
ACQUISITION\
SPIN_OFF\
TENDER_OFFER\
REDEMPTION\
DELISTING\
```\
\
---\
\
# 42.45 — CORPORATE ACTION LIFECYCLE\
\
```text\
ANNOUNCED\
   ↓\
VALIDATED\
   ↓\
ELIGIBILITY_CALCULATED\
   ↓\
CUSTOMER_INSTRUCTIONS\
   ↓\
PROCESSING\
   ↓\
ALLOCATED\
   ↓\
SETTLED\
   ↓\
RECONCILED\
```\
\
Alternative:\
\
```text\
CANCELLED\
FAILED\
```\
\
---\
\
# 42.46 — CORPORATE ACTIONS ARE NOT SIMPLE TRANSACTIONS\
\
For example, a stock split:\
\
```text\
Before:\
100 shares\
\
2-for-1 split\
\
After:\
200 shares\
```\
\
Cost basis must also be adjusted according to the applicable accounting/tax methodology.\
\
Do not treat it as a customer cash purchase.\
\
---\
\
# 42.47 — INVESTMENT TRANSFERS\
\
Support:\
\
```text\
Internal transfer\
External transfer\
Broker transfer\
Custodian transfer\
```\
\
Flow:\
\
```text\
Source Portfolio\
      ↓\
Eligibility\
      ↓\
Transfer Instruction\
      ↓\
Custody / Broker\
      ↓\
Destination\
      ↓\
Reconciliation\
```\
\
---\
\
# 42.48 — INVESTMENT FEES\
\
Separate:\
\
```text\
Broker commission\
Management fee\
Custody fee\
Platform fee\
Transaction fee\
Regulatory fee\
FX fee\
```\
\
Each should have a source and pricing version.\
\
---\
\
# 42.49 — INVESTMENT TAX EVENTS\
\
Keep tax calculations separate from investment trades.\
\
Examples:\
\
```text\
Dividend withholding\
Interest withholding\
Capital gains event\
Tax certificate\
Tax adjustment\
```\
\
The 
