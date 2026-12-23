# PHASE 16 — PRODUCTION INFRASTRUCTURE

PHASE 16 — PRODUCTION INFRASTRUCTURE\
\
Now we move from application architecture into **deployment architecture**.\
\
World Bank needs at least:\
\
```text id=\"f2y5k8\"\
Development\
    ↓\
Staging\
    ↓\
Production\
```\
\
Never use the production database as the development playground.\
\
---\
\
# 16.1 Environment structure\
\
```text id=\"m7w2q1\"\
.env.example\
\
.env.local\
.env.development\
\
.env.staging\
\
.env.production\
```\
\
But production secrets should normally be injected through the deployment/secrets-management system rather than committed to files.\
\
---\
\
# 16.2 Environment configuration\
\
Create:\
\
```text id=\"v8q4c0\"\
src/config/\
├── env.ts\
├── app.ts\
├── database.ts\
├── security.ts\
├── payments.ts\
├── transfers.ts\
├── cards.ts\
├── notifications.ts\
├── storage.ts\
├── jobs.ts\
├── observability.ts\
└── index.ts\
```\
\
Use validated environment variables.\
\
Example:\
\
```ts id=\"b5x0n9\"\
import { z } from \"zod\";\
\
const envSchema = z.object({\
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),\
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),\
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),\
});\
\
export const env = envSchema.parse({\
  NEXT_PUBLIC_SUPABASE_URL:\
    process.env.NEXT_PUBLIC_SUPABASE_URL,\
\
  NEXT_PUBLIC_SUPABASE_ANON_KEY:\
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,\
\
  SUPABASE_SERVICE_ROLE_KEY:\
    process.env.SUPABASE_SERVICE_ROLE_KEY,\
});\
```\
\
The privileged key must only be loaded in server-only code.\
\
---\
\
# 16.3 Deployment architecture\
\
Conceptually:\
\
```text id=\"8n1v6x\"\
                         INTERNET\
                            │\
                            ▼\
                       DNS / CDN\
                            │\
                            ▼\
                         WAF\
                            │\
                            ▼\
                     NEXT.JS WEB APP\
                            │\
             ┌──────────────┼──────────────┐\
             ▼              ▼              ▼\
          API/API       Server Jobs     Webhooks\
             │              │              │\
             └──────────────┼──────────────┘\
                            ▼\
                         SUPABASE\
                     ┌──────┴──────┐\
                     ▼             ▼\
                 Postgres       Storage\
                     │\
                     ▼\
               External Systems\
```\
\
---\
\
# 16.4 CI/CD\
\
Create:\
\
```text id=\"5f0r7w\"\
.github/\
├── workflows/\
│   ├── ci.yml\
│   ├── test.yml\
│   ├── security.yml\
│   ├── migration-check.yml\
│   ├── staging-deploy.yml\
│   └── production-deploy.yml\
│\
├── dependabot.yml\
└── pull_request_template.md\
```\
\
---\
\
# 16.5 CI pipeline\
\
Every pull request should go through:\
\
```text id=\"w0x4q6\"\
Pull Request\
↓\
Install dependencies\
↓\
TypeScript check\
↓\
Lint\
↓\
Unit tests\
↓\
Integration tests\
↓\
RLS/security tests\
↓\
Build\
↓\
Dependency audit\
↓\
Secret scanning\
↓\
Migration validation\
↓\
PASS / FAIL\
```\
\
---\
\
# 16.6 Deployment pipeline\
\
Staging:\
\
```text id=\"g7y2m4\"\
Merge\
↓\
CI\
↓\
Build\
↓\
Deploy staging\
↓\
Run migrations\
↓\
Smoke tests\
↓\
E2E tests\
↓\
Health check\
↓\
Ready\
```\
\
Production:\
\
```text id=\"v1f8n2\"\
Approved release\
↓\
Production build\
↓\
Pre-deployment checks\
↓\
Database migration plan\
↓\
Deployment\
↓\
Health checks\
↓\
Smoke tests\
↓\
Monitor\
↓\
Release complete\
```\
\
---\
\
# 16.7 Database migrations\
\
Migration rules:\
\
```text id=\"n8v5k3\"\
Never edit an already-applied production migration.\
\
Create a new migration.\
\
Test migration forward.\
\
Test rollback/recovery strategy.\
\
Verify indexes.\
\
Verify constraints.\
\
Verify RLS.\
\
Verify performance.\
```\
\
For dangerous schema changes use an expand/contract approach:\
\
```text id=\"s7h1x0\"\
EXPAND\
↓\
Deploy compatible code\
↓\
Backfill\
↓\
Switch reads/writes\
↓\
Verify\
↓\
CONTRACT\
```\
\
---\
\
# 16.8 Backups\
\
Financial data requires a serious backup strategy.\
\
Back up:\
\
```text id=\"z4m6t2\"\
Postgres\
Documents\
Customer files\
Configuration\
Critical audit records\
Operational metadata\
```\
\
But backups must also be:\
\
```text id=\"d8v0r5\"\
Encrypted\
Access-controlled\
Monitored\
Tested\
Retained according to policy\
```\
\
A backup that has never been restored is not sufficient evidence of recoverability.\
\
---\
\
# 16.9 Disaster recovery\
\
Define:\
\
```text id=\"q2w7m9\"\
RPO\
Recovery Point Objective\
\
RTO\
Recovery Time Objective\
```\
\
For each critical subsystem:\
\
```text id=\"4h8x1a\"\
Customer authentication\
Accounts\
Ledger\
Payments\
Transfers\
Cards\
Loans\
Investments\
Notifications\
Support\
```\
\
Define recovery procedures.\
\
---\
\
# 16.10 Disaster recovery architecture\
\
```text id=\"r8k3w6\"\
PRIMARY ENVIRONMENT\
        │\
        ├── Database\
        ├── Application\
        ├── Storage\
        └── Jobs\
              │\
              ▼\
        Backup / Recovery\
              │\
              ▼\
      RECOVERY ENVIRONMENT\
```\
\
The exact topology should depend on the required availability, regulatory requirements, provider capabilities, and budget.\
\
---\
\
# 16.11 Secrets\
\
Secrets include:\
\
```text id=\"y6c1r4\"\
Supabase service key\
Payment provider secrets\
Transfer provider secrets\
Webhook signing secrets\
Encryption keys\
OAuth credentials\
Email provider credentials\
SMS credentials\
Investment provider credentials\
Open banking credentials\
```\
\
Never:\
\
```text id=\"s1f7k2\"\
commit secrets to Git\
put secrets in frontend code\
put service-role keys in NEXT_PUBLIC_ variables\
log secrets\
send secrets to analytics\
store plaintext credentials in ordinary database tables\
```\
\
---\
\
# 16.12 Secret rotation\
\
Create a documented process:\
\
```text id=\"h8q4z2\"\
Generate new secret\
↓\
Deploy new secret\
↓\
Verify\
↓\
Revoke old secret\
↓\
Monitor\
```\
\
For credentials supporting overlapping validity, use dual-key rotation:\
\
```text id=\"p9s5w3\"\
OLD KEY + NEW KEY\
       ↓\
Migrate consumers\
       ↓\
Verify\
       ↓\
Disable OLD KEY\
```\
\
---\
\
# 16.13 Storage architecture\
\
For documents:\
\
```text id=\"w2n6c8\"\
supabase/storage/\
├── customer-documents\
├── kyc-documents\
├── statements\
├── invoices\
├── loan-documents\
├── investment-documents\
├── dispute-evidence\
└── support-attachments\
```\
\
Do not make sensitive buckets publicly readable.\
\
Use authorization-controlled access and signed URLs where appropriate.\
\
---\
\
# 16.14 Storage access\
\
Flow:\
\
```text id=\"q7k2v0\"\
Customer requests document\
↓\
Authenticate\
↓\
Authorize ownership\
↓\
Check document permissions\
↓\
Generate short-lived access\
↓\
Return document\
```\
\
Not:\
\
```text id=\"f6m8x1\"\
Public bucket\
↓\
Anyone with URL\
↓\
Customer document\
```\
\
---\
\
# 16.15 Production logging\
\
Production logs should have:\
\
```text id=\"j0p8v3\"\
timestamp\
level\
service\
environment\
request_id\
trace_id\
event\
resource_type\
resource_id\
actor_type\
actor_id\
result\
error_code\
duration\
```\
\
Sensitive fields are redacted.\
\
---\
\
# 16.16 Production deployment structure\
\
Add:\
\
```text id=\"r5w7x3\"\
infra/\
├── environments/\
│   ├── development/\
│   ├── staging/\
│   └── production/\
│\
├── networking/\
├── secrets/\
├── monitoring/\
├── backups/\
├── storage/\
├── workers/\
├── cron/\
└── README.md\
```\
\
The exact infrastructure-as-code tool can be selected later based on the deployment environment.\
\
---\
\
# 16.17 Production scripts\
\
Expand:\
\
```text id=\"m4q8y7\"\
scripts/\
├── check-env.ts\
├── validate-config.ts\
├── validate-migrations.ts\
├── seed-development.ts\
├── seed-staging.ts\
├── create-admin.ts\
├── create-test-customer.ts\
├── generate-types.ts\
├── run-reconciliation.ts\
├── run-health-check.ts\
├── run-smoke-tests.ts\
├── backup-check.ts\
└── verify-production.ts\
```\
\
---\
\
# 16.18 Production release checklist\
\
Before release:\
\
```text id=\"n2g7x4\"\
□ CI passed\
□ TypeScript passed\
□ Lint passed\
□ Unit tests passed\
□ Integration tests passed\
□ Security tests passed\
□ RLS tests passed\
□ Migration validated\
□ Backup verified\
□ Secrets verified\
□ Environment verified\
□ Provider credentials verified\
□ Webhook endpoints verified\
□ Health checks passed\
□ Monitoring enabled\
□ Alerting enabled\
□ Rollback procedure ready\
□ Incident contacts configured\
```\
\
---\
\
# 16.19 Updated World Bank architecture\
\
We now have four major layers:\
\
```text id=\"q8f3m1\"\
                    WORLD BANK\
                       │\
       ┌───────────────┼────────────────┐\
       │               │                │\
       ▼               ▼                ▼\
 CUSTOMER          BUSINESS         ADMIN/OPS\
 BANKING           BANKING          CONTROL CENTER\
       │               │                │\
       └───────────────┼────────────────┘\
                       ▼\
                  CORE BANKING\
                       │\
        ┌──────────────┼──────────────┐\
        ▼              ▼              ▼\
      LEDGER       RISK/COMPLIANCE   EVENTS\
        │              │              │\
        └──────────────┼──────────────┘\
                       ▼\
                INFRASTRUCTURE\
                       │\
       ┌───────────────┼────────────────┐\
       ▼               ▼                ▼\
   SUPABASE         PROVIDERS       OBSERVABILITY\
       │                                │\
       └────────────────┬───────────────┘\
                        ▼\
                 SECURITY / DR\
```\
\
---\
\
# NEXT: 
