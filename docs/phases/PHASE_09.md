# PHASE 9 — INVESTMENTS, MULTI-CURRENCY

PHASE 9 — INVESTMENTS, MULTI-CURRENCY \u0026 FOREIGN EXCHANGE\
\
We continue directly from the World Bank architecture. This phase adds **investment accounts and portfolios, investment products, holdings, orders, execution, valuation, dividends, corporate actions, multi-currency accounts, FX quotes, spreads, fees, exchange orders, settlement, reconciliation, ledger integration, audit, idempotency, and background jobs.** memcite\
\
---\
\
# 9.1 Investment architecture\
\
Create the investment feature as its own vertical:\
\
```text\
src/features/investments/\
├── components/\
│   ├── investment-dashboard.tsx\
│   ├── portfolio-summary.tsx\
│   ├── portfolio-card.tsx\
│   ├── investment-product-card.tsx\
│   ├── instrument-card.tsx\
│   ├── holding-card.tsx\
│   ├── holdings-table.tsx\
│   ├── order-form.tsx\
│   ├── order-amount-input.tsx\
│   ├── order-review.tsx\
│   ├── order-confirmation.tsx\
│   ├── order-status.tsx\
│   ├── investment-performance.tsx\
│   ├── performance-chart.tsx\
│   ├── transaction-list.tsx\
│   ├── dividend-list.tsx\
│   ├── corporate-action-card.tsx\
│   ├── investment-statement.tsx\
│   └── investment-fee-summary.tsx\
│\
├── actions/\
│   ├── create-investment-account.ts\
│   ├── create-portfolio.ts\
│   ├── update-portfolio.ts\
│   ├── create-order.ts\
│   ├── submit-order.ts\
│   ├── cancel-order.ts\
│   ├── execute-order.ts\
│   ├── settle-order.ts\
│   ├── redeem-investment.ts\
│   ├── transfer-investment.ts\
│   ├── process-dividend.ts\
│   └── process-corporate-action.ts\
│\
├── queries/\
│   ├── get-investment-account.ts\
│   ├── get-portfolios.ts\
│   ├── get-portfolio.ts\
│   ├── get-holdings.ts\
│   ├── get-investment-products.ts\
│   ├── get-instruments.ts\
│   ├── get-instrument-price.ts\
│   ├── get-orders.ts\
│   ├── get-investment-transactions.ts\
│   ├── get-dividends.ts\
│   └── get-performance.ts\
│\
├── services/\
│   ├── investment-account-service.ts\
│   ├── portfolio-service.ts\
│   ├── order-service.ts\
│   ├── execution-service.ts\
│   ├── valuation-service.ts\
│   ├── pricing-service.ts\
│   ├── performance-service.ts\
│   ├── dividend-service.ts\
│   ├── corporate-action-service.ts\
│   ├── settlement-service.ts\
│   └── reconciliation-service.ts\
│\
├── repositories/\
│   ├── investment-account-repository.ts\
│   ├── portfolio-repository.ts\
│   ├── holding-repository.ts\
│   ├── order-repository.ts\
│   ├── transaction-repository.ts\
│   ├── price-repository.ts\
│   └── settlement-repository.ts\
│\
├── schemas/\
│   ├── investment-account.schema.ts\
│   ├── portfolio.schema.ts\
│   ├── order.schema.ts\
│   ├── redemption.schema.ts\
│   └── transfer.schema.ts\
│\
├── types/\
│   ├── investment-account.ts\
│   ├── portfolio.ts\
│   ├── instrument.ts\
│   ├── holding.ts\
│   ├── order.ts\
│   ├── transaction.ts\
│   └── corporate-action.ts\
│\
├── constants/\
│   ├── order-status.ts\
│   ├── instrument-types.ts\
│   └── investment-status.ts\
│\
└── index.ts\
```\
\
---\
\
# 9.2 Investment domain\
\
The core investment domain belongs under:\
\
```text\
src/domain/investments/\
├── entities/\
│   ├── investment-account.ts\
│   ├── portfolio.ts\
│   ├── holding.ts\
│   ├── investment-order.ts\
│   ├── investment-transaction.ts\
│   ├── investment-product.ts\
│   └── instrument.ts\
│\
├── value-objects/\
│   ├── quantity.ts\
│   ├── unit-price.ts\
│   ├── valuation.ts\
│   ├── cost-basis.ts\
│   └── investment-money.ts\
│\
├── rules/\
│   ├── eligibility-rule.ts\
│   ├── order-validation-rule.ts\
│   ├── settlement-rule.ts\
│   ├── holding-rule.ts\
│   └── corporate-action-rule.ts\
│\
└── services/\
    ├── portfolio-valuation.ts\
    ├── cost-basis-calculator.ts\
    └── investment-performance.ts\
```\
\
This keeps investment accounting rules separate from the UI.\
\
---\
\
# 9.3 Investment account\
\
A customer should not directly own investment positions through an ordinary checking account.\
\
Create an investment account:\
\
```text\
investment_accounts\
```\
\
Example structure:\
\
```text\
id\
customer_id\
account_number\
status\
base_currency\
investment_profile_id\
risk_profile\
opened_at\
closed_at\
created_at\
updated_at\
```\
\
Possible statuses:\
\
```text\
PENDING\
ACTIVE\
RESTRICTED\
SUSPENDED\
CLOSED\
```\
\
Relationship:\
\
```text\
Customer\
   │\
   └── Investment Account\
          │\
          ├── Portfolio\
          │      ├── Holdings\
          │      ├── Orders\
          │      └── Transactions\
          │\
          └── Cash Account\
```\
\
---\
\
# 9.4 Investment products\
\
Create:\
\
```text\
src/features/investment-products/\
├── components/\
├── actions/\
├── queries/\
├── services/\
├── repositories/\
├── schemas/\
└── types/\
```\
\
Products can include:\
\
```text\
MUTUAL_FUND\
ETF\
STOCK\
BOND\
TREASURY_SECURITY\
FIXED_INCOME\
MONEY_MARKET\
TERM_PRODUCT\
OTHER\
```\
\
Do not assume every product is available in every jurisdiction.\
\
The database:\
\
```text\
investment_products\
```\
\
Fields:\
\
```text\
id\
name\
code\
description\
product_type\
issuer_id\
currency_code\
minimum_investment\
maximum_investment\
risk_level\
status\
available_from\
available_until\
created_at\
updated_at\
```\
\
---\
\
# 9.5 Instrument master\
\
An investment product and an individual tradable instrument are not always the same thing.\
\
Create:\
\
```text\
investment_instruments\
```\
\
Example:\
\
```text\
id\
product_id\
symbol\
isin\
cusip\
instrument_type\
issuer_name\
currency_code\
exchange_code\
country_code\
status\
created_at\
updated_at\
```\
\
Possible instrument types:\
\
```text\
EQUITY\
BOND\
ETF\
FUND\
TREASURY\
MONEY_MARKET\
CERTIFICATE\
OTHER\
```\
\
---\
\
# 9.6 Market prices\
\
Never allow users to manually alter investment prices.\
\
Create:\
\
```text\
instrument_prices\
instrument_price_history\
```\
\
Example:\
\
```text\
instrument_prices\
\
id\
instrument_id\
price\
currency_code\
price_timestamp\
source\
source_reference\
is_official\
created_at\
```\
\
Historical:\
\
```text\
instrument_price_history\
\
id\
instrument_id\
price\
open_price\
high_price\
low_price\
close_price\
volume\
currency_code\
price_timestamp\
source\
```\
\
The application should distinguish:\
\
```text\
REFERENCE PRICE\
CUSTOMER QUOTE\
EXECUTION PRICE\
VALUATION PRICE\
```\
\
They are not necessarily identical.\
\
---\
\
# 9.7 Portfolio\
\
A customer can have multiple portfolios.\
\
```text\
portfolios\
```\
\
Example:\
\
```text\
id\
investment_account_id\
name\
portfolio_type\
base_currency\
status\
created_at\
updated_at\
```\
\
Possible types:\
\
```text\
GENERAL\
RETIREMENT\
GOAL_BASED\
MANAGED\
SELF_DIRECTED\
```\
\
Portfolio:\
\
```text\
Portfolio\
│\
├── Cash\
├── Holding A\
├── Holding B\
├── Holding C\
└── Holding D\
```\
\
---\
\
# 9.8 Holdings\
\
Create:\
\
```text\
portfolio_holdings\
```\
\
Fields:\
\
```text\
id\
portfolio_id\
instrument_id\
quantity\
available_quantity\
blocked_quantity\
average_cost\
total_cost\
market_value\
unrealized_gain_loss\
realized_gain_loss\
currency_code\
last_valued_at\
status\
created_at\
updated_at\
```\
\
Example:\
\
```text\
Portfolio\
│\
├── Instrument A\
│   Quantity: 100\
│\
├── Instrument B\
│   Quantity: 50\
│\
└── Instrument C\
    Quantity: 25\
```\
\
---\
\
# 9.9 Holdings must not be treated like a simple balance\
\
For example:\
\
```text\
100 shares × $25 = $2,500 market value\
```\
\
But the system should separately maintain:\
\
```text\
Quantity\
Average cost\
Total cost\
Current price\
Market value\
Realized P\u0026L\
Unrealized P\u0026L\
Fees\
Taxes\
Dividends\
```\
\
This is essential for accurate statements.\
\
---\
\
# 9.10 Investment orders\
\
Create:\
\
```text\
investment_orders\
```\
\
Fields:\
\
```text\
id\
investment_account_id\
portfolio_id\
instrument_id\
order_type\
side\
quantity\
notional_amount\
limit_price\
estimated_price\
executed_quantity\
remaining_quantity\
executed_price\
currency_code\
status\
external_reference\
idempotency_key\
created_at\
submitted_at\
executed_at\
settled_at\
cancelled_at\
```\
\
Order sides:\
\
```text\
BUY\
SELL\
```\
\
Order types can include:\
\
```text\
MARKET\
LIMIT\
```\
\
Additional types can be added when the actual investment provider supports them.\
\
---\
\
# 9.11 Investment order state machine\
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
SETTLED\
```\
\
Failure paths:\
\
```text\
SUBMITTED\
   ↓\
