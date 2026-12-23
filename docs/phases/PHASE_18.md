# PHASE 18 — COMPLETE WORLD BANK PROJECT ASSEMBLY

PHASE 18 — COMPLETE WORLD BANK PROJECT ASSEMBLY\
\
Now we bring everything together into the final project structure.\
\
This is the point where the individual modules stop being isolated pieces and become one coherent banking platform.\
\
---\
\
# 18.1 FINAL ROOT DIRECTORY\
\
```text\
world-bank/\
│\
├── src/\
│\
├── supabase/\
│\
├── tests/\
│\
├── infra/\
│\
├── scripts/\
│\
├── docs/\
│\
├── public/\
│\
├── .github/\
│\
├── .env.example\
├── .gitignore\
├── .npmrc\
├── eslint.config.mjs\
├── prettier.config.mjs\
├── next.config.ts\
├── package.json\
├── tsconfig.json\
├── middleware.ts\
├── postcss.config.mjs\
├── vitest.config.ts\
├── playwright.config.ts\
├── README.md\
└── SECURITY.md\
```\
\
---\
\
# 18.2 FINAL `src` ARCHITECTURE\
\
```text\
src/\
│\
├── app/\
├── components/\
├── features/\
├── domain/\
├── application/\
├── services/\
├── repositories/\
├── integrations/\
├── server/\
├── security/\
├── schemas/\
├── types/\
├── hooks/\
├── lib/\
├── config/\
├── constants/\
├── utils/\
├── i18n/\
├── observability/\
└── styles/\
```\
\
The important architectural distinction is:\
\
```text\
APP\
│\
├── presentation\
│\
FEATURES\
│\
├── customer/business capabilities\
│\
APPLICATION\
│\
├── use cases\
│\
DOMAIN\
│\
├── banking rules\
│\
SERVICES\
│\
├── orchestration\
│\
REPOSITORIES\
│\
├── persistence\
│\
INTEGRATIONS\
│\
├── external systems\
│\
SERVER\
│\
├── privileged execution\
│\
SECURITY\
│\
├── access/security controls\
│\
OBSERVABILITY\
│\
└── logs/metrics/traces/alerts\
```\
\
---\
\
# 18.3 FINAL APPLICATION LAYER\
\
```text\
src/application/\
├── accounts/\
│   ├── create-account.ts\
│   ├── close-account.ts\
│   ├── freeze-account.ts\
│   └── reopen-account.ts\
│\
├── transactions/\
│   ├── create-transaction.ts\
│   ├── complete-transaction.ts\
│   ├── fail-transaction.ts\
│   └── reverse-transaction.ts\
│\
├── transfers/\
│   ├── create-transfer.ts\
│   ├── approve-transfer.ts\
│   ├── execute-transfer.ts\
│   ├── cancel-transfer.ts\
│   └── reverse-transfer.ts\
│\
├── payments/\
│   ├── create-payment.ts\
│   ├── authorize-payment.ts\
│   ├── capture-payment.ts\
│   ├── refund-payment.ts\
│   └── reverse-payment.ts\
│\
├── wallets/\
│   ├── top-up-wallet.ts\
│   ├── withdraw-wallet.ts\
│   └── transfer-wallet.ts\
│\
├── cards/\
│   ├── activate-card.ts\
│   ├── freeze-card.ts\
│   ├── unfreeze-card.ts\
│   └── replace-card.ts\
│\
├── loans/\
│   ├── submit-loan-application.ts\
│   ├── approve-loan.ts\
│   ├── disburse-loan.ts\
│   └── process-loan-payment.ts\
│\
├── investments/\
│   ├── create-order.ts\
│   ├── execute-order.ts\
│   └── settle-order.ts\
│\
└── FX/\
    ├── create-quote.ts\
    ├── execute-exchange.ts\
    └── cancel-quote.ts\
```\
\
---\
\
# 18.4 DOMAIN LAYER\
\
The domain layer should contain rules that should remain true regardless of whether the request came from:\
\
```text\
Web\
Mobile\
Admin\
API\
Scheduled job\
Webhook\
Internal service\
```\
\
Example:\
\
```text\
src/domain/\
├── accounts/\
├── money/\
├── ledger/\
├── transactions/\
├── transfers/\
├── payments/\
├── wallets/\
├── cards/\
├── savings/\
├── loans/\
├── investments/\
├── FX/\
├── KYC/\
├── AML/\
├── fraud/\
├── business/\
├── reconciliation/\
├── settlement/\
└── shared/\
```\
\
---\
\
# 18.5 MONEY DOMAIN\
\
Create a central money abstraction.\
\
```text\
src/domain/money/\
├── money.ts\
├── currency.ts\
├── decimal.ts\
├── rounding.ts\
├── allocation.ts\
├── exchange.ts\
└── index.ts\
```\
\
Conceptually:\
\
```ts\
Money {\
  amount\
  currency\
}\
```\
\
Operations must prevent:\
\
```text\
NGN + USD\
```\
\
without an explicit conversion.\
\
---\
\
# 18.6 LEDGER DOMAIN\
\
```text\
src/domain/ledger/\
├── journal.ts\
├── journal-entry.ts\
├── ledger-account.ts\
├── posting.ts\
├── balancing.ts\
├── reversal.ts\
├── accounting-period.ts\
└── index.ts\
```\
\
Core invariant:\
\
```text\
Journal must balance.\
```\
\
---\
\
# 18.7 REPOSITORIES\
\
```text\
src/repositories/\
├── customers/\
├── staff/\
├── accounts/\
├── wallets/\
├── transactions/\
├── ledger/\
├── transfers/\
├── payments/\
├── cards/\
├── deposits/\
├── withdrawals/\
├── savings/\
├── loans/\
├── investments/\
├── currency/\
├── beneficiaries/\
├── KYC/\
├── AML/\
├── fraud/\
├── disputes/\
├── reconciliation/\
├── settlement/\
├── notifications/\
├── support/\
├── organizations/\
├── bulk-payments/\
├── payroll/\
├── open-banking/\
├── reporting/\
├── audit/\
├── operations/\
└── monitoring/\
```\
\
Repositories should handle persistence.\
\
They should not become a place for random business rules.\
\
---\
\
# 18.8 SERVICES\
\
```text\
src/services/\
├── account-service.ts\
├── customer-service.ts\
├── transaction-service.ts\
├── transfer-service.ts\
├── payment-service.ts\
├── wallet-service.ts\
├── card-service.ts\
├── savings-service.ts\
├── loan-service.ts\
├── investment-service.ts\
├── FX-service.ts\
├── KYC-service.ts\
├── AML-service.ts\
├── fraud-service.ts\
├── risk-service.ts\
├── notification-service.ts\
├── statement-service.ts\
├── document-service.ts\
├── reconciliation-service.ts\
├── settlement-service.ts\
├── audit-service.ts\
├── support-service.ts\
├── organization-service.ts\
├── open-banking-service.ts\
├── aggregation-service.ts\
├── reporting-service.ts\
├── operations-service.ts\
└── financial-integrity-service.ts\
```\
\
---\
\
# 18.9 INTEGRATIONS\
\
```text\
src/integrations/\
├── payments/\
│   ├── payment-provider.interface.ts\
│   ├── provider-a/\
│   └── provider-b/\
│\
├── transfers/\
│   ├── transfer-provider.interface.ts\
│   ├── provider-a/\
│   └── provider-b/\
│\
├── cards/\
│   ├── card-provider.interface.ts\
│   └── providers/\
│\
├── FX/\
│   ├── FX-provider.interface.ts\
│   └── providers/\
│\
├── investments/\
│   ├── investment-provider.interface.ts\
│   └── providers/\
│\
├── KYC/\
│   ├── KYC-provider.interface.ts\
│   └── providers/\
│\
├── AML/\
│   ├── AML-provider.interface.ts\
│   └── providers/\
│\
├── notifications/\
│   ├── email/\
│   ├── SMS/\
│   └── push/\
│\
├── open-banking/\
│   └── providers/\
│\
└── storage/\
    └── storage-provider.ts\
```\
\
---\
\
# 18.10 SERVER ARCHITECTURE\
\
```text\
src/server/\
├── auth/\
├── admin/\
├── financial/\
├── jobs/\
│   ├── transaction-jobs/\
│   ├── transfer-jobs/\
│   ├── payment-jobs/\
│   ├── settlement-jobs/\
│   ├── reconciliation-jobs/\
│   ├── notification-jobs/\
│   ├── loan-jobs/\
│   ├── investment-jobs/\
│   ├── FX-jobs/\
│   └── maintenance-jobs/\
├── webhooks/\
├── outbox/\
├── workers/\
├── schedulers/\
└── internal/\
```\
\
---\
\
# 18.11 API STRUCTURE\
\
```text\
src/app/api/\
├── auth/\
├── customers/\
├── accounts/\
├── wallets/\
├── transactions/\
├── transfers/\
├── payments/\
├── beneficiaries/\
├── cards/\
├── deposits/\
├── withdrawals/\
├── savings/\
├── loans/\
├── investments/\
├── FX/\
├── business/\
├── bulk-payments/\
├── payroll/\
├── invoices/\
├── standing-orders/\
├── direct-debits/\
├── payment-links/\
├── QR/\
├── merchants/\
├── open-banking/\
├── aggregation/\
├── KYC/\
├── support/\
├── notifications/\
├── reports/\
├── statements/\
├── documents/\
├── webhooks/\
│   ├── payments/\
│   ├── transfers/\
│   ├── cards/\
│   ├── investments/\
│   ├── FX/\
│   └── settlement/\
└── health/\
```\
\
---\
\
# 18.12 API SECURITY PIPELINE\
\
Every protected API should effectively follow:\
\
```text\
HTTP Request\
     ↓\
Request ID\
     ↓\
Rate Limit\
     ↓\
Authentication\
     ↓\
Session Validation\
     ↓\
Authorization\
     ↓\
Schema Validation\
     ↓\
Idempotency\
     ↓\
Resource Ownership\
     ↓\
Business Rules\
     ↓\
Risk Controls\
     ↓\
Application Service\
     ↓\
Database Transaction\
     ↓\
Audit\
     ↓\
Outbox\
     ↓\
Response\
```\
\
---\
\
# 18.13 FINAL SUPABASE MIGRATION ORDER\
\
The database migrations should be applied in dependency order.\
\
```text\
001 extensions\
002 identity\
003 customers\
004 staff\
005 roles\
006 permissions\
007 products\
\
010 accounts\
011 account holders\
012 account limits\
013 account holds\
\
020 wallets\
021 wallet accounts\
022 wallet balances\
\
030 ledger accounts\
031 journals\
032 journal entries\
033 ledger entries\
034 accounting periods\
\
040 transactions\
041 transaction entries\
042 transaction status\
043 reversals\
044 fees\
\
050 beneficiaries\
060 transfers\
061 transfer approvals\
062 transfer events\
\
070 payments\
071 payment methods\
072 providers\
073 payment events\
074 refunds\
\
080 cards\
081 card accounts\
082 card authorizations\
083 card transactions\
\
090 savings\
091 fixed deposits\
\
100 loans\
101 loan applications\
102 loan schedules\
103 loan payments\
\
110 investments\
111 portfolios\
112 holdings\
113 orders\
\
120 KYC\
121 AML\
122 fraud\
123 risk\
\
130 reconciliation\
131 settlement\
\
140 notifications\
141 support\
142 documents\
143 audit\
\
150 idempotency\
151 outbox\
152 jobs\
\
160 currency\
161 FX\
\
170 organizations\
171 organization members\
172 organization roles\
173 approval rules\
174 bulk payments\
175 payroll\
\
180 standing orders\
181 direct debits\
\
190 payment links\
191 QR\
192 merchants\
193 invoices\
\
200 open banking\
201 account aggregation\
\
210 financial insights\
211 rewards\
212 referrals\
\
220 operations\
221 exceptions\
222 holds\
223 restrictions\
224 incidents\
\
230 security\
231 sessions\
232 devices\
233 rate limits\
\
240 monitoring\
241 alerts\
242 health\
243 SLOs\
```\
\
The exact migration numbering can differ, but **dependency ordering must remain deliberate**.\
\
---\
\
# 18.14 DATABASE FUNCTIONS\
\
Important server-side functions should include:\
\
```text\
supabase/functions/\
├── create-account/\
├── post-ledger-entry/\
├── create-transfer/\
├── execute-transfer/\
├── reverse-transaction/\
├── create-payment/\
├── process-withdrawal/\
├── process-deposit/\
├── calculate-interest/\
├── process-loan-payment/\
├── execute-FX/\
├── reconcile-account/\
├── process-webhook/\
├── process-outbox/\
├── process-job/\
├── run-financial-integrity/\
└── health-check/\
```\
\
Financially sensitive functions should enforce the same authorization and invariant rules as the application layer.\
\
---\
\
# 18.15 DATABASE TRIGGERS\
\
Triggers should be used carefully.\
\
Appropriate uses may include:\
\
```text\
updated_at\
audit metadata where appropriate\
derived event generation\
integrity enforcement\
```\
\
Avoid hiding major financial business logic inside dozens of invisible triggers.\
\
For financial operations, explicit application/database transaction workflows are easier to reason about and audit.\
\
---\
\
# 18.16 RLS ARCHITECTURE\
\
The RLS model becomes:\
\
```text\
User\
 ↓\
auth.uid()\
 ↓\
profile/customer\
 ↓\
organization membership if applicable\
 ↓\
role/permission\
 ↓\
resource ownership\
 ↓\
RLS policy\
 ↓\
data\
```\
\
Customer:\
\
```text\
customer_id = authenticated customer's ID\
```\
\
Business:\
\
```text\
organization_id\
+\
organization membership\
+\
organization permission\
```\
\
Staff:\
\
```text\
staff identity\
+\
role\
+\
permission\
+\
resource restrictions\
```\
\
---\
\
# 18.17 FINAL SECURITY BOUNDARIES\
\
```text\
Browser\
   │\
   │ public/anon credentials only\
   ▼\
Next.js\
   │\
   ├── authentication\
   ├── authorization\
   ├── validation\
   ├── rate limits\
   └── application services\
          │\
          ▼\
     Supabase/Postgres\
          │\
          ├── RLS\
          ├── constraints\
          ├── transactions\
          └── ledger\
```\
\
Privileged credentials remain:\
\
```text\
SERVER ONLY\
```\
\
---\
\
# 18.18 FINAL FINANCIAL TRANSACTION ARCHITECTURE\
\
For any operation moving money:\
\
```text\
Customer\
   ↓\
UI\
   ↓\
API\
   ↓\
Authentication\
   ↓\
Authorization\
   ↓\
Validation\
   ↓\
Idempotency\
   ↓\
Ownership\
   ↓\
Limits\
   ↓\
Risk\
   ↓\
Account/Wallet Lock\
   ↓\
Database Transaction\
   ↓\
Ledger\
   ↓\
Balance/State\
   ↓\
Audit\
   ↓\
Outbox\
   ↓\
Commit\
   ↓\
Provider / Worker\
   ↓\
Webhook\
   ↓\
Reconciliation\
   ↓\
Settlement\
   ↓\
Notification\
```\
\
This is the core of the World Bank architecture.\
\
---\
\
# 18.19 FINAL CUSTOMER EXPERIENCE\
\
The customer-facing application now covers:\
\
```text\
Authentication\
Onboarding\
Identity verification\
Accounts\
Wallet\
Transfers\
Payments\
Beneficiaries\
Cards\
Deposits\
Withdrawals\
Savings\
Fixed deposits\
Loans\
Investments\
Multi-currency\
FX\
Statements\
Documents\
Notifications\
Rewards\
Referrals\
Financial insights\
Business banking\
Support\
Live chat\
Chatbot\
Disputes\
Complaints\
Service requests\
Branches\
Appointments\
Security\
Preferences\
Language\
Accessibility\
```\
\
---\
\
# 18.20 FINAL STAFF EXPERIENCE\
\
Staff/admin experience:\
\
```text\
Operations dashboard\
Customer management\
Account management\
Transaction monitoring\
Transfer review\
Payment review\
Card management\
KYC\
AML\
Fraud\
Risk\
Disputes\
Chargebacks\
Complaints\
Reconciliation\
Settlement\
Approvals\
Support\
Cases\
Reports\
Audit\
Security\
Jobs\
Provider health\
Incidents\
Monitoring\
Alerts\
Configuration\
Staff\
Roles\
Permissions\
```\
\
---\
\
# 18.21 FINAL BUSINESS EXPERIENCE\
\
Business customers receive:\
\
```text\
Organization\
Members\
Roles\
Permissions\
Accounts\
Cards\
Beneficiaries\
Transfers\
Maker-checker\
Bulk payments\
Payroll\
Invoices\
Payment links\
Reports\
Statements\
Approvals\
Limits\
Audit\
Open Banking\
Account aggregation\
```\
\
---\
\
# 18.22 FINAL OPERATIONAL FLOW\
\
At this stage, World Bank can be visualized as:\
\
```text\
                         WORLD BANK\
                             │\
        ┌────────────────────┼────────────────────┐\
        │                    │                    │\
     CUSTOMER              BUSINESS             STAFF\
        │                    │                    │\
        ▼                    ▼                    ▼\
   Web Banking         Business Banking     Operations\
        │                    │                    │\
        └──────────────┬─────┴────────────────────┘\
                       │\
                       ▼\
                 APPLICATION\
                       │\
        ┌──────────────┼──────────────┐\
        │              │              │\
      DOMAIN       SERVICES       SECURITY\
        │              │              │\
        └──────────────┼──────────────┘\
                       │\
                       ▼\
                 TRANSACTION\
                       │\
        ┌──────────────┼──────────────┐\
        │              │              │\
      RISK           LEDGER         AUDIT\
        │              │              │\
        └──────────────┼──────────────┘\
                       │\
                       ▼\
                    OUTBOX\
                       │\
              ┌────────┴────────┐\
              │                 │\
           WORKERS          PROVIDERS\
              │                 │\
              └────────┬────────┘\
                       │\
                       ▼\
                 RECONCILIATION\
                       │\
                       ▼\
                   SETTLEMENT\
                       │\
                       ▼\
                  MONITORING\
```\
\
---\
\
# 18.23 FINAL PROJECT QUALITY BAR\
\
The completed World Bank project should not be considered finished merely because:\
\
```text\
npm run build\
```\
\
passes.\
\
The actual release standard is:\
\
```text\
BUILD\
+\
SECURITY\
+\
DATABASE INTEGRITY\
+\
RLS\
+\
LEDGER INTEGRITY\
+\
FINANCIAL CORRECTNESS\
+\
IDEMPOTENCY\
+\
CONCURRENCY SAFETY\
+\
PROVIDER SAFETY\
+\
RECONCILIATION\
+\
SETTLEMENT\
+\
AUDITABILITY\
+\
OBSERVABILITY\
+\
BACKUPS\
+\
DISASTER RECOVERY\
+\
TESTING\
```\
\
---\
\
# 18.24 THE COMPLETE WORLD BANK STACK\
\
The final technology architecture is therefore:\
\
```text\
┌──────────────────────────────────────────────┐\
│                WORLD BANK UI                  │\
│       Next.js / React / Responsive UI        │\
├──────────────────────────────────────────────┤\
│              APPLICATION ROUTES              │\
│       Customer / Business / Admin / API      │\
├──────────────────────────────────────────────┤\
│               SECURITY LAYER                 │\
│ Auth / MFA / RBAC / RLS / Rate Limits        │\
├──────────────────────────────────────────────┤\
│              APPLICATION LAYER               │\
│        Use Cases / Workflows / Actions       │\
├──────────────────────────────────────────────┤\
│                 DOMAIN                       │\
│ Money / Ledger / Accounts / Risk / Rules     │\
├──────────────────────────────────────────────┤\
│                SERVICES                      │\
│ Banking / Financial / Support / Operations   │\
├──────────────────────────────────────────────┤\
│              REPOSITORIES                    │\
│          PostgreSQL Data Access              │\
├──────────────────────────────────────────────┤\
│                 SUPABASE                     │\
│ PostgreSQL / Auth / RLS / Storage / Events   │\
├──────────────────────────────────────────────┤\
│              INTEGRATIONS                    │\
│ Payments / Transfers / Cards / FX / KYC     │\
├──────────────────────────────────────────────┤\
│              JOBS \u0026 WORKERS                  │\
│ Outbox / Queues / Scheduled Processing       │\
├──────────────────────────────────────────────┤\
│            RECONCILIATION                    │\
│ Internal Records ↔ Provider Records          │\
├──────────────────────────────────────────────┤\
│             OBSERVABILITY                    │\
│ Logs / Metrics / Traces / Alerts / SLOs      │\
├──────────────────────────────────────────────┤\
│          BACKUP \u0026 DISASTER RECOVERY          │\
│ Restore / Failover / RPO / RTO               │\
└──────────────────────────────────────────────┘\
```\
\
That completes the **testing architecture and final system assembly**. The next practical stage is to turn this architecture into the **actual implementation codebase**, starting with the repository scaffold, `package.json`, TypeScript configuration, environment validation, Supabase setup, authentication, database migrations, RLS policies, core domain types, and the first working customer dashboard.",{},{"_428":14191,"_435":14870,"_54":14871,"_56":14871,"_439":14872,"_441":442,"_444":445,"_446":14873,"_448":449},"f9a429b6-3513-43e5-927c-cb3cfabac5aa",[14180],{"_923":937,"_446":14876},1790047014.342039,{"_918":919,"_920":14875},{"_933":34,"_477":14874,"_461":109,"_467":14204,"_469":470,"_471":14205,"_473":14205,"_474":109,"_66":67,"_476":14868,"_479":10,"_475":14},"e54c5874-4644-4cd5-8abc-bc421aead81b",[936],{},{"_428":14868,"_435":14880,"_54":14881,"_56":14882,"_439":14883,"_441":442,"_444":445,"_446":14884,"_448":449},"4b51eec6-1d0a-4b35-9802-8cbbe669f524",[14191],{"_923":952,"_446":14887},1790050640.397235,1790047125.700775,{"_918":919,"_920":14885},{"_947":14,"_948":14,"_467":14204,"_949":-5,"_471":14205,"_473":14205,"_477":14874,"_479":10,"_475":14},[14886],"Very good go on",{},{"_428":14878,"_435":14891,"_54":14892,"_56":14893,"_439":14894,"_441":442,"_443":34,"_444":445,"_446":14895,"_448":449,"_450":451},"509953e5-b40e-4eb3-8862-90dcd8941db3",[14868],{"_923":924,"_446":15052},1790045482.438822,1790045614.731031,{"_918":919,"_920":15050},{"_452":14896,"_454":34,"_455":14897,"_457":14898,"_459":14899,"_461":109,"_462":14900,"_464":14901,"_466":34,"_467":14902,"_469":470,"_471":14903,"_473":14903,"_474":109,"_66":67,"_475":34,"_476":14889,"_477":14904,"_479":10},{"_50":914,"_915":15049},[],[],[],{"_480":14905,"_482":14906,"_484":14907,"_486":14908,"_488":14909,"_490":14910,"_492":14911,"_494":14912,"_496":14913,"_498":14914,"_500":14915,"_502":14916,"_504":14917,"_506":14918,"_508":14919,"_510":14920,"_512":14921,"_514":14922,"_516":14923,"_518":14924,"_520":14925,"_522":14926,"_524":14927,"_526":14928,"_528":14929,"_530":14930,"_532":14931,"_534":14932,"_536":14933,"_538":14934,"_540":14935,"_542":14936,"_544":14937,"_546":14938,"_548":14939,"_550":14940,"_552":14941,"_554":14942,"_556":14943,"_558":14944,"_560":14945,"_562":14946,"_564":14947,"_566":14948,"_568":14949,"_570":14950,"_572":14951,"_574":14952,"_576":14953,"_578":14954,"_580":14955,"_582":14956,"_584":14957,"_586":14958,"_588":14959,"_590":14960,"_592":14961,"_594":14962,"_596":14963,"_598":14964,"_600":14965,"_602":14966,"_604":14967,"_606":14968,"_608":14969,"_610":14970,"_612":14971,"_614":14972,"_616":14973,"_618":14974,"_620":14975,"_622":14976},[],"46063743-db2a-445e-9f56-448bb33e1010","1ca8a8e8-45d6-4518-8e1e-dac2b440bfba","828327f1-2412-4782-aafe-4e6572da05ac",{"_428":15048,"_745":14,"_746":14,"_747":-5},{"_428":15047,"_745":14,"_746":14,"_747":-5},{"_428":15046,"_745":14,"_746":14,"_747":-5},{"_428":15045,"_745":14,"_746":14,"_747":-5},{"_428":15044,"_745":14,"_746":14,"_747":-5},{"_428":15043,"_745":14,"_746":14,"_747":-5},{"_428":15042,"_745":14,"_746":14,"_747":-5},{"_428":15041,"_745":14,"_746":14,"_747":-5},{"_428":15040,"_745":14,"_746":14,"_747":-5},{"_428":15039,"_745":14,"_746":14,"_747":-5},{"_428":15038,"_745":14,"_746":14,"_747":-5},{"_428":15037,"_745":14,"_746":14,"_747":-5},{"_428":15036,"_745":14,"_746":14,"_747":-5},{"_428":15035,"_745":14,"_746":14,"_747":-5},{"_428":15034,"_745":14,"_746":14,"_747":-5},{"_428":15033,"_745":14,"_746":14,"_747":-5},{"_428":15032,"_745":14,"_746":14,"_747":-5},{"_428":15031,"_745":14,"_746":14,"_747":-5},{"_428":15030,"_745":14,"_746":14,"_747":-5},{"_428":15029,"_745":14,"_746":14,"_747":-5},{"_428":15028,"_745":14,"_746":14,"_747":-5},{"_428":15027,"_745":14,"_746":14,"_747":-5},{"_428":15026,"_745":14,"_746":14,"_747":-5},{"_428":15025,"_745":14,"_746":14,"_747":-5},{"_428":15024,"_745":14,"_746":14,"_747":-5},{"_428":15023,"_745":14,"_746":14,"_747":-5},{"_428":15022,"_745":14,"_746":14,"_747":-5},{"_428":15021,"_745":14,"_746":14,"_747":-5},{"_428":15020,"_745":14,"_746":14,"_747":-5},{"_428":15019,"_745":14,"_746":14,"_747":-5},{"_428":15018,"_745":14,"_746":14,"_747":-5},{"_428":15017,"_745":14,"_746":14,"_747":-5},{"_428":15016,"_745":14,"_746":14,"_747":-5},{"_428":15015,"_745":14,"_746":14,"_747":-5},{"_428":15014,"_745":14,"_746":14,"_747":-5},{"_428":15013,"_745":14,"_746":14,"_747":-5},{"_428":15012,"_745":14,"_746":14,"_747":-5},{"_428":15011,"_745":14,"_746":14,"_747":-5},{"_428":15010,"_745":14,"_746":14,"_747":-5},{"_428":15009,"_745":14,"_746":14,"_747":-5},{"_428":15008,"_745":14,"_746":14,"_747":-5},{"_428":15007,"_745":14,"_746":14,"_747":-5},{"_428":15006,"_745":14,"_746":14,"_747":-5},{"_428":15005,"_745":14,"_746":14,"_747":-5},{"_428":15004,"_745":14,"_746":14,"_747":-5},{"_428":15003,"_745":14,"_746":14,"_747":-5},{"_428":15002,"_745":14,"_746":14,"_747":-5},{"_428":15001,"_745":14,"_746":14,"_747":-5},{"_428":15000,"_745":14,"_746":14,"_747":-5},{"_428":14999,"_745":14,"_746":14,"_747":-5},{"_428":14998,"_745":14,"_746":14,"_747":-5},{"_428":14997,"_745":14,"_746":14,"_747":-5},{"_428":14996,"_745":14,"_746":14,"_747":-5},{"_428":14995,"_745":14,"_746":14,"_747":-5},{"_428":14994,"_745":14,"_746":14,"_747":-5},{"_428":14993,"_745":14,"_746":14,"_747":-5},{"_428":14992,"_745":14,"_746":14,"_747":-5},{"_428":14991,"_745":14,"_746":14,"_747":-5},{"_428":14990,"_745":14,"_746":14,"_747":-5},{"_428":14989,"_745":14,"_746":14,"_747":-5},{"_428":14988,"_745":14,"_746":14,"_747":-5},{"_428":14987,"_745":14,"_746":14,"_747":-5},{"_428":14986,"_745":14,"_746":14,"_747":-5},{"_428":14985,"_745":14,"_746":14,"_747":-5},{"_428":14984,"_745":14,"_746":14,"_747":-5},{"_428":14983,"_745":14,"_746":14,"_747":-5},{"_428":14982,"_745":14,"_746":14,"_747":-5},{"_428":14981,"_745":14,"_746":14,"_747":-5},{"_428":14980,"_745":14,"_746":14,"_747":-5},{"_428":14979,"_745":14,"_746":14,"_747":-5},{"_428":14978,"_745":14,"_746":14,"_747":-5},{"_428":14977,"_745":14,"_746":14,"_747":-5},"1zgmos","29pyax","sxcnbh","iynogq","n218fd","c0rukb","uyz8pi","taj74o","uiomie","c6rawq","3vduiv","ii2md9","xu1kho","w6adnt","lbe7hp","c49jvw","rpje80","g1gx0s","yg7x8u","iqhzjc","hf560h","lrsilb","o5oawu","dkmm63","sb9bwl","uf7tem","1yb5aq","7r2fcj","a3vqwr","4r44ji","1n3fzb","twb4oj","ld9prg","shfmoc","36p5zo","yviqh0","fo3hb0","qcdj0h","21l26r","wdzs2e","rg3yig","8bx150","hv7w0b","duhwfy","w19ekq","9m2nlp","9rs2vm","6pcmx1","u1utwg","0m4nqz","d3c1vj","m6wi0j","bxk2rx","oftuhl","lxfvka","ecfqij","s7e0p9","i7n9cu","ms08kt","umy1c4","n6yz8k","2gxe3h","5w1dyc","z0zf16","n1lv0t","0yc8js","9eac3r","tjnf1z","2ryaxt","3z8n9i","ds81xm","490g4c",[917],[15051],"Absolutely. We continue with the existing World Bank architecture.\
\
# 
