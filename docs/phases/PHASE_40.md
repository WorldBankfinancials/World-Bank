# Phase 40 can provide the applicable rail information.

Phase 40 can provide the applicable rail information.\
\
---\
\
# 46.60 — BUSINESS CALENDAR\
\
Add corporate/payment calendar support:\
\
```text id=\"8q5m1x\"\
Business day\
Holiday\
Bank holiday\
Currency holiday\
Payment rail availability\
Cutoff time\
```\
\
This should be configuration-driven and versioned.\
\
---\
\
# 46.61 — BULK PAYMENT RECONCILIATION\
\
After settlement:\
\
```text id=\"q7x3m9\"\
Internal Item\
   ↓\
Provider Reference\
   ↓\
Settlement Item\
   ↓\
Provider Statement\
   ↓\
Reconciliation Match\
```\
\
Breaks:\
\
```text id=\"4m8q2v\"\
Missing provider item\
Missing internal item\
Amount mismatch\
Currency mismatch\
Duplicate\
Unexpected settlement\
Fee mismatch\
Partial settlement\
```\
\
Existing reconciliation architecture handles the break lifecycle.\
\
---\
\
# 46.62 — PAYROLL RECONCILIATION\
\
Payroll reconciliation must distinguish:\
\
```text id=\"5x1q8m\"\
Payroll Item\
Payment\
Settlement\
Bank Statement\
```\
\
Example:\
\
```text id=\"m7q3v9\"\
100 payroll items\
98 paid\
2 failed\
\
Reconciliation:\
98 matched\
2 outstanding\
```\
\
The payroll batch cannot be marked fully completed.\
\
---\
\
# 46.63 — PAYROLL STATEMENTS\
\
Generate:\
\
```text id=\"8q4m2x\"\
Employee payroll statement\
Employer payroll summary\
Tax summary\
Deduction summary\
Payment result\
```\
\
Sensitive employee documents remain private.\
\
---\
\
# 46.64 — EMPLOYEE NOTIFICATIONS\
\
Depending on organization policy:\
\
```text id=\"3m9q5v\"\
Payroll processed\
Payment completed\
Payment failed\
Payment delayed\
```\
\
Never expose another employee's payroll information.\
\
---\
\
# 46.65 — BULK PAYMENT NOTIFICATIONS\
\
Corporate user notifications:\
\
```text id=\"7x2m8q\"\
Batch submitted\
Validation completed\
Approval required\
Batch approved\
Batch processing\
Partial completion\
Batch completed\
Batch failed\
Settlement completed\
Reconciliation break\
```\
\
---\
\
# 46.66 — CORPORATE TREASURY DASHBOARD\
\
```text id=\"q8m4x1\"\
┌───────────────────────────────────────────┐\
│ CORPORATE TREASURY                        │\
├───────────────────────────────────────────┤\
│ Available Cash                            │\
│ Projected Cash                            │\
│ Liquidity Buffer                          │\
│ Today's Outflows                          │\
│ Today's Inflows                           │\
│ Payroll Due                               │\
│ Pending Bulk Payments                     │\
│ Funding Requirements                      │\
│ Currency Positions                        │\
│ Sweep Activity                            │\
│ Treasury Alerts                           │\
└───────────────────────────────────────────┘\
```\
\
---\
\
# 46.67 — PAYROLL DASHBOARD\
\
```text id=\"m5q9v2\"\
Payroll Period\
Employees\
Gross\
Deductions\
Tax\
Net Pay\
Validated\
Pending Approval\
Approved\
Processing\
Paid\
Failed\
```\
\
---\
\
# 46.68 — BULK PAYMENT DASHBOARD\
\
```text id=\"8x3m7q\"\
Batch\
Items\
Total\
Validated\
Approval\
Processing\
Successful\
Failed\
Pending\
Settlement\
Reconciliation\
```\
\
---\
\
# 46.69 — CORPORATE ADMIN ROUTES\
\
```text id=\"2q7m5x\"\
src/app/dashboard/business/payroll/\
├── page.tsx\
├── employees/\
├── periods/\
├── batches/\
├── approvals/\
├── results/\
├── failures/\
├── reports/\
└── settings/\
```\
\
Bulk payments:\
\
```text id=\"9m4x1q\"\
src/app/dashboard/business/bulk-payments/\
├── page.tsx\
├── create/\
├── upload/\
├── batches/\
├── approvals/\
├── processing/\
├── failures/\
├── settlement/\
├── reconciliation/\
└── reports/\
```\
\
Treasury:\
\
```text id=\"7q2m8x\"\
src/app/dashboard/business/treasury/\
├── page.tsx\
├── cash/\
├── liquidity/\
├── forecasts/\
├── sweeps/\
├── transfers/\
├── funding/\
├── currencies/\
├── maturity/\
├── stress-tests/\
├── limits/\
└── alerts/\
```\
\
---\
\
# 46.70 — ADMIN ROUTES\
\
```text id=\"4m9q6x\"\
src/app/admin/payroll/\
├── page.tsx\
├── organizations/\
├── employees/\
├── batches/\
├── validation/\
├── approvals/\
├── execution/\
├── failures/\
├── reconciliation/\
└── audit/\
```\
\
```text id=\"8x1m5q\"\
src/app/admin/bulk-payments/\
├── page.tsx\
├── batches/\
├── files/\
├── items/\
├── validation/\
├── approvals/\
├── execution/\
├── retries/\
├── failures/\
├── settlement/\
└── reconciliation/\
```\
\
Treasury:\
\
```text id=\"q3m7v2\"\
src/app/admin/treasury/\
├── page.tsx\
├── cash/\
├── liquidity/\
├── forecasts/\
├── sweeps/\
├── concentration/\
├── transfers/\
├── funding/\
├── currencies/\
├── intraday/\
├── limits/\
├── stress-tests/\
└── alerts/\
```\
\
---\
\
# 46.71 — API ROUTES\
\
Payroll:\
\
```text id=\"6m2x9q\"\
/api/business/payroll/employees\
/api/business/payroll/periods\
/api/business/payroll/batches\
/api/business/payroll/batches/:id\
/api/business/payroll/batches/:id/validate\
/api/business/payroll/batches/:id/approve\
/api/business/payroll/batches/:id/execute\
/api/business/payroll/batches/:id/results\
/api/business/payroll/batches/:id/retry\
```\
\
Bulk:\
\
```text id=\"1q8m4x\"\
/api/business/bulk-payments\
/api/business/bulk-payments/upload\
/api/business/bulk-payments/:id\
/api/business/bulk-payments/:id/validate\
/api/business/bulk-payments/:id/approve\
/api/business/bulk-payments/:id/execute\
/api/business/bulk-payments/:id/results\
/api/business/bulk-payments/:id/retry\
```\
\
Treasury:\
\
```text id=\"7m5q2x\"\
/api/business/treasury/cash\
/api/business/treasury/liquidity\
/api/business/treasury/forecasts\
/api/business/treasury/sweeps\
/api/business/treasury/transfers\
/api/business/treasury/funding\
/api/business/treasury/limits\
/api/business/treasury/alerts\
```\
\
---\
\
# 46.72 — PERMISSIONS\
\
Add:\
\
```text id=\"x4q8m1\"\
payroll.read\
payroll.create\
payroll.update\
payroll.validate\
payroll.approve\
payroll.execute\
payroll.retry\
payroll.export\
\
employees.read\
employees.create\
employees.update\
employees.disable\
\
bulk_payments.read\
bulk_payments.create\
bulk_payments.upload\
bulk_payments.validate\
bulk_payments.approve\
bulk_payments.execute\
bulk_payments.retry\
bulk_payments.export\
\
treasury.read\
treasury.cash.read\
treasury.liquidity.read\
treasury.forecast.read\
treasury.sweeps.read\
treasury.sweeps.manage\
treasury.transfers.create\
treasury.transfers.approve\
treasury.transfers.execute\
treasury.funding.read\
treasury.funding.create\
treasury.funding.approve\
treasury.limits.read\
treasury.limits.manage\
```\
\
---\
\
# 46.73 — PAYROLL SERVICE\
\
```ts id=\"q7m3x8\"\
export interface PayrollService {\
  createPeriod(\
    request: CreatePayrollPeriodRequest\
  ): Promise\u003cPayrollPeriod\u003e;\
\
  calculate(\
    periodId: string\
  ): Promise\u003cPayrollCalculationResult\u003e;\
\
  validate(\
    periodId: string\
  ): Promise\u003cPayrollValidationResult\u003e;\
\
  submitForApproval(\
    periodId: string\
  ): Promise\u003cvoid\u003e;\
\
  execute(\
    periodId: string\
  ): Promise\u003cPayrollExecutionResult\u003e;\
\
  retryFailedItems(\
    periodId: string\
  ): Promise\u003cPayrollExecutionResult\u003e;\
}\
```\
\
---\
\
# 46.74 — BULK PAYMENT SERVICE\
\
```ts id=\"5x9m2q\"\
export interface BulkPaymentService {\
  createBatch(\
    request: CreateBulkPaymentBatchRequest\
  ): Promise\u003cBulkPaymentBatch\u003e;\
\
  importFile(\
    request: ImportBulkPaymentFileRequest\
  ): Promise\u003cBulkPaymentBatch\u003e;\
\
  validate(\
    batchId: string\
  ): Promise\u003cBulkPaymentValidationResult\u003e;\
\
  submitForApproval(\
    batchId: string\
  ): Promise\u003cvoid\u003e;\
\
  execute(\
    batchId: string\
  ): Promise\u003cBulkPaymentExecutionResult\u003e;\
\
  retryFailedItems(\
    batchId: string\
  ): Promise\u003cBulkPaymentExecutionResult\u003e;\
}\
```\
\
---\
\
# 46.75 — TREASURY CASH SERVICE\
\
```ts id=\"8m4q7x\"\
export interface CorporateCashService {\
  calculateCashPosition(\
    request: CashPositionRequest\
  ): Promise\u003cCashPosition\u003e;\
\
  forecast(\
    request: CashForecastRequest\
  ): Promise\u003cCashForecast\u003e;\
\
  createSweep(\
    request: CreateSweepRequest\
  ): Promise\u003cCashSweep\u003e;\
\
  executeSweep(\
    sweepId: string\
  ): Promise\u003cSweepExecutionResult\u003e;\
}\
```\
\
---\
\
# 46.76 — TREASURY CONTROL FLOW\
\
```text id=\"3q8m1x\"\
Treasury request\
 ↓\
Corporate entitlement\
 ↓\
Legal entity\
 ↓\
Account access\
 ↓\
Liquidity check\
 ↓\
Treasury limit\
 ↓\
Approval policy\
 ↓\
Execution\
 ↓\
Ledger\
 ↓\
Settlement\
 ↓\
Reconciliation\
```\
\
---\
\
# 46.77 — CRITICAL FINANCIAL INVARIANTS\
\
### Payroll\
\
```text id=\"7m2q9x\"\
SUM(employee net amounts)\
=\
payroll batch net total\
```\
\
### Bulk payment\
\
```text id=\"4x8m5q\"\
SUM(item amounts)\
=\
batch total\
```\
\
### Treasury cash\
\
```text id=\"9q3m7v\"\
Opening\
+\
Inflows\
-\
Outflows\
+\
Approved Adjustments\
=\
Closing\
```\
\
### Available cash\
\
```text id=\"1m6x8q\"\
Closing\
-\
Restricted\
-\
Holds\
=\
Available\
```\
\
---\
\
# 46.78 — NO FLOATING-POINT MONEY\
\
Continue the global financial rule:\
\
```text id=\"q5m2x8\"\
Never use JavaScript Number for authoritative monetary calculations.\
```\
\
Use:\
\
```text id=\"7m9q4x\"\
decimal / numeric\
+\
currency\
+\
minor-unit rules where applicable\
```\
\
All calculations must have explicit currency context.\
\
---\
\
# 46.79 — CONCURRENCY CONTROLS\
\
Critical areas:\
\
```text id=\"x3q8m1\"\
Payroll execution\
Bulk execution\
Limit reservation\
Account balance\
Cash sweeps\
Treasury transfers\
Approval requests\
Payment retries\
```\
\
Use:\
\
```text id=\"6m4q9x\"\
Database transactions\
FOR UPDATE\
SKIP LOCKED\
Unique constraints\
Idempotency keys\
State-transition validation\
```\
\
---\
\
# 46.80 — JOB WORKERS\
\
Payroll:\
\
```text id=\"q7m2x5\"\
payroll-calculation-worker\
payroll-validation-worker\
payroll-execution-worker\
payroll-retry-worker\
payroll-reconciliation-worker\
```\
\
Bulk:\
\
```text id=\"8x4m1q\"\
bulk-file-parser-worker\
bulk-validation-worker\
bulk-execution-worker\
bulk-retry-worker\
bulk-settlement-worker\
bulk-reconciliation-worker\
```\
\
Treasury:\
\
```text id=\"5m9q3x\"\
cash-position-worker\
liquidity-forecast-worker\
sweep-trigger-worker\
treasury-transfer-worker\
funding-monitor-worker\
intraday-refresh-worker\
```\
\
---\
\
# 46.81 — WORKER LEASING\
\
Every worker follows:\
\
```text id=\"1q7m5x\"\
SELECT pending job\
FOR UPDATE SKIP LOCKED\
       ↓\
LEASE\
       ↓\
PROCESS\
       ↓\
COMMIT\
```\
\
If a worker dies:\
\
```text id=\"9m3x8q\"\
Lease expires\
 ↓\
Another worker may recover job\
```\
\
The operation itself remains idempotent.\
\
---\
\
# 46.82 — PAYROLL ERROR CATALOG\
\
```text id=\"x8q2m6\"\
EMPLOYEE_NOT_FOUND\
EMPLOYEE_INACTIVE\
PAYMENT_ACCOUNT_INVALID\
PAYMENT_ACCOUNT_UNVERIFIED\
DUPLICATE_PAYROLL_ITEM\
INVALID_SALARY\
INVALID_DEDUCTION\
INVALID_TAX_RULE\
PAYROLL_TOTAL_MISMATCH\
PAYROLL_APPROVAL_REQUIRED\
PAYROLL_APPROVAL_EXPIRED\
PAYROLL_LIQUIDITY_INSUFFICIENT\
PAYROLL_LIMIT_EXCEEDED\
PAYROLL_RISK_REVIEW_REQUIRED\
PAYROLL_PAYMENT_FAILED\
PAYROLL_RETRY_NOT_ALLOWED\
```\
\
---\
\
# 46.83 — BULK PAYMENT ERROR CATALOG\
\
```text id=\"4m7q1x\"\
INVALID_FILE\
INVALID_SCHEMA\
DUPLICATE_FILE\
INVALID_ITEM\
INVALID_BENEFICIARY\
BENEFICIARY_DISABLED\
INVALID_AMOUNT\
INVALID_CURRENCY\
BATCH_TOTAL_MISMATCH\
BATCH_LIMIT_EXCEEDED\
ACCOUNT_LIMIT_EXCEEDED\
INSUFFICIENT_FUNDS\
RISK_REVIEW_REQUIRED\
COMPLIANCE_REVIEW_REQUIRED\
PAYMENT_FAILED\
PROVIDER_UNAVAILABLE\
SETTLEMENT_FAILED\
RETRY_NOT_ALLOWED\
```\
\
---\
\
# 46.84 — TREASURY ERROR CATALOG\
\
```text id=\"8q5m2x\"\
TREASURY_ACCOUNT_NOT_FOUND\
TREASURY_ACCOUNT_RESTRICTED\
INVALID_CURRENCY\
INSUFFICIENT_LIQUIDITY\
MINIMUM_BUFFER_BREACH\
TREASURY_LIMIT_EXCEEDED\
SWEEP_POLICY_INVALID\
SWEEP_SOURCE_RESTRICTED\
SWEEP_DESTINATION_INVALID\
INTERCOMPANY_AUTHORIZATION_REQUIRED\
FUNDING_APPROVAL_REQUIRED\
TREASURY_TRANSFER_FAILED\
```\
\
---\
\
# 46.85 — AUDIT EVENTS\
\
Payroll:\
\
```text id=\"7m4q9x\"\
EMPLOYEE_CREATED\
EMPLOYEE_UPDATED\
EMPLOYEE_ACCOUNT_CHANGED\
PAYROLL_PERIOD_CREATED\
PAYROLL_CALCULATED\
PAYROLL_VALIDATED\
PAYROLL_SUBMITTED\
PAYROLL_APPROVED\
PAYROLL_REJECTED\
PAYROLL_EXECUTION_STARTED\
PAYROLL_ITEM_PAID\
PAYROLL_ITEM_FAILED\
PAYROLL_PARTIALLY_COMPLETED\
PAYROLL_COMPLETED\
PAYROLL_RETRY_STARTED\
```\
\
Bulk:\
\
```text id=\"3x8m5q\"\
BULK_BATCH_CREATED\
BULK_FILE_UPLOADED\
BULK_FILE_VALIDATED\
BULK_BATCH_VALIDATED\
BULK_BATCH_APPROVED\
BULK_BATCH_REJECTED\
BULK_EXECUTION_STARTED\
BULK_ITEM_COMPLETED\
BULK_ITEM_FAILED\
BULK_BATCH_PARTIALLY_COMPLETED\
BULK_BATCH_COMPLETED\
```\
\
Treasury:\
\
```text id=\"q1m7x4\"\
CASH_POSITION_CALCULATED\
LIQUIDITY_FORECAST_CALCULATED\
SWEEP_CREATED\
SWEEP_TRIGGERED\
SWEEP_EXECUTED\
SWEEP_FAILED\
TREASURY_TRANSFER_CREATED\
TREASURY_TRANSFER_APPROVED\
TREASURY_TRANSFER_COMPLETED\
FUNDING_REQUEST_CREATED\
FUNDING_REQUEST_APPROVED\
LIQUIDITY_WARNING\
LIQUIDITY_CRITICAL\
TREASURY_LIMIT_BREACH\
```\
\
---\
\
# 46.86 — OBSERVABILITY\
\
Track:\
\
```text id=\"5q9m2x\"\
Payroll calculation duration\
Payroll validation duration\
Payroll execution duration\
Payroll success rate\
Payroll failure rate\
Bulk file processing time\
Batch validation time\
Payment success rate\
Payment retry rate\
Settlement latency\
Reconciliation breaks\
Treasury forecast variance\
Sweep success rate\
Liquidity buffer\
Funding utilization\
```\
\
---\
\
# 46.87 — TEST ARCHITECTURE\
\
Add:\
\
```text id=\"8m3q7x\"\
tests/payroll/\
├── calculation.test.ts\
├── validation.test.ts\
├── approval.test.ts\
├── execution.test.ts\
├── idempotency.test.ts\
├── concurrency.test.ts\
├── partial-failure.test.ts\
├── retry.test.ts\
├── reconciliation.test.ts\
└── security.test.ts\
```\
\
Bulk:\
\
```text id=\"4q8m1x\"\
tests/bulk-payments/\
├── file-validation.test.ts\
├── duplicate.test.ts\
├── aggregate-limits.test.ts\
├── approval.test.ts\
├── execution.test.ts\
├── partial-failure.test.ts\
├── retry.test.ts\
├── idempotency.test.ts\
├── settlement.test.ts\
└── reconciliation.test.ts\
```\
\
Treasury:\
\
```text id=\"7m2x9q\"\
tests/treasury/\
├── cash-position.test.ts\
├── forecast.test.ts\
├── sweep.test.ts\
├── concentration.test.ts\
├── liquidity.test.ts\
├── transfer.test.ts\
├── funding.test.ts\
├── limits.test.ts\
├── concurrency.test.ts\
└── security.test.ts\
```\
\
---\
\
# 46.88 — CRITICAL TEST: DUPLICATE PAYROLL\
\
```text id=\"q5m8x1\"\
Payroll batch approved\
 ↓\
Execution begins\
 ↓\
Network timeout\
 ↓\
Worker retries\
```\
\
Expected:\
\
```text id=\"9m3q7x\"\
No duplicate salary payment.\
```\
\
The original payment idempotency key must resolve to the existing result.\
\
---\
\
# 46.89 — CRITICAL TEST: PARTIAL BULK FAILURE\
\
```text id=\"4x7m2q\"\
100 payments\
 ↓\
95 successful\
5 failed\
```\
\
Expected:\
\
```text id=\"8q1m5x\"\
Batch = PARTIALLY_COMPLETED\
```\
\
Five failed items remain individually retryable if eligible.\
\
The 95 successful items must not be executed again.\
\
---\
\
# 46.90 — CRITICAL TEST: LIMIT RACE\
\
```text id=\"m6q9x3\"\
Daily remaining limit = $50,000\
\
Payment A = $40,000\
Payment B = $40,000\
```\
\
Concurrent requests must not both reserve $40,000.\
\
Expected aggregate usage cannot exceed the configured limit.\
\
---\
\
# 46.91 — CRITICAL TEST: SWEEP WITH HOLD\
\
```text id=\"7x4m8q\"\
Account balance = $200,000\
Hold = $150,000\
Minimum balance = $20,000\
```\
\
The sweep must not treat the entire $200,000 as available.\
\
Available funds are:\
\
```text id=\"2q9m5x\"\
$50,000\
```\
\
The sweep must respect the hold and minimum balance.\
\
---\
\
# 46.92 — CRITICAL TEST: CROSS-ENTITY SWEEP\
\
```text id=\"8m1q4x\"\
Entity A\
 ↓\
Sweep request\
 ↓\
Entity B\
```\
\
If no valid intercompany authorization exists:\
\
```text id=\"5q7m2x\"\
DENIED\
```\
\
---\
\
# 46.93 — CRITICAL TEST: PAYROLL ACCOUNT CHANGE\
\
```text id=\"x3m8q6\"\
Employee\
 ↓\
Changes salary account\
 ↓\
Payroll execution same day\
```\
\
System must apply configured verification/cooling-period policy rather than blindly using the newly submitted account.\
\
---\
\
# 46.94 — CRITICAL TEST: APPROVED PAYROLL MODIFICATION\
\
```text id=\"7q2m5x\"\
Payroll approved\
 ↓\
Employee net pay changed\
```\
\
Expected:\
\
```text id=\"4m9x1q\"\
Previous approval invalidated\
 ↓\
Recalculation\
 ↓\
New validation\
 ↓\
New approval\
```\
\
---\
\
# 46.95 — CRITICAL TEST: TREASURY LIQUIDITY\
\
```text id=\"8x3q7m\"\
Corporate cash = $500,000\
Committed payroll = $400,000\
Pending payments = $150,000\
Minimum buffer = $100,000\
```\
\
Treasury should identify the resulting liquidity shortfall rather than presenting the raw balance as freely available cash.\
\
---\
\
# 46.96 — MASTER FINANCIAL RULE\
\
All 