REJECTED\
```\
\
or:\
\
```text\
SENT_TO_MARKET\
   ↓\
FAILED\
```\
\
Cancellation:\
\
```text\
SUBMITTED\
      ↓\
CANCEL_REQUESTED\
      ↓\
CANCELLED\
```\
\
The state machine should be enforced by backend services rather than trusted to the frontend.\
\
---\
\
# 9.12 Investment order workflow\
\
```text\
Customer\
↓\
Investment Dashboard\
↓\
Select Instrument\
↓\
Select BUY / SELL\
↓\
Enter Quantity\
↓\
Get Price\
↓\
Calculate Estimated Amount\
↓\
Calculate Fees\
↓\
Check Eligibility\
↓\
Check Available Cash / Holdings\
↓\
Risk Assessment\
↓\
Authentication / Step-Up\
↓\
Create Order\
↓\
Idempotency Check\
↓\
Submit Order\
↓\
Broker / Exchange / Custodian\
↓\
Execution\
↓\
Settlement\
↓\
Update Holdings\
↓\
Ledger\
↓\
Audit\
↓\
Outbox\
↓\
Notification\
```\
\
---\
\
# 9.13 Investment provider abstraction\
\
Do not hard-code one broker.\
\
```text\
src/integrations/investments/\
├── interfaces/\
│   ├── investment-provider.ts\
│   ├── market-data-provider.ts\
│   ├── custody-provider.ts\
│   └── settlement-provider.ts\
│\
├── providers/\
│   ├── provider-a/\
│   ├── provider-b/\
│   └── index.ts\
│\
└── errors/\
    └── investment-provider-errors.ts\
