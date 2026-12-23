# PHASE 53 — INFRASTRUCTURE + KUBERNETES / CLOUD + DEPLOYMENT ARCHITECTURE

PHASE 53 — INFRASTRUCTURE + KUBERNETES / CLOUD + DEPLOYMENT ARCHITECTURE\
\
**STATUS: ARCHITECTURE IN PROGRESS**\
\
This phase turns the World Bank application architecture into a deployable production platform. The key rule is:\
\
\u003e **Infrastructure must protect financial correctness, not merely keep the website online.**\
\
A deployment, scaling event, node failure, network failure, provider outage, or infrastructure migration must never create duplicate financial transactions, bypass authorization, corrupt ledger state, or produce an unsafe “successful” response.\
\
---\
\
# 53.1 — Master Cloud Architecture\
\
```text\
                         INTERNET\
                            │\
                            ▼\
                    ┌───────────────┐\
                    │      DNS      │\
                    └───────┬───────┘\
                            │\
                            ▼\
                    ┌───────────────┐\
                    │ CDN / WAF /   │\
                    │ DDoS CONTROL  │\
                    └───────┬───────┘\
                            │\
                            ▼\
                    ┌───────────────┐\
                    │ LOAD BALANCER │\
                    └───────┬───────┘\
                            │\
             ┌──────────────┼──────────────┐\
             ▼              ▼              ▼\
        NEXT.JS WEB     API WORKERS    WEBHOOK EDGE\
             │              │              │\
             └──────────────┼──────────────┘\
                            ▼\
                    PRIVATE SERVICE\
                       NETWORK\
                            │\
       ┌────────────────────┼────────────────────┐\
       │                    │                    │\
       ▼                    ▼                    ▼\
   POSTGRES             REDIS/CACHE          QUEUES\
       │                    │                    │\
       │                    │                    ▼\
       │                    │              WORKER POOLS\
       │                    │                    │\
       │                    └────────┐           │\
       │                             │           │\
       ▼                             ▼           ▼\
   STORAGE                      EVENT BUS    SCHEDULED JOBS\
       │\
       └─────────────────────┬───────────────────\
                             ▼\
                       PROVIDER LAYER\
                             │\
          ┌──────────────────┼─────────────────┐\
          ▼                  ▼                 ▼\
       PAYMENTS           CARDS             BANKS\
          │                  │                 │\
          └──────────────────┼─────────────────┘\
                             ▼\
                       OBSERVABILITY\
                  Logs / Metrics / Traces\
                             │\
                             ▼\
                         SOC / SIEM\
```\
\
---\
\
# 53.2 — Environment Architecture\
\
World Bank should have **strictly separated environments**.\
\
```text\
DEVELOPMENT\
    │\
    ▼\
CI VALIDATION\
    │\
    ▼\
STAGING\
    │\
    ├── integration testing\
    ├── migration testing\
    ├── provider sandbox testing\
    ├── load testing\
    └── security testing\
    │\
    ▼\
PRODUCTION\
```\
\
Production must not share:\
\
- database\
- Redis\
- queues\
- storage buckets\
- service-role credentials\
- provider production credentials\
- encryption keys\
- webhook secrets\
- Kubernetes namespaces\
- CI deployment credentials\
\
with development or staging.\
\
### Environment identifiers\
\
```ts\
export type Environment =\
  | \"development\"\
  | \"test\"\
  | \"staging\"\
  | \"production\";\
```\
\
Configuration must be environment-specific.\
\
```text\
src/config/\
├── app.ts\
├── database.ts\
├── cache.ts\
├── queue.ts\
├── storage.ts\
├── providers.ts\
├── security.ts\
├── observability.ts\
├── environments/\
│   ├── development.ts\
│   ├── test.ts\
│   ├── staging.ts\
│   └── production.ts\
└── index.ts\
```\
\
---\
\
# 53.3 — Cloud Account / Project Separation\
\
For a serious banking deployment, isolate environments at the cloud-account/project level where possible.\
\
```text\
World Bank Organization\
│\
├── Security Account\
│\
├── Logging Account\
│\
├── Shared Services Account\
│\
├── Development Account\
│\
├── Staging Account\
│\
└── Production Account\
```\
\
Production administrators should not automatically have unrestricted access to development resources, and developers should not automatically have production write access.\
\
---\
\
# 53.4 — Production Network\
\
The production network should be segmented.\
\
```text\
                         INTERNET\
                            │\
                            ▼\
                    PUBLIC EDGE NETWORK\
                            │\
                  CDN / WAF / LB\
                            │\
                            ▼\
                    APPLICATION SUBNET\
                            │\
             ┌──────────────┼──────────────┐\
             ▼              ▼              ▼\
          WEB PODS       API PODS       WEBHOOK PODS\
             │              │              │\
             └──────────────┼──────────────┘\
                            ▼\
                     PRIVATE SERVICES\
                            │\
       ┌────────────────────┼────────────────────┐\
       ▼                    ▼                    ▼\
 DATABASE SUBNET       CACHE SUBNET        QUEUE SUBNET\
       │                    │                    │\
       └────────────────────┼────────────────────┘\
                            ▼\
                     WORKER SUBNET\
```\
\
No public internet route should exist directly to PostgreSQL.\
\
Likewise:\
\
```text\
Internet\
   X\
   │\
PostgreSQL\
```\
\
is prohibited.\
\
Only approved private connectivity should reach the database.\
\
---\
\
# 53.5 — Availability Zones\
\
Production should be distributed across multiple availability zones where the selected cloud architecture supports it.\
\
```text\
                 PRODUCTION REGION\
                       │\
       ┌───────────────┼────────────────┐\
       │               │                │\
       ▼               ▼                ▼\
      AZ-A            AZ-B             AZ-C\
       │               │                │\
    Web/API         Web/API          Web/API\
    Workers         Workers          Workers\
       │               │                │\
       └───────────────┼────────────────┘\
                       │\
                    Database\
                  HA / Primary\
                       │\
                    Replica\
```\
\
The application should not depend on a single compute node.\
\
---\
\
# 53.6 — Kubernetes Architecture\
\
Kubernetes becomes the orchestration layer for application workloads.\
\
```text\
Kubernetes Cluster\
│\
├── ingress-system\
├── application\
├── workers\
├── jobs\
├── monitoring\
├── security\
└── platform\
```\
\
Namespaces:\
\
```text\
world-bank-ingress\
world-bank-app\
world-bank-workers\
world-bank-jobs\
world-bank-monitoring\
world-bank-security\
world-bank-platform\
```\
\
Production resources should not be casually deployed into the default namespace.\
\
---\
\
# 53.7 — Application Workloads\
\
The main application should be divided into workload classes.\
\
```text\
world-bank-app\
│\
├── web\
│   └── Next.js\
│\
├── api\
│   └── API handlers / application services\
│\
├── webhook\
│   └── provider webhook processing\
│\
└── admin\
    └── administrative application\
```\
\
Workers:\
\
```text\
world-bank-workers\
│\
├── financial-worker\
├── notification-worker\
├── reconciliation-worker\
├── settlement-worker\
├── fraud-worker\
├── aml-worker\
├── document-worker\
├── analytics-worker\
├── communication-worker\
└── general-worker\
```\
\
Jobs:\
\
```text\
world-bank-jobs\
│\
├── scheduled-jobs\
├── EOD jobs\
├── interest jobs\
├── statement jobs\
├── backup jobs\
├── reporting jobs\
└── maintenance jobs\
```\
\
---\
\
# 53.8 — Why Financial Workers Must Be Separated\
\
Do not put every background process into one worker pool.\
\
For example:\
\
```text\
Email Worker\
    ↓\
Email provider slow\
    ↓\
Email jobs pile up\
```\
\
should **not** cause:\
\
```text\
Ledger Worker\
    ↓\
blocked\
```\
\
Similarly:\
\
```text\
Analytics Worker\
    ↓\
large batch\
```\
\
must not consume all resources needed by:\
\
```text\
Transfer Worker\
```\
\
Therefore each critical workload receives its own queue and worker capacity.\
\
---\
\
# 53.9 — Container Architecture\
\
Each deployable workload receives a controlled container image.\
\
```text\
infra/\
└── containers/\
    ├── web/\
    ├── api/\
    ├── webhook/\
    ├── workers/\
    │   ├── financial/\
    │   ├── notifications/\
    │   ├── reconciliation/\
    │   ├── settlement/\
    │   ├── fraud/\
    │   └── analytics/\
    └── jobs/\
```\
\
Example conceptual Dockerfile:\
\
```dockerfile\
FROM node:22-alpine AS base\
\
WORKDIR /app\
\
COPY package*.json ./\
RUN npm ci\
\
COPY . .\
\
RUN npm run build\
\
FROM node:22-alpine AS runner\
\
WORKDIR /app\
\
ENV NODE_ENV=production\
\
COPY --from=base /app ./\
\
USER node\
\
CMD [\"npm\", \"run\", \"start\"]\
```\
\
Production images should:\
\
- use pinned base images\
- run as non-root\
- contain only required runtime files\
- contain no secrets\
- be vulnerability scanned\
- be signed where supported\
- have immutable version tags\
\
Avoid:\
\
```text\
latest\
```\
\
for production deployments.\
\
Use:\
\
```text\
world-bank-web:2026.09.22-\u003cgit-sha\u003e\
```\
\
---\
\
# 53.10 — Kubernetes Deployment\
\
Example conceptual deployment:\
\
```yaml\
apiVersion: apps/v1\
kind: Deployment\
metadata:\
  name: world-bank-api\
spec:\
  replicas: 3\
\
  strategy:\
    type: RollingUpdate\
    rollingUpdate:\
      maxUnavailable: 0\
      maxSurge: 1\
\
  selector:\
    matchLabels:\
      app: world-bank-api\
\
  template:\
    metadata:\
      labels:\
        app: world-bank-api\
\
    spec:\
      containers:\
        - name: api\
          image: world-bank-api:IMMUTABLE_VERSION\
\
          ports:\
            - containerPort: 3000\
\
          resources:\
            requests:\
              cpu: \"500m\"\
              memory: \"512Mi\"\
\
            limits:\
              cpu: \"2\"\
              memory: \"2Gi\"\
\
          readinessProbe:\
            httpGet:\
              path: /api/health/ready\
              port: 3000\
\
          livenessProbe:\
            httpGet:\
              path: /api/health/live\
              port: 3000\
```\
\
---\
\
# 53.11 — Pod Disruption Budgets\
\
Critical services need disruption protection.\
\
```yaml\
apiVersion: policy/v1\
kind: PodDisruptionBudget\
metadata:\
  name: world-bank-api\
spec:\
  minAvailable: 2\
  selector:\
    matchLabels:\
      app: world-bank-api\
```\
\
This helps prevent maintenance operations from removing too much application capacity simultaneously.\
\
---\
\
# 53.12 — Autoscaling\
\
Autoscaling should consider more than CPU.\
\
For API:\
\
```text\
CPU\
Memory\
Request rate\
Latency\
Concurrent requests\
```\
\
For workers:\
\
```text\
Queue depth\
Queue age\
Processing latency\
Failure rate\
CPU\
Memory\
```\
\
For financial workers, queue-based scaling must still have a hard maximum.\
\
Example:\
\
```text\
Queue depth\
   │\
   ▼\
Worker HPA\
   │\
   ├── minimum: 2\
   ├── normal: 4\
   └── maximum: 20\
```\
\
Unlimited worker scaling is dangerous because it can overload:\
\
- database\
- providers\
- payment gateways\
- bank APIs\
- downstream services.\
\
---\
\
# 53.13 — Database Connection Management\
\
This is especially important for Next.js and Kubernetes.\
\
Do not allow every pod to create unlimited PostgreSQL connections.\
\
```text\
100 API pods\
×\
unlimited DB connections\
=\
DATABASE EXHAUSTION\
```\
\
Use:\
\
```text\
Application\
     │\
     ▼\
Connection Pool\
     │\
     ▼\
PostgreSQL\
```\
\
Where supported, use an appropriate pooler.\
\
Critical financial operations should still maintain transaction boundaries at the database level.\
\
---\
\
# 53.14 — Database Architecture\
\
```text\
                 APPLICATION\
                     │\
                     ▼\
              PRIVATE DATABASE\
                     │\
           ┌─────────┴─────────┐\
           ▼                   ▼\
        PRIMARY             REPLICA\
           │                   │\
           │              reporting/\
           │              read workloads\
           ▼\
       WAL / Backup\
           │\
           ▼\
        DR SYSTEM\
```\
\
Important:\
\
\u003e A read replica is not a source of financial truth.\
\
Ledger writes go to the authoritative primary.\
\
---\
\
# 53.15 — Redis / Cache\
\
Redis may be used for:\
\
- short-lived cache\
- rate limiting\
- distributed locks where appropriate\
- session coordination\
- queue metadata\
- ephemeral state\
\
But:\
\
\u003e **Redis must never become the authoritative financial balance store.**\
\
Never do:\
\
```ts\
redis.set(\"customer_balance\", \"500000\");\
```\
\
and treat that as the customer's actual balance.\
\
The authoritative source remains:\
\
```text\
Ledger\
 ↓\
Database\
 ↓\
Balance Projection\
```\
\
Redis is an optimization.\
\
---\
\
# 53.16 — Queue Architecture\
\
```text\
                    OUTBOX\
                      │\
                      ▼\
                EVENT PUBLISHER\
                      │\
          ┌───────────┼────────────┐\
          ▼           ▼            ▼\
       FINANCIAL   COMMUNICATION   ANALYTICS\
        QUEUE         QUEUE          QUEUE\
          │             │              │\
          ▼             ▼              ▼\
      WORKERS        WORKERS        WORKERS\
```\
\
Recommended logical queues:\
\
```text\
financial.events\
financial.reconciliation\
financial.settlement\
\
notifications.email\
notifications.sms\
notifications.push\
\
webhooks.inbound\
webhooks.retry\
\
fraud.evaluation\
aml.monitoring\
\
documents.processing\
statements.generation\
\
analytics.ingestion\
analytics.processing\
\
jobs.scheduled\
jobs.eod\
```\
\
---\
\
# 53.17 — Queue Guarantees\
\
Queues should support:\
\
- durable messages\
- retry\
- exponential backoff\
- dead-letter queues\
- visibility timeout\
- idempotency\
- message identifiers\
- correlation identifiers\
- tracing\
- poison-message isolation.\
\
Example:\
\
```text\
MESSAGE\
   ↓\
PROCESS\
   │\
   ├── SUCCESS → ACK\
   │\
   ├── TRANSIENT FAILURE → RETRY\
   │\
   └── PERMANENT FAILURE → DLQ\
```\
\
---\
\
# 53.18 — Financial Worker Safety\
\
A financial worker must never assume:\
\
```text\
message received = transaction completed\
```\
\
Instead:\
\
```text\
Message\
 ↓\
Idempotency check\
 ↓\
Load authoritative record\
 ↓\
Lock / transactional validation\
 ↓\
Perform operation\
 ↓\
Commit\
 ↓\
Emit result\
 ↓\
ACK\
```\
\
If the worker crashes after the database commit but before acknowledging the queue:\
\
```text\
message delivered again\
       ↓\
idempotency key\
       ↓\
already completed\
       ↓\
do not execute again\
```\
\
This is essential for transfers, payments, settlement and ledger-related jobs.\
\
---\
\
# 53.19 — Ingress Architecture\
\
```text\
Internet\
   │\
   ▼\
DNS\
   │\
   ▼\
CDN\
   │\
   ▼\
WAF\
   │\
   ▼\
Load Balancer\
   │\
   ▼\
Ingress Controller\
   │\
   ├── /\
   │    → web\
   │\
   ├── /api/*\
   │    → api\
   │\
   └── /api/webhooks/*\
        → webhook\
```\
\
Webhook routes should have separate controls.\
\
---\
\
# 53.20 — Webhook Edge\
\
Provider callbacks should not directly touch financial state without validation.\
\
```text\
Provider\
   │\
   ▼\
WAF\
   │\
   ▼\
Webhook Endpoint\
   │\
   ▼\
Signature Verification\
   │\
   ▼\
Timestamp Validation\
   │\
   ▼\
Event ID Deduplication\
   │\
   ▼\
Persist Raw Event\
   │\
   ▼\
Queue\
   │\
   ▼\
Webhook Worker\
   │\
   ▼\
Domain Service\
   │\
   ▼\
Financial Transaction\
```\
\
This protects against:\
\
- replay attacks\
- duplicate callbacks\
- malformed events\
- provider retries\
- forged requests.\
\
---\
\
# 53.21 — DNS\
\
Production DNS:\
\
```text\
wellbank.example\
www.wellbank.example\
api.wellbank.example\
admin.wellbank.example\
status.wellbank.example\
```\
\
Webhook-specific domains can be isolated:\
\
```text\
hooks.wellbank.example\
```\
\
Administrative infrastructure should not unnecessarily share public exposure with customer-facing systems.\
\
---\
\
# 53.22 — TLS\
\
TLS should be mandatory for:\
\
- customer web traffic\
- APIs\
- administrative systems\
- provider communication\
- internal sensitive communication where appropriate.\
\
Certificates should be automatically renewed and monitored.\
\
Expired certificate detection belongs in infrastructure monitoring.\
\
---\
\
# 53.23 — WAF\
\
WAF controls should include:\
\
```text\
IP reputation\
Bot detection\
Rate limits\
Request size limits\
Path protection\
Geo controls where justified\
Known attack signatures\
HTTP anomaly detection\
DDoS controls\
```\
\
But WAF controls must not become the sole authentication or authorization mechanism.\
\
Application authorization remains authoritative.\
\
---\
\
# 53.24 — Network Policies\
\
Kubernetes network policies should explicitly restrict communication.\
\
Conceptually:\
\
```text\
WEB\
 ↓\
API\
\
API\
 ↓\
DATABASE\
 ↓\
REDIS\
 ↓\
QUEUE\
\
WORKER\
 ↓\
DATABASE\
 ↓\
QUEUE\
 ↓\
PROVIDERS\
```\
\
Not:\
\
```text\
EVERY POD\
   ↓\
EVERY SERVICE\
```\
\
Default-deny networking is preferred.\
\
---\
\
# 53.25 — Example Network Policy\
\
```yaml\
apiVersion: networking.k8s.io/v1\
kind: NetworkPolicy\
metadata:\
  name: api-default\
spec:\
  podSelector:\
    matchLabels:\
      app: world-bank-api\
\
  policyTypes:\
    - Ingress\
    - Egress\
\
  ingress:\
    - from:\
        - namespaceSelector:\
            matchLabels:\
              name: world-bank-ingress\
\
  egress:\
    - to:\
        - namespaceSelector:\
            matchLabels:\
              name: world-bank-platform\
```\
\
Actual production policy should be expanded according to the selected service mesh/network architecture.\
\
---\
\
# 53.26 — Secrets Architecture\
\
Secrets must never be stored in:\
\
```text\
Git\
Docker image\
source code\
public environment variables\
client-side JavaScript\
logs\
database records without appropriate encryption\
```\
\
Architecture:\
\
```text\
Secret Manager\
      │\
      ▼\
Workload Identity\
      │\
      ▼\
Kubernetes Workload\
      │\
      ▼\
Runtime Secret\
```\
\
Secrets include:\
\
```text\
SUPABASE_SERVICE_ROLE_KEY\
DATABASE credentials\
provider API keys\
webhook secrets\
encryption keys\
OAuth secrets\
SMTP credentials\
SMS credentials\
card provider credentials\
payment provider credentials\
Open Banking credentials\
```\
\
---\
\
# 53.27 — Public vs Private Environment Variables\
\
Allowed:\
\
```text\
NEXT_PUBLIC_SUPABASE_URL\
NEXT_PUBLIC_SUPABASE_ANON_KEY\
```\
\
Never expose:\
\
```text\
SUPABASE_SERVICE_ROLE_KEY\
DATABASE_PASSWORD\
PROVIDER_SECRET\
WEBHOOK_SECRET\
ENCRYPTION_KEY\
```\
\
The Next.js build must be checked for accidental secret leakage.\
\
---\
\
# 53.28 — Object Storage\
\
Storage architecture:\
\
```text\
Private Object Storage\
│\
├── customer-documents\
├── statements\
├── KYC-documents\
├── KYB-documents\
├── reports\
├── audit-exports\
├── backups\
└── recovery-artifacts\
```\
\
Sensitive buckets:\
\
```text\
PRIVATE\
NO PUBLIC LISTING\
NO PUBLIC OBJECT ACCESS\
```\
\
Downloads use short-lived authorized access.\
\
---\
\
# 53.29 — Infrastructure-as-Code\
\
The `infra/` directory becomes a major production component.\
\
```text\
infra/\
├── terraform/\
│   ├── modules/\
│   │   ├── network/\
│   │   ├── kubernetes/\
│   │   ├── database/\
│   │   ├── cache/\
│   │   ├── queues/\
│   │   ├── storage/\
│   │   ├── observability/\
│   │   ├── security/\
│   │   ├── dns/\
│   │   └── secrets/\
│   │\
│   ├── environments/\
│   │   ├── development/\
│   │   ├── staging/\
│   │   └── production/\
│   │\
│   └── versions/\
│\
├── kubernetes/\
│   ├── base/\
│   ├── overlays/\
│   │   ├── development/\
│   │   ├── staging/\
│   │   └── production/\
│   ├── namespaces/\
│   ├── deployments/\
│   ├── services/\
│   ├── ingress/\
│   ├── config/\
│   ├── secrets/\
│   ├── hpa/\
│   ├── pdb/\
│   ├── network-policies/\
│   ├── service-accounts/\
│   └── jobs/\
│\
├── containers/\
├── helm/\
├── policies/\
├── monitoring/\
├── backup/\
├── disaster-recovery/\
└── scripts/\
```\
\
---\
\
# 53.30 — Terraform State\
\
Terraform state must be:\
\
- remotely stored\
- encrypted\
- access-controlled\
- versioned\
- locked against concurrent modifications\
- backed up.\
\
Never commit:\
\
```text\
terraform.tfstate\
```\
\
to Git.\
\
---\
\
# 53.31 — Kubernetes Service Accounts\
\
Each workload receives only the permissions it needs.\
\
```text\
web-service-account\
api-service-account\
financial-worker-service-account\
notification-worker-service-account\
reconciliation-worker-service-account\
admin-service-account\
```\
\
Do not give every workload cluster-admin privileges.\
\
---\
\
# 53.32 — Deployment Strategy\
\
World Bank should support controlled deployment strategies.\
\
Normal application deployment:\
\
```text\
Build\
 ↓\
Test\
 ↓\
Security scan\
 ↓\
Deploy staging\
 ↓\
Integration tests\
 ↓\
Approval\
 ↓\
Production\
 ↓\
Small traffic exposure\
 ↓\
Health validation\
 ↓\
Expand traffic\
 ↓\
Complete\
```\
\
For suitable stateless services:\
\
```text\
Rolling\
Blue/Green\
Canary\
```\
\
can be used.\
\
---\
\
# 53.33 — Financial Deployment Safeguards\
\
This is different from an ordinary web application.\
\
Before production deployment:\
\
```text\
Application health\
        +\
Database compatibility\
        +\
Migration validation\
        +\
Ledger integrity\
        +\
Queue health\
        +\
Provider health\
        +\
Reconciliation health\
        +\
Security health\
        +\
Rollback readiness\
```\
\
must be checked.\
\
A deployment should not proceed automatically when critical financial controls are already degraded.\
\
---\
\
# 53.34 — Expand / Contract Database Migration\
\
For schema changes:\
\
### Step 1 — Expand\
\
Add new structures without breaking old code.\
\
```text\
old column\
new column\
```\
\
### Step 2 — Deploy compatible application\
\
Application can understand both.\
\
### Step 3 — Backfill\
\
Process historical records safely.\
\
### Step 4 — Validate\
\
Compare:\
\
```text\
old value\
vs\
new value\
```\
\
### Step 5 — Switch reads/writes\
\
### Step 6 — Contract\
\
Remove obsolete structures only after validation.\
\
Never combine a destructive database migration with an application release that still requires the old schema.\
\
---\
\
# 53.35 — Migration Numbering\
\