```\
\
Interface:\
\
```ts\
export interface InvestmentProvider {\
  submitOrder(\
    request: SubmitInvestmentOrderRequest\
  ): Promise\u003cProviderOrderResult\u003e;\
\
  cancelOrder(\
    providerOrderId: string\
  ): Promise\u003cvoid\u003e;\
\
  getOrderStatus(\
    providerOrderId: string\
  ): Promise\u003cProviderOrderStatus\u003e;\
\
  getPositions(\
    accountReference: string\
  ): Promise\u003cProviderPosition[]\u003e;\
}\
```\
\
This allows World Bank to change providers without rewriting the banking domain.\
\
---\
\
# 9.14 Investment transactions\
\
Create:\
\
```text\
investment_transactions\
```\
\
Types:\
\
```text\
BUY\
SELL\
DIVIDEND\
INTEREST\
FEE\
TAX\
TRANSFER_IN\
TRANSFER_OUT\
CORPORATE_ACTION\
ADJUSTMENT\
```\
\
Fields:\
\
```text\
id\
investment_account_id\
portfolio_id\
instrument_id\
order_id\
transaction_type\
quantity\
price\
gross_amount\
fees\
taxes\
net_amount\
currency_code\
settlement_date\
transaction_date\
external_reference\
created_at\
```\
\
---\
\
# 9.15 Investment settlement\
\
Create:\
\
```text\
investment_settlements\
investment_settlement_items\
```\
\
Example:\
\
```text\
Order\
 ↓\
Execution\
 ↓\
Settlement Instruction\
 ↓\
Cash Settlement\
 ↓\
Security Settlement\
 ↓\
Holding Update\
```\
\
Settlement states:\
\
```text\
PENDING\
INSTRUCTED\
PROCESSING\
SETTLED\
FAILED\
REVERSED\
```\
\
---\
\
# 9.16 Investment ledger integration\
\
Investment transactions must connect to the accounting ledger.\
\
For example, a simplified purchase:\
\
```text\
Customer cash account\
        ↓\
Investment purchase\
        ↓\
Investment asset/custody account\
```\
\
Conceptually:\
\
```text\
Debit:\
Investment Asset\
\
Credit:\
Customer Investment Cash\
```\
\
The exact chart of accounts depends on how World Bank legally/accountingly represents customer assets.\
\
Fees can be separately recorded:\
\
```text\
Debit:\
Customer Cash\
\
Credit:\
Investment Fee Revenue\
```\
\
The accounting design must be reviewed against the institution's actual accounting and custody model.\
\
---\
\
# 9.17 Investment performance\
\
Create:\
\
```text\
src/features/investments/services/performance-service.ts\
```\
\
Calculate:\
\
```text\
total_contributions\
total_withdrawals\
current_value\
realized_gain_loss\
unrealized_gain_loss\
fees\
taxes\
dividends\
total_return\
```\
\
Do not calculate performance solely from the current balance.\
\
You need transaction history.\
\
---\
\
# 9.18 Cost basis\
\
Create:\
\
```text\
src/domain/investments/services/cost-basis-calculator.ts\
```\
\
Possible policies:\
\
```text\
AVERAGE_COST\
FIFO\
SPECIFIC_LOT\
```\
\
The actual policy should be configurable based on product/account/jurisdiction.\
\
Example:\
\
```text\
Buy 100 @ $10\
Buy 100 @ $20\
\
Total cost = $3,000\
Quantity = 200\
\
Average cost = $15\
```\
\
Selling 50 units requires the configured cost-basis method.\
\
---\
\
# 9.19 Dividends\
\
Create:\
\
```text\
dividends\
dividend_events\
dividend_payments\
```\
\
Workflow:\
\
```text\
Issuer\
↓\
Dividend Event\
↓\
Eligibility / Record Date\
↓\
Calculate Customer Entitlement\
↓\
Withholding Tax\
↓\
Net Dividend\
↓\
Customer Cash\
↓\
Ledger\
↓\
Audit\
↓\
Notification\
```\
\
---\
\
# 9.20 Corporate actions\
\
Create:\
\
```text\
corporate_actions\
corporate_action_events\
corporate_action_allocations\
```\
\
Examples:\
\
```text\
STOCK_SPLIT\
REVERSE_SPLIT\
BONUS\
MERGER\
ACQUISITION\
RIGHTS_ISSUE\
TENDER\
DIVIDEND\
SPIN_OFF\
```\
\
Workflow:\
\
```text\
Corporate Action\
↓\
Identify eligible holdings\
↓\
Calculate allocation\
↓\
Create customer allocation\
↓\
Update holdings\
↓\
Post accounting\
↓\
Reconcile\
```\
\
Never directly overwrite historical investment transactions.\
\
---\
\
# 9.21 Investment reconciliation\
\
Create:\
\
```text\
src/features/investment-reconciliation/\
├── services/\
├── repositories/\
├── actions/\
└── types/\
```\
\
Compare:\
\
```text\
Internal Holdings\
        VS\
Custodian Holdings\
```\
\
and:\
\
```text\
Internal Cash\
        VS\
Custodian Cash\
```\
\
and:\
\
```text\
Internal Transactions\
        VS\
External Transactions\
```\
\
Mismatch:\
\
```text\
MATCHED\
MISSING_INTERNAL\
MISSING_EXTERNAL\
QUANTITY_MISMATCH\
PRICE_MISMATCH\
CASH_MISMATCH\
DATE_MISMATCH\
STATUS_MISMATCH\
```\
\
---\
\
# 9.22 Multi-currency architecture\
\
Now create:\
\
```text\
src/features/currency/\
├── components/\
│   ├── currency-account-card.tsx\
│   ├── currency-balance.tsx\
│   ├── currency-selector.tsx\
│   ├── exchange-form.tsx\
│   ├── exchange-rate-display.tsx\
│   ├── exchange-quote.tsx\
│   ├── exchange-review.tsx\
│   ├── exchange-confirmation.tsx\
│   └── exchange-history.tsx\
│\
├── actions/\
│   ├── create-currency-account.ts\
│   ├── create-exchange-quote.ts\
│   ├── create-exchange-order.ts\
│   ├── execute-exchange.ts\
│   ├── cancel-exchange.ts\
│   └── reverse-exchange.ts\
│\
├── queries/\
│   ├── get-currencies.ts\
│   ├── get-currency-accounts.ts\
│   ├── get-currency-balance.ts\
│   ├── get-exchange-rate.ts\
│   ├── get-exchange-quote.ts\
│   └── get-exchange-history.ts\
│\
├── services/\
│   ├── currency-account-service.ts\
│   ├── exchange-rate-service.ts\
│   ├── quote-service.ts\
│   ├── exchange-service.ts\
│   ├── spread-service.ts\
│   └── currency-reconciliation-service.ts\
│\
├── repositories/\
├── schemas/\
├── types/\
└── constants/\
```\
\
---\
\
# 9.23 Supported currencies\
\
Create:\
\
```text\
currencies\
```\
\
Fields:\
\
```text\
id\
code\
numeric_code\
name\
symbol\
decimal_places\
minor_unit\
status\
country_count\
created_at\
updated_at\
```\
\
Examples:\
\
```text\
NGN\
USD\
EUR\
GBP\
CAD\
AUD\
CHF\
JPY\
CNY\
```\
\
The actual supported list should be configuration-driven.\
\
---\
\
# 9.24 Currency accounts\
\
A customer can have:\
\
```text\
Customer\
│\
├── NGN Account\
├── USD Account\
├── EUR Account\
└── GBP Account\
```\
\
Create:\
\
```text\
currency_accounts\
```\
\
Fields:\
\
```text\
id\
customer_id\
account_id\
currency_code\
available_balance\
ledger_balance\
pending_balance\
held_balance\
status\
created_at\
updated_at\
```\
\
The important rule:\
\
\u003e A balance belongs to a specific currency.\
\
Do not create:\
\
```text\
total_balance = 500000\
```\
\
without identifying the currency.\
\
Instead:\
\
```text\
NGN = 500,000\
USD = 1,000\
EUR = 750\
```\
\
---\
\
# 9.25 Currency ledger architecture\
\
The ledger should maintain currency-specific postings.\
\
Example:\
\
```text\
Currency: USD\
\
Debit USD 1,000\
Credit USD 1,000\
```\
\
and:\
\
```text\
Currency: NGN\
\
Debit NGN 1,500,000\
Credit NGN 1,500,000\
```\
\
An FX conversion links the two currency legs.\
\
```text\
FX Order\
│\
├── Source Leg\
│     USD -1,000\
│\
└── Destination Leg\
      NGN +1,500,000\
```\
\
The FX metadata records:\
\
```text\
source_currency\
target_currency\
source_amount\
target_amount\
reference_rate\
customer_rate\
spread\
fee\
executed_rate\
```\
\
---\
\
# 9.26 Exchange rates\
\
Create:\
\
```text\
currency_exchange_rates\
exchange_rate_sources\
exchange_rate_history\
```\
\
Rate:\
\
```text\
USD/NGN = 1,500\
```\
\
But the system must distinguish:\
\
```text\
REFERENCE RATE\
BUY RATE\
SELL RATE\
CUSTOMER QUOTE\
EXECUTION RATE\
```\
\
Example:\
\
```text\
Reference:\
1 USD = 1,500 NGN\
\
Customer buy rate:\
1 USD = 1,485 NGN\
\
Customer sell rate:\
1 USD = 1,515 NGN\
```\
\
The actual values are only examples; real rates must come from the configured rate source.\
\
---\
\
# 9.27 Exchange rate sources\
\
Create:\
\
```text\
exchange_rate_sources\
```\
\
Fields:\
\
```text\
id\
name\
provider_code\
source_type\
priority\
status\
last_success_at\
last_failure_at\
created_at\
updated_at\
```\
\
Possible source types:\
\
```text\
MARKET_DATA\
BANK_RATE\
CENTRAL_BANK\
LIQUIDITY_PROVIDER\
MANUAL\
```\
\
---\
\
# 9.28 Rate history\
\
Create:\
\
```text\
exchange_rate_history\
```\
\
Store:\
\
```text\
base_currency\
quote_currency\
bid_rate\
ask_rate\
mid_rate\
source\
source_timestamp\
received_at\
```\
\
This allows World Bank to determine what rate was actually available at a particular point in time.\
\
---\
\
# 9.29 FX quotes\
\
Create:\
\
```text\
exchange_quotes\
```\
\
Fields:\
\
```text\
id\
customer_id\
source_currency\
target_currency\
source_amount\
target_amount\
reference_rate\
customer_rate\
spread_amount\
fee_amount\
expires_at\
status\
created_at\
```\
\
Statuses:\
\
```text\
ACTIVE\
EXPIRED\
USED\
CANCELLED\
```\
\
---\
\
# 9.30 Quote expiration\
\
Quotes should not live forever.\
\
Example:\
\
```text\
Quote created\
     ↓\
ACTIVE\
     ↓\
expires_at\
     ↓\
EXPIRED\
```\
\
When the user submits an expired quote:\
\
```text\
Do NOT execute\
↓\
Return QUOTE_EXPIRED\
↓\
Request new quote\
```\
\
This prevents customers from executing an old rate after the market has moved.\
\
---\
\
# 9.31 FX spreads\
\
Create:\
\
```text\
exchange_spreads\
```\
\
Example configuration:\
\
```text\
currency_pair\
customer_segment\
minimum_amount\
maximum_amount\
spread_bps\
effective_from\
effective_until\
status\
```\
\
Do not hard-code:\
\
```ts\
rate * 1.02\
```\
\
throughout the application.\
\
Instead:\
\
```text\
Market Rate\
      ↓\
Spread Engine\
      ↓\
Customer Rate\
```\
\
---\
\
# 9.32 FX fees\
\
Create:\
\
```text\
exchange_fees\
```\
\
Possible models:\
\
```text\
FIXED\
PERCENTAGE\
TIERED\
ZERO\
```\
\
Example:\
\
```text\
Source Amount\
↓\
Reference Rate\
↓\
Spread\
↓\
Fee\
↓\
Final Customer Amount\
```\
\
---\
\
# 9.33 FX exchange order\
\
Create:\
\
```text\
exchange_orders\
```\
\
Fields:\
\
```text\
id\
customer_id\
source_currency\
target_currency\
source_amount\
target_amount\
quote_id\
reference_rate\
executed_rate\
spread_amount\
fee_amount\
status\
idempotency_key\
external_reference\
created_at\
executed_at\
completed_at\
```\
\
States:\
\
```text\
CREATED\
QUOTED\
PENDING\
PROCESSING\
EXECUTED\
COMPLETED\
FAILED\
CANCELLED\
REVERSED\
```\
\
---\
\
# 9.34 FX order workflow\
\
```text\
Customer\
↓\
Select USD\
↓\
Select NGN\
↓\
Enter amount\
↓\
Request quote\
↓\
Rate engine\
↓\
Reference rate\
↓\
Spread\
↓\
Fee\
↓\
Customer quote\
↓\
Quote expiration\
↓\
Review\
↓\
Authentication\
↓\
Risk\
↓\
Limits\
↓\
Idempotency\
↓\
Create exchange order\
↓\
Debit source currency\
↓\
Credit target currency\
↓\
Ledger\
↓\
Audit\
↓\
Outbox\
↓\
Notification\
```\
\
---\
\
# 9.35 Atomic FX execution\
\
This is one of the most important parts.\
\
You must not do:\
\
```text\
UPDATE USD balance\
COMMIT\
\
UPDATE NGN balance\
...\
```\
\
because the second operation could fail.\
\
Instead:\
\
```text\
BEGIN TRANSACTION\
\
Validate quote\
\
Lock source balance\
\
Validate available funds\
\
Create exchange order\
\
Create source ledger posting\
\
Create destination ledger posting\
\
Update source balance\
\
Update destination balance\
\
Create audit event\
\
Create outbox event\
\
COMMIT\
```\
\
If anything fails:\
\
```text\
ROLLBACK\
```\
\
The customer should never lose the source currency without receiving the destination currency.\
\
---\
\
# 9.36 FX precision\
\
Never use JavaScript floating-point arithmetic for financial amounts.\
\
Bad:\
\
```ts\
const amount = 0.1 + 0.2;\
```\
\
Financial values should use:\
\
```text\
Postgres NUMERIC\
```\
\
and a proper money/decimal abstraction.\
\
Example:\
\
```ts\
type Money = {\
  amount: string;\
  currency: string;\
};\
```\
\
or a dedicated decimal library.\
\
Currency precision must come from:\
\
```text\
currencies.decimal_places\
```\
\
rather than being globally assumed.\
\
---\
\
# 9.37 FX reconciliation\
\
Create:\
\
```text\
currency_reconciliation\
exchange_reconciliation\
```\
\
Reconcile:\
\
```text\
Internal FX Orders\
        VS\
External Provider Orders\
```\
\
and:\
\
```text\
Internal USD Position\
        VS\
External USD Position\
```\
\
and:\
\
```text\
Internal NGN Position\
        VS\
External NGN Position\
```\
\
---\
\
# 9.38 Multi-currency statements\
\
Statements should clearly display:\
\
```text\
Date\
Reference\
Description\
Debit\
Credit\
Balance\
Currency\
Exchange Rate\
FX Fee\
```\
\
Example:\
\
```text\
2026-09-22\
USD → NGN Exchange\
\
USD:\
Debit: $1,000.00\
Balance: $2,500.00\
\
NGN:\
Credit: ₦1,485,000.00\
Balance: ₦3,200,000.00\
\
Rate:\
1 USD = ₦1,485\
\
FX Fee:\
₦0\
```\
\
---\
\
# 9.39 Customer routes\
\
Add:\
\
```text\
src/app/dashboard/investments/\
├── page.tsx\
├── portfolio/\
│   ├── page.tsx\
│   └── [portfolioId]/\
│       ├── page.tsx\
│       ├── holdings/\
│       ├── transactions/\
│       ├── performance/\
│       └── statements/\
├── products/\
│   ├── page.tsx\
│   └── [productId]/\
│       └── page.tsx\
├── orders/\
│   ├── page.tsx\
│   ├── new/\
│   └── [orderId]/\
│       ├── page.tsx\
│       └── receipt/\
├── holdings/\
├── transactions/\
├── dividends/\
├── corporate-actions/\
└── statements/\
```\
\
Currency:\
\
```text\
src/app/dashboard/wallet/currencies/\
├── page.tsx\
├── [currency]/\
│   ├── page.tsx\
│   ├── transactions/\
│   ├── exchange/\
│   ├── deposit/\
│   └── withdraw/\
└── exchange/\
    ├── page.tsx\
    ├── amount/\
    ├── quote/\
    ├── review/\
    ├── verify/\
    └── success/\
```\
\
---\
\
# 9.40 Admin investment management\
\
Add:\
\
```text\
src/app/admin/investments/\
├── page.tsx\
├── customers/\
├── accounts/\
├── portfolios/\
├── products/\
├── instruments/\
├── prices/\
├── orders/\
├── executions/\
├── settlements/\
├── holdings/\
├── dividends/\
├── corporate-actions/\
├── fees/\
├── reconciliation/\
├── exceptions/\
└── reports/\
```\
\
Admin currency:\
\
```text\
src/app/admin/currency/\
├── page.tsx\
├── currencies/\
├── currency-accounts/\
├── exchange-rates/\
├── rate-sources/\
├── quotes/\
├── orders/\
├── spreads/\
├── fees/\
├── settlement/\
├── reconciliation/\
└── exceptions/\
```\
\
---\
\
# 9.41 Investment database additions\
\
Integrate these into the existing schema rather than duplicating existing files:\
\
```text\
investment_products\
investment_product_types\
investment_instruments\
instrument_prices\
instrument_price_history\
\
investment_accounts\
portfolios\
portfolio_holdings\
\
investment_orders\
investment_order_events\
investment_transactions\
investment_settlements\
investment_settlement_items\
\
investment_fees\
investment_dividends\
investment_dividend_payments\
\
corporate_actions\
corporate_action_events\
corporate_action_allocations\
\
investment_statements\
investment_reconciliation\
investment_reconciliation_items\
```\
\
---\
\
# 9.42 Currency database additions\
\
```text\
currencies\
currency_accounts\
currency_balances\
\
exchange_rate_sources\
currency_exchange_rates\
exchange_rate_history\
\
exchange_quotes\
exchange_orders\
exchange_order_events\
\
exchange_spreads\
exchange_fees\
\
exchange_settlements\
exchange_reconciliation\
exchange_reconciliation_items\
```\
\
---\
\
# 9.43 Investment jobs\
\
Create:\
\
```text\
src/server/jobs/investments/\
├── refresh-market-prices.ts\
├── update-price-history.ts\
├── value-portfolios.ts\
├── calculate-performance.ts\
├── process-orders.ts\
├── check-order-status.ts\
├── process-settlements.ts\
├── process-dividends.ts\
├── process-corporate-actions.ts\
├── reconcile-holdings.ts\
└── reconcile-cash.ts\
```\
\
Example:\
\
```text\
Every few minutes\
↓\
Refresh provider order status\
\
Every market day\
↓\
Refresh prices\
\
End of day\
↓\
Value portfolios\
↓\
Calculate performance\
↓\
Generate investment statements\
\
Settlement cycle\
↓\
Process settlements\
\
Corporate action date\
↓\
Process eligible holdings\
```\
\
---\
\
# 9.44 FX jobs\
\
```text\
src/server/jobs/currency/\
├── refresh-exchange-rates.ts\
├── expire-exchange-quotes.ts\
├── process-exchange-orders.ts\
├── reconcile-exchange-orders.ts\
├── reconcile-currency-balances.ts\
└── generate-fx-reports.ts\
```\
\
Important idempotency keys:\
\
```text\
fx-quote:{quoteId}\
\
fx-order:{orderId}:execute\
\
fx-order:{orderId}:settlement\
\
investment-order:{orderId}:submit\
\
investment-order:{orderId}:settlement\
\
dividend:{dividendId}:{portfolioId}\
\
corporate-action:{actionId}:{holdingId}\
```\
\
---\
\
# 9.45 Investment and FX audit\
\
Every sensitive action should produce an audit event.\
\
Investment:\
\
```text\
INVESTMENT_ACCOUNT_CREATED\
PORTFOLIO_CREATED\
ORDER_CREATED\
ORDER_SUBMITTED\
ORDER_CANCELLED\
ORDER_EXECUTED\
ORDER_SETTLED\
HOLDING_UPDATED\
DIVIDEND_POSTED\
CORPORATE_ACTION_PROCESSED\
```\
\
FX:\
\
```text\
CURRENCY_ACCOUNT_CREATED\
FX_QUOTE_CREATED\
FX_QUOTE_EXPIRED\
FX_ORDER_CREATED\
FX_ORDER_EXECUTED\
FX_ORDER_FAILED\
FX_ORDER_REVERSED\
FX_RATE_UPDATED\
FX_SPREAD_UPDATED\
```\
\
---\
\
# 9.46 Unified financial architecture\
\
At this point World Bank's financial core becomes:\
\
```text\
                    WORLD BANK\
                        │\
       ┌────────────────┼────────────────┐\
       │                │                │\
   BANKING           WALLET          INVESTMENTS\
       │                │                │\
 Accounts          Wallets          Portfolios\
 Savings           Transfers        Holdings\
 Loans             Topups           Orders\
 Cards             Withdrawals      Dividends\
 Payments          FX               Securities\
       │                │                │\
       └────────────────┼────────────────┘\
                        │\
                     LEDGER\
                        │\
              ┌─────────┴─────────┐\
              │                   │\
          AUDIT                 OUTBOX\
              │                   │\
          SECURITY              JOBS\
              │                   │\
          RECONCILIATION      NOTIFICATIONS\
              │\
          SETTLEMENT\
```\
\
---\
\
# 9.47 Unified money movement model\
\
The entire application should eventually route financial movements through one controlled accounting pathway:\
\
```text\
Customer Action\
      ↓\
Application Use Case\
      ↓\
Authorization\
      ↓\
Validation\
      ↓\
Idempotency\
      ↓\
Risk / Fraud / AML\
      ↓\
Balance / Position Validation\
      ↓\
Financial Transaction\
      ↓\
Ledger Journal\
      ↓\
Operational State\
      ↓\
Audit\
      ↓\
Outbox\
      ↓\
Provider / Settlement\
      ↓\
Reconciliation\
```\
\
That means:\
\
**Checking transfer, wallet transfer, card transaction, loan repayment, savings deposit, investment purchase, and FX exchange should not each invent their own financial accounting system.**\
\
They all ultimately connect to the same financial infrastructure.\
\
---\
\
# 9.48 Updated master structure\
\
The relevant portion of the final application now becomes:\
\
```text\
src/\
├── app/\
│   ├── (public)/\
│   ├── (auth)/\
│   ├── onboarding/\
│   ├── dashboard/\
│   │   ├── accounts/\
│   │   ├── wallet/\
│   │   ├── transactions/\
│   │   ├── transfers/\
│   │   ├── payments/\
│   │   ├── beneficiaries/\
│   │   ├── cards/\
│   │   ├── savings/\
│   │   ├── loans/\
│   │   ├── investments/\
│   │   ├── statements/\
│   │   ├── documents/\
│   │   ├── security/\
│   │   └── support/\
│   │\
│   ├── admin/\
│   │   ├── customers/\
│   │   ├── accounts/\
│   │   ├── wallets/\
│   │   ├── transactions/\
│   │   ├── transfers/\
│   │   ├── payments/\
│   │   ├── cards/\
│   │   ├── savings/\
│   │   ├── loans/\
│   │   ├── investments/\
│   │   ├── currency/\
│   │   ├── KYC/\
│   │   ├── AML/\
│   │   ├── fraud/\
│   │   ├── reconciliation/\
│   │   ├── settlement/\
│   │   ├── audit/\
│   │   └── monitoring/\
│   │\
│   └── api/\
│       ├── webhooks/\
│       │   ├── payments/\
│       │   ├── transfers/\
│       │   ├── cards/\
│       │   ├── investments/\
│       │   └── settlement/\
│       └── ...\
│\
├── features/\
│   ├── auth/\
│   ├── customers/\
│   ├── accounts/\
│   ├── wallet/\
│   ├── transactions/\
│   ├── ledger/\
│   ├── transfers/\
│   ├── payments/\
│   ├── beneficiaries/\
│   ├── cards/\
│   ├── savings/\
│   ├── fixed-deposits/\
│   ├── loans/\
│   ├── collections/\
│   ├── investments/\
│   ├── currency/\
│   ├── KYC/\
│   ├── AML/\
│   ├── fraud/\
│   ├── risk/\
│   ├── reconciliation/\
│   ├── settlement/\
│   ├── notifications/\
│   ├── statements/\
│   ├── documents/\
│   ├── support/\
│   └── audit/\
│\
├── domain/\
│   ├── ledger/\
│   ├── money/\
│   ├── interest/\
│   ├── loans/\
│   ├── investments/\
│   ├── currency/\
│   ├── risk/\
│   └── transactions/\
│\
├── application/\
│   ├── accounts/\
│   ├── wallet/\
│   ├── transfers/\
│   ├── payments/\
│   ├── savings/\
│   ├── loans/\
│   ├── investments/\
│   ├── currency/\
│   └── ...\
│\
├── integrations/\
│   ├── payments/\
│   ├── banking/\
│   ├── cards/\
│   ├── investments/\
│   ├── market-data/\
│   ├── currency/\
│   └── notifications/\
│\
├── server/\
│   ├── jobs/\
│   │   ├── savings/\
│   │   ├── loans/\
│   │   ├── investments/\
│   │   └── currency/\
│   └── ...\
│\
└── security/\
    ├── auth/\
    ├── authorization/\
    ├── MFA/\
    ├── sessions/\
    ├── devices/\
    └── risk/\
```\
\
This gives World Bank a complete foundation for **ordinary banking + wallet + cards + lending + savings + investments + multi-currency + FX**, while keeping the ledger, security, audit, risk, settlement, and reconciliation layers centralized rather than duplicated.\
\
**Next: 
