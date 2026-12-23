# Phase 7 — Technical Supabase administration

Phase 7 — Technical Supabase administration\
\
```text\
Database\
Auth\
Storage\
Edge Functions\
Realtime\
Logs\
Configuration\
Migration management\
```\
\
And the **next concrete piece** should be the `016_seed_permissions.sql` plus the complete **admin action engine**: the actual permission seed, role assignments, approval rules, and the server-side `POST /api/admin/actions` implementation that connects buttons in the admin portal to controlled Supabase operations. That is the layer that turns this schema into a functioning admin banking system rather than just a database.",{},{"_428":21830,"_435":22148,"_54":22149,"_56":22149,"_439":22150,"_441":442,"_444":445,"_446":22151,"_448":449},"4ad6f2e8-6deb-4c7b-8244-3da804467500",[21820],{"_923":937,"_446":22154},1789995771.380636,{"_918":919,"_920":22153},{"_933":34,"_477":22152,"_461":109,"_467":21843,"_469":470,"_471":21844,"_473":21844,"_474":109,"_66":67,"_476":22146,"_479":10,"_475":14},"be762ec2-22e0-49cc-a61c-8e417a46d8b3",[936],{},{"_428":22146,"_435":22158,"_54":22159,"_56":22160,"_439":22161,"_441":442,"_444":445,"_446":22162,"_448":449},"27797c8a-6ccc-491c-bc99-7026d483ddd7",[21830],{"_923":952,"_446":22165},1789999397.4158,1789995948.711234,{"_918":919,"_920":22163},{"_948":14,"_947":14,"_467":21843,"_949":-5,"_471":21844,"_473":21844,"_477":22152,"_479":10,"_475":14},[22164],"Good . Just go on , fully and stop giving short short narration. ",{},{"_428":22156,"_435":22169,"_54":22170,"_56":22171,"_439":22172,"_441":442,"_443":34,"_444":445,"_446":22173,"_448":449,"_450":451},"1ffa5392-e449-404c-a12e-38a521ad8a8b",[22146],{"_923":924,"_446":22262},1789995129.05565,1789995278.480141,{"_918":919,"_920":22260},{"_452":22174,"_454":34,"_455":22175,"_457":22176,"_459":22177,"_461":109,"_462":22178,"_464":22179,"_466":34,"_467":22180,"_469":470,"_471":22181,"_473":22181,"_474":109,"_66":67,"_475":34,"_476":22167,"_477":22182,"_479":10},{"_50":914,"_915":22259},[],[22253],[],{"_480":22183,"_482":22184,"_484":22185,"_486":22186,"_488":22187,"_490":22188,"_492":22189,"_494":22190,"_496":22191,"_498":22192,"_500":22193,"_502":22194,"_504":22195,"_506":22196,"_508":22197,"_510":22198,"_512":22199,"_514":22200,"_516":22201,"_518":22202,"_520":22203,"_522":22204,"_524":22205,"_526":22206,"_528":22207,"_530":22208,"_532":22209,"_534":22210,"_536":22211,"_538":22212,"_540":22213,"_542":22214,"_544":22215,"_546":22216,"_548":22217},[],"0c6dd428-fdb5-4886-8ab0-d3b5369f12a1","ffaeafca-6f7c-47e2-a316-980420d80106","c654a61a-6839-4fd8-b81b-b346293239f9",{"_428":22252,"_745":14,"_746":14,"_747":-5},{"_428":22251,"_745":14,"_746":14,"_747":-5},{"_428":22250,"_745":14,"_746":14,"_747":-5},{"_428":22249,"_745":14,"_746":14,"_747":-5},{"_428":22248,"_745":14,"_746":14,"_747":-5},{"_428":22247,"_745":14,"_746":14,"_747":-5},{"_428":22246,"_745":14,"_746":14,"_747":-5},{"_428":22245,"_745":14,"_746":14,"_747":-5},{"_428":22244,"_745":14,"_746":14,"_747":-5},{"_428":22243,"_745":14,"_746":14,"_747":-5},{"_428":22242,"_745":14,"_746":14,"_747":-5},{"_428":22241,"_745":14,"_746":14,"_747":-5},{"_428":22240,"_745":14,"_746":14,"_747":-5},{"_428":22239,"_745":14,"_746":14,"_747":-5},{"_428":22238,"_745":14,"_746":14,"_747":-5},{"_428":22237,"_745":14,"_746":14,"_747":-5},{"_428":22236,"_745":14,"_746":14,"_747":-5},{"_428":22235,"_745":14,"_746":14,"_747":-5},{"_428":22234,"_745":14,"_746":14,"_747":-5},{"_428":22233,"_745":14,"_746":14,"_747":-5},{"_428":22232,"_745":14,"_746":14,"_747":-5},{"_428":22231,"_745":14,"_746":14,"_747":-5},{"_428":22230,"_745":14,"_746":14,"_747":-5},{"_428":22229,"_745":14,"_746":14,"_747":-5},{"_428":22228,"_745":14,"_746":14,"_747":-5},{"_428":22227,"_745":14,"_746":14,"_747":-5},{"_428":22226,"_745":14,"_746":14,"_747":-5},{"_428":22225,"_745":14,"_746":14,"_747":-5},{"_428":22224,"_745":14,"_746":14,"_747":-5},{"_428":22223,"_745":14,"_746":14,"_747":-5},{"_428":22222,"_745":14,"_746":14,"_747":-5},{"_428":22221,"_745":14,"_746":14,"_747":-5},{"_428":22220,"_745":14,"_746":14,"_747":-5},{"_428":22219,"_745":14,"_746":14,"_747":-5},{"_428":22218,"_745":14,"_746":14,"_747":-5},"8huw0o","kgbd9t","gfp9uf","nt13am","uv6q7s","b9uwk8","on16lz","5gs69w","lqzt1f","4yzqr2","k9b079","x4ni83","8h964t","xsj5d9","0n1kan","v0fg45","y584u2","z0kd7l","fud7at","l8xtmn","ihuhzg","dfkfhz","xisfby","38kbqh","7bbrgp","rsrz0g","xf5ztj","7ahxu9","551lr6","keoaun","b5n2tl","qh22l1","o2go2a","9uaeyr","c68d35",{"_883":18188,"_16207":-5,"_885":22254,"_887":22255,"_62":22256,"_16211":22257,"_47":-5,"_889":-5,"_50":16213,"_16214":14},1554,1573,[],[16213,22258],"malformed",[917],[22261],"Let's move into the **developer-ready package**. I'll keep the financial operations deliberately controlled: the examples establish the architecture and authorization model, while actual production money movement should be implemented and reviewed against the bank's ledger, compliance, and operational requirements.\
\
## 81. Supabase project structure\
\
A clean repository could be:\
\
```text\
bank-app/\
├── app/\
│   ├── (customer)/\
│   │   ├── dashboard/\
│   │   ├── accounts/\
│   │   ├── transfers/\
│   │   └── profile/\
│   │\
│   ├── admin/\
│   │   ├── login/\
│   │   ├── dashboard/\
│   │   ├── customers/\
│   │   ├── accounts/\
│   │   ├── transactions/\
│   │   ├── transfers/\
│   │   ├── kyc/\
│   │   ├── fraud/\
│   │   ├── approvals/\
│   │   ├── staff/\
│   │   ├── roles/\
│   │   ├── audit/\
│   │   └── supabase/\
│   │\
│   └── api/\
│       └── admin/\
│\
├── components/\
│   ├── admin/\
│   ├── banking/\
│   └── security/\
│\
├── lib/\
│   ├── supabase/\
│   ├── authorization/\
│   ├── audit/\
│   └── validation/\
│\
└── supabase/\
    ├── migrations/\
    ├── functions/\
    └── seed/\
```\
\
---\
\
# 82. Environment separation\
\
Use separate credentials for:\
\
```text\
DEVELOPMENT\
STAGING\
PRODUCTION\
```\
\
For example:\
\
```text\
NEXT_PUBLIC_SUPABASE_URL\
NEXT_PUBLIC_SUPABASE_ANON_KEY\
\
SUPABASE_SERVICE_ROLE_KEY\
SUPABASE_ACCESS_TOKEN\
```\
\
The critical rule is:\
\
```text\
PUBLIC KEY\
    ↓\
Browser\
\
SECRET/SERVICE KEY\
    ↓\
Server only\
```\
\
Supabase explicitly warns that secret/service-role credentials have elevated privileges and must not be exposed in client-side code. citeturn0search0\
\
---\
\
# 83. Admin middleware\
\
Every `/admin/*` request should pass through an authorization layer.\
\
Conceptually:\
\
```text id=\"h30qzt\"\
Request\
  ↓\
Is authenticated?\
  │\
  ├── NO → /admin/login\
  │\
  └── YES\
       ↓\
Is staff account active?\
       │\
       ├── NO → Access denied\
       │\
       └── YES\
            ↓\
         Load roles\
            ↓\
       Load permissions\
            ↓\
         Continue\
```\
\
Don't rely solely on hiding the `/admin` menu from customers.\
\
---\
\
# 84. Permission helper\
\
Application code should have one consistent interface:\
\
```text id=\"gr2m4r\"\
requirePermission(\
    session,\
    \"accounts.freeze\"\
)\
```\
\
The helper should either:\
\
```text id=\"0m1x5d\"\
ALLOW\
```\
\
or:\
\
```text id=\"h0h6hs\"\
DENY\
```\
\
and the server should perform the check again even if the frontend already checked it.\
\
---\
\
# 85. Admin API response format\
\
Use a predictable structure.\
\
Successful operation:\
\
```text id=\"m0b3s6\"\
{\
  \"success\": true,\
  \"action_id\": \"...\",\
  \"status\": \"completed\"\
}\
```\
\
Approval-required operation:\
\
```text id=\"6ivjyn\"\
{\
  \"success\": true,\
  \"action_id\": \"...\",\
  \"status\": \"pending_approval\"\
}\
```\
\
Failure:\
\
```text id=\"7f6s9d\"\
{\
  \"success\": false,\
  \"error_code\": \"...\",\
  \"message\": \"Operation could not be completed.\"\
}\
```\
\
Don't return internal database errors, secret information, or stack traces to the browser.\
\
---\
\
# 86. Validation layer\
\
Every request should be validated before reaching the database.\
\
For example:\
\
```text id=\"k8n0m3\"\
Account ID\
✓ Valid UUID\
\
Amount\
✓ Positive\
✓ Valid currency precision\
\
Reason\
✓ Required for sensitive actions\
\
Permission\
✓ Present\
\
Account\
✓ Exists\
✓ Active\
```\
\
Use server-side schemas rather than trusting browser validation.\
\
---\
\
# 87. Database transaction boundary\
\
For financial operations:\
\
```text id=\"d2v1l7\"\
BEGIN\
  │\
  ├── Validate\
  ├── Lock/recheck relevant records\
  ├── Create transaction\
  ├── Create ledger entries\
  ├── Update state\
  └── Create audit event\
  │\
COMMIT\
```\
\
If any critical operation fails:\
\
```text id=\"5h6v1d\"\
ROLLBACK\
```\
\
This prevents partially completed operations.\
\
---\
\
# 88. Don't expose raw database mutation\
\
Avoid an admin frontend that effectively does:\
\
```text id=\"qj8tne\"\
UPDATE bank_accounts\
SET balance = ...\
```\
\
Instead:\
\
```text id=\"5h6gsc\"\
Admin request\
      ↓\
Business operation\
      ↓\
Validated server function\
      ↓\
Ledger/accounting operation\
      ↓\
Audit\
```\
\
This is one of the most important architectural decisions in the whole system.\
\
---\
\
# 89. Controlled database tools\
\
For the technical admin panel, provide safe database inspection:\
\
```text id=\"v9ec7m\"\
Database\
├── Tables\
├── Columns\
├── Relationships\
├── Indexes\
├── RLS policies\
├── Functions\
├── Triggers\
└── Activity\
```\
\
For modifications, use:\
\
```text id=\"6k4f8a\"\
Migration workflow\
```\
\
rather than unrestricted production SQL.\
\
---\
\
# 90. Edge Function organization\
\
For example:\
\
```text id=\"3z0z2e\"\
supabase/functions/\
\
├── admin-authorize/\
├── admin-action/\
├── account-freeze/\
├── account-unfreeze/\
├── transfer-review/\
├── transfer-approve/\
├── transaction-reversal/\
├── kyc-review/\
├── admin-session-revoke/\
├── audit-query/\
└── notifications/\
```\
\
Each function should have a narrowly defined responsibility.\
\
---\
\
# 91. Admin action dispatcher\
\
For larger systems, you can have one controlled dispatcher:\
\
```text id=\"2z3d3u\"\
POST /api/admin/actions\
```\
\
Request:\
\
```text id=\"x7jz8s\"\
{\
  \"action\": \"account.freeze\",\
  \"resource_id\": \"...\",\
  \"reason\": \"...\"\
}\
```\
\
The server maps that action to an approved operation.\
\
It should **not** accept arbitrary SQL or arbitrary database operations from the client.\
\
---\
\
# 92. Action registry\
\
Keep a registry defining what each action requires:\
\
```text id=\"q5qj3n\"\
account.freeze\
  permission: accounts.freeze\
  approval: configurable\
  audit: required\
\
transfer.approve\
  permission: transfers.approve\
  approval: yes\
  audit: required\
\
kyc.approve\
  permission: kyc.approve\
  approval: configurable\
  audit: required\
```\
\
This makes the system much easier to maintain.\
\
---\
\
# 93. Admin action history\
\
On every resource page, show:\
\
```text id=\"g9e2jj\"\
ACCOUNT HISTORY\
\
09:41 — Account opened\
10:15 — Limit changed\
11:02 — Beneficiary added\
11:17 — Transfer submitted\
11:22 — Transfer reviewed\
11:25 — Transfer approved\
```\
\
Each event can open the detailed audit record.\
\
---\
\
# 94. Customer account page\
\
The admin view can be:\
\
```text id=\"l4z0n4\"\
CUSTOMER\
John Smith\
Customer ID: CUS-10291\
Status: Active\
KYC: Verified\
Risk: Normal\
\
────────────────────────\
\
ACCOUNTS\
• ****4821 — Current\
• ****7192 — Savings\
\
TRANSACTIONS\
Transfers\
Cards\
Beneficiaries\
KYC\
Documents\
Security\
Cases\
Audit History\
```\
\
---\
\
# 95. Transaction page\
\
```text id=\"8g5kzj\"\
TRANSACTION\
\
Reference: TXN-829102\
Type: Transfer\
Amount: $25,000\
Status: Completed\
\
FROM\
****1048\
\
TO\
****9211\
\
Created:\
2026-09-21 12:14 UTC\
\
Timeline\
────────────\
Created\
Risk checked\
Reviewed\
Approved\
Executed\
Ledger posted\
Notification sent\
\
Audit\
────────────\
View complete history\
```\
\
---\
\
# 96. Transfer review page\
\
```text id=\"c0q1g6\"\
TRANSFER REVIEW\
\
Amount\
Currency\
Source\
Destination\
Beneficiary\
Customer\
Risk checks\
Previous activity\
\
────────────────────────\
\
Required approval: 2\
\
Approval 1: ✓\
Approval 2: Pending\
\
[Reject]\
[Approve]\
```\
\
---\
\
# 97. KYC review\
\
```text id=\"5v6d2x\"\
KYC REVIEW\
\
Customer\
Document type\
Document status\
\
DOCUMENT\
[Secure document viewer]\
\
Verification checks\
☐ Identity information matches\
☐ Document valid\
☐ Required information present\
\
Decision\
\
[Request replacement]\
[Reject]\
[Approve]\
```\
\
Every decision gets an audit entry.\
\
---\
\
# 98. Fraud case\
\
```text id=\"c7eqj5\"\
FRAUD CASE\
\
Case: FRD-10291\
Priority: High\
Status: Investigating\
\
Customer\
Related accounts\
Related transactions\
Alerts\
Timeline\
Investigator notes\
Evidence\
\
Actions\
[Assign]\
[Escalate]\
[Place account restriction]\
[Resolve]\
```\
\
Access should be restricted to authorized staff.\
\
---\
\
# 99. Staff management\
\
### `/admin/staff/:id`\
\
```text id=\"e4x0vq\"\
STAFF MEMBER\
\
Name\
Employee ID\
Department\
Branch\
Status\
MFA\
Last login\
\
ROLES\
Operations Admin\
KYC Reviewer\
\
PERMISSIONS\
Inherited from roles\
\
SECURITY\
Active sessions\
Login history\
Recent administrative actions\
```\
\
A role change should itself require appropriate authorization and produce an audit record.\
\
---\
\
# 100. Role editor\
\
```text id=\"6wqkqs\"\
ROLE: OPERATIONS ADMIN\
\
CUSTOMERS\
☑ Read\
☑ Create\
☑ Update\
☐ Suspend\
\
ACCOUNTS\
☑ Read\
☐ Freeze\
☐ Close\
\
TRANSACTIONS\
☑ Read\
☑ Review\
☐ Reverse\
\
TRANSFERS\
☑ Read\
☑ Review\
☑ Approve\
\
SUPABASE\
☐ Database\
☐ Configuration\
☐ Storage administration\
```\
\
Don't let administrators grant themselves permissions unless they're specifically authorized to manage roles.\
\
---\
\
# 101. Audit protection\
\
For particularly sensitive audit records, consider storing additional integrity information, such as an event hash or chained event structure.\
\
Conceptually:\
\
```text id=\"09v0ec\"\
Event 1\
  ↓ hash\
Event 2\
  ↓ hash\
Event 3\
  ↓ hash\
Event 4\
```\
\
This can make unauthorized alteration easier to detect.\
\
It doesn't replace proper database access controls and backups.\
\
---\
\
# 102. Monitoring\
\
Create alerts for unusual administrative behavior:\
\
```text id=\"0s4tqy\"\
Many accounts frozen\
Many transactions reversed\
Large number of exports\
Permission escalation\
Repeated failed admin logins\
Unexpected configuration change\
Large-volume document access\
```\
\
These are monitoring signals, not automatic accusations.\
\
---\
\
# 103. Export controls\
\
When an administrator exports data:\
\
```text id=\"1b2w5j\"\
EXPORT REQUEST\
    ↓\
Permission check\
    ↓\
Scope validation\
    ↓\
Generate export\
    ↓\
Record audit event\
```\
\
Audit:\
\
```text id=\"4o1jcb\"\
Who exported\
What dataset\
Date/time\
Filters\
Number of records\
Reason\
```\
\
This is particularly important for customer data.\
\
---\
\
# 104. Admin portal security boundary\
\
The final architecture is:\
\
```text id=\"j6v6m4\"\
                     INTERNET\
                         │\
                         ▼\
                 ┌──────────────┐\
                 │ LIVE BANK APP│\
                 └──────┬───────┘\
                        │\
               ┌────────┴────────┐\
               │                 │\
          CUSTOMER            ADMIN\
           SESSION            SESSION\
               │                 │\
               │           MFA + RBAC\
               │                 │\
               └────────┬────────┘\
                        ▼\
                  SERVER/API\
                        │\
             ┌──────────┼──────────┐\
             │          │          │\
           RLS       Functions   Audit\
             │          │          │\
             └──────────┼──────────┘\
                        ▼\
                    POSTGRES\
                        │\
              ┌─────────┼─────────┐\
              ▼         ▼         ▼\
            Ledger    Storage    Logs\
```\
\
That is the architecture I'd use as the foundation for implementation.\
\
## 105. The next concrete deliverable\
\
From here, the build can be broken into these implementation packages:\
\
1. **SQL migrations** — all tables, constraints and indexes.\
2. **RBAC** — roles, permissions and authorization functions.\
3. **RLS** — customer, staff, audit and financial-data policies.\
4. **Admin Edge Functions/API** — controlled administrative operations.\
5. **Admin frontend** — `/admin` pages and components.\
6. **Supabase control center** — technical-admin interface.\
7. **Audit/security system** — immutable-style audit trail and security monitoring.\
8. **Testing** — authorization tests, RLS tests, transaction/idempotency tests and failure recovery.\
9. **Staging → production deployment** — migrations and environment separation.\
\
The next step is to turn **1–3 into actual Supabase SQL migrations**, with the schema and RLS policies arranged so a developer can apply them to a fresh project and then build the portal on top.",{},{"_428":22167,"_435":22266,"_54":22267,"_56":22267,"_439":22268,"_441":442,"_444":445,"_446":22269,"_448":449},"90cb39da-4152-4fd4-8350-1411bbba2906",[22156],{"_923":937,"_446":22272},1789995129.05079,{"_918":919,"_920":22271},{"_933":34,"_477":22270,"_461":109,"_467":22180,"_469":470,"_471":22181,"_473":22181,"_474":109,"_66":67,"_476":22264,"_479":10,"_475":14},"74938071-ae50-4107-9089-9839d50965ec",[936],{},{"_428":22264,"_435":22276,"_54":22277,"_56":22278,"_439":22279,"_441":442,"_444":445,"_446":22280,"_448":449},"9fb3a443-14fe-48b2-8bdf-f4c0fc49a3bf",[22167],{"_923":952,"_446":22282},1789998753.806847,1789995198.038251,{"_918":919,"_920":22281},{"_947":14,"_948":14,"_467":22180,"_949":-5,"_471":22181,"_473":22181,"_477":22270,"_479":10,"_475":14},[13496],{},{"_428":22274,"_435":22286,"_54":22287,"_56":22288,"_439":22289,"_441":442,"_443":34,"_444":445,"_446":22290,"_448":449,"_450":451},"0f0a3b80-a5de-4c85-9585-6ebf9c4a7d06",[22264],{"_923":924,"_446":22406},1789994572.887335,1789994633.565666,{"_918":919,"_920":22404},{"_452":22291,"_454":34,"_455":22292,"_457":22293,"_459":22294,"_461":109,"_462":22295,"_464":22296,"_466":34,"_467":22297,"_469":470,"_471":22298,"_473":22298,"_474":109,"_66":67,"_475":34,"_476":22284,"_477":22299,"_479":10},{"_50":914,"_915":22403},[],[22398],[],{"_480":22300,"_482":22301,"_484":22302,"_486":22303,"_488":22304,"_490":22305,"_492":22306,"_494":22307,"_496":22308,"_498":22309,"_500":22310,"_502":22311,"_504":22312,"_506":22313,"_508":22314,"_510":22315,"_512":22316,"_514":22317,"_516":22318,"_518":22319,"_520":22320,"_522":22321,"_524":22322,"_526":22323,"_528":22324,"_530":22325,"_532":22326,"_534":22327,"_536":22328,"_538":22329,"_540":22330,"_542":22331,"_544":22332,"_546":22333,"_548":22334,"_550":22335,"_552":22336,"_554":22337,"_556":22338,"_558":22339,"_560":22340,"_562":22341,"_564":22342,"_566":22343,"_568":22344,"_570":22345,"_572":22346,"_574":22347,"_576":22348},[],"26389e98-ae2a-4d28-ac98-a82ccc0e43fe","918d3679-460a-46cb-a0bd-1c8760a442f2","ada0ab8b-3bfe-4a20-8195-dcfa37bef0c4",{"_428":22397,"_745":14,"_746":14,"_747":-5},{"_428":22396,"_745":14,"_746":14,"_747":-5},{"_428":22395,"_745":14,"_746":14,"_747":-5},{"_428":22394,"_745":14,"_746":14,"_747":-5},{"_428":22393,"_745":14,"_746":14,"_747":-5},{"_428":22392,"_745":14,"_746":14,"_747":-5},{"_428":22391,"_745":14,"_746":14,"_747":-5},{"_428":22390,"_745":14,"_746":14,"_747":-5},{"_428":22389,"_745":14,"_746":14,"_747":-5},{"_428":22388,"_745":14,"_746":14,"_747":-5},{"_428":22387,"_745":14,"_746":14,"_747":-5},{"_428":22386,"_745":14,"_746":14,"_747":-5},{"_428":22385,"_745":14,"_746":14,"_747":-5},{"_428":22384,"_745":14,"_746":14,"_747":-5},{"_428":22383,"_745":14,"_746":14,"_747":-5},{"_428":22382,"_745":14,"_746":14,"_747":-5},{"_428":22381,"_745":14,"_746":14,"_747":-5},{"_428":22380,"_745":14,"_746":14,"_747":-5},{"_428":22379,"_745":14,"_746":14,"_747":-5},{"_428":22378,"_745":14,"_746":14,"_747":-5},{"_428":22377,"_745":14,"_746":14,"_747":-5},{"_428":22376,"_745":14,"_746":14,"_747":-5},{"_428":22375,"_745":14,"_746":14,"_747":-5},{"_428":22374,"_745":14,"_746":14,"_747":-5},{"_428":22373,"_745":14,"_746":14,"_747":-5},{"_428":22372,"_745":14,"_746":14,"_747":-5},{"_428":22371,"_745":14,"_746":14,"_747":-5},{"_428":22370,"_745":14,"_746":14,"_747":-5},{"_428":22369,"_745":14,"_746":14,"_747":-5},{"_428":22368,"_745":14,"_746":14,"_747":-5},{"_428":22367,"_745":14,"_746":14,"_747":-5},{"_428":22366,"_745":14,"_746":14,"_747":-5},{"_428":22365,"_745":14,"_746":14,"_747":-5},{"_428":22364,"_745":14,"_746":14,"_747":-5},{"_428":22363,"_745":14,"_746":14,"_747":-5},{"_428":22362,"_745":14,"_746":14,"_747":-5},{"_428":22361,"_745":14,"_746":14,"_747":-5},{"_428":22360,"_745":14,"_746":14,"_747":-5},{"_428":22359,"_745":14,"_746":14,"_747":-5},{"_428":22358,"_745":14,"_746":14,"_747":-5},{"_428":22357,"_745":14,"_746":14,"_747":-5},{"_428":22356,"_745":14,"_746":14,"_747":-5},{"_428":22355,"_745":14,"_746":14,"_747":-5},{"_428":22354,"_745":14,"_746":14,"_747":-5},{"_428":22353,"_745":14,"_746":14,"_747":-5},{"_428":22352,"_745":14,"_746":14,"_747":-5},{"_428":22351,"_745":14,"_746":14,"_747":-5},{"_428":22350,"_745":14,"_746":14,"_747":-5},{"_428":22349,"_745":14,"_746":14,"_747":-5},"hkzhgg","7i0icb","9u94cx","e65or9","ds53sy","1gzpvx","0sdaen","xe1qd6","b0kp8l","4cdu5a","tahy8b","yebi2y","j63uly","9rlobo","vdhsdx","gyme63","kfy3lk","63dk0x","fhaojy","rcempk","7y48bp","wlog22","0l00ox","cgeivc","9sk5vj","kxba1m","clvvsi","hkhczy","xkk9iu","ubiwa0","c9jqbc","88gcqo","xo321t","h5aejy","k16k52","mxq2wb","3vyppl","3l4xso","kbogms","45h2km","tfanmv","af9r19","42ez9n","v1e94y","gl4qa4","yqk6v0","e0gkts","w741k1","r3bp7k",{"_883":18188,"_16207":-5,"_885":22399,"_887":22400,"_62":22401,"_16211":22402,"_47":-5,"_889":-5,"_50":16213,"_16214":14},7061,7080,[],[16213,22258],[917],[22405],"Let's continue into the **concrete implementation layer**. The safest approach is to build the schema in migrations, then put privileged banking actions behind server-side functions and enforce RLS independently.\
\
## 56. Migration structure\
\
Organize your Supabase migrations like:\
\
```text\
supabase/\
└── migrations/\
    ├── 001_extensions.sql\
    ├── 002_profiles.sql\
    ├── 003_staff_rbac.sql\
    ├── 004_customers.sql\
    ├── 005_accounts.sql\
    ├── 006_ledger.sql\
    ├── 007_transactions.sql\
    ├── 008_transfers.sql\
    ├── 009_kyc.sql\
    ├── 010_cards.sql\
    ├── 011_fraud.sql\
    ├── 012_admin_actions.sql\
    ├── 013_audit_logs.sql\
    ├── 014_rls.sql\
    └── 015_indexes.sql\
```\
\
This keeps production changes traceable instead of manually changing tables through the dashboard.\
\
---\
\
# 57. RBAC database design\
\
The authorization tables should be independent of the UI:\
\
```text\
roles\
permissions\
role_permissions\
staff_roles\
```\
\
Conceptually:\
\
```text\
Staff\
  ↓\
Role\
  ↓\
Permission\
```\
\
For example:\
\
```text\
John\
 ↓\
Operations Admin\
 ↓\
accounts.read\
accounts.freeze\
transactions.read\
transfers.review\
```\
\
while:\
\
```text\
Mary\
 ↓\
KYC Officer\
 ↓\
customers.read\
kyc.read\
kyc.review\
kyc.approve\
kyc.reject\
```\
\
---\
\
# 58. Permission-checking function\
\
Create one centralized database/server-side authorization function.\
\
Conceptually:\
\
```text\
has_permission(user_id, permission_key)\
```\
\
It should:\
\
1. Identify the authenticated user.\
2. Find the associated staff record.\
3. Find assigned roles.\
4. Find permissions belonging to those roles.\
5. Return whether the requested permission exists.\
\
Then application code can consistently enforce:\
\
```text\
if (!has_permission(\"accounts.freeze\")) {\
    deny();\
}\
```\
\
Do not duplicate dozens of slightly different permission checks throughout the frontend.\
\
---\
\
# 59. Customer RLS\
\
The customer application should have policies equivalent to:\
\
```text\
Customer → SELECT own profile\
Customer → SELECT own accounts\
Customer → SELECT own transactions\
Customer → SELECT own transfers\
Customer → SELECT own beneficiaries\
Customer → SELECT own KYC status\
```\
\
But:\
\
```text\
Customer → UPDATE ledger\
Customer → DELETE transaction\
Customer → CHANGE account status\
```\
\
should never be allowed.\
\
Those operations go through controlled server-side workflows.\
\
---\
\
# 60. Admin RLS\
\
For staff, authorization should depend on their role/permissions.\
\
For example:\
\
```text\
customers.read\
```\
\
allows viewing customers.\
\
But:\
\
```text\
customers.update\
```\
\
is separate.\
\
And:\
\
```text\
customers.suspend\
```\
\
is separate again.\
\
That means someone can be allowed to investigate a customer without being allowed to suspend them.\
\
---\
\
# 61. Ledger protection\
\
I'd make the ledger especially restrictive.\
\
```text\
ledger_accounts\
ledger_entries\
```\
\
should not be directly writable from the normal client.\
\
Instead:\
\
```text\
Admin\
  ↓\
Approved operation\
  ↓\
Server-side function\
  ↓\
Database transaction\
  ↓\
Ledger entries\
```\
\
This prevents a compromised browser from simply submitting:\
\
```text\
amount = 1000000\
```\
\
to modify an account.\
\
---\
\
# 62. Transfer function\
\
A transfer operation should conceptually do:\
\
```text\
BEGIN\
\
Validate source account\
Validate destination\
Validate amount\
Validate currency\
Validate account status\
Validate limits\
Validate available funds\
Validate beneficiary\
Validate risk rules\
Check idempotency key\
\
Create transaction\
Create debit ledger entry\
Create credit ledger entry\
Update transaction state\
Create audit event\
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
The entire financial operation should succeed or fail atomically.\
\
---\
\
# 63. Idempotency table\
\
Add something like:\
\
```text\
idempotency_keys\
────────────────────\
key\
operation\
request_hash\
response\
status\
created_at\
expires_at\
```\
\
Then if a network retry sends the same transfer twice:\
\
```text\
Request A → executes\
\
Request A retry\
     ↓\
same idempotency key\
     ↓\
return previous result\
```\
\
rather than creating a second transaction.\
\
---\
\
# 64. Admin action table\
\
Every sensitive administrative operation starts as an action:\
\
```text\
admin_actions\
────────────────────\
id\
actor_id\
action_type\
resource_type\
resource_id\
reason\
status\
requires_approval\
created_at\
completed_at\
```\
\
Example:\
\
```text\
action_type = account.freeze\
resource_type = bank_account\
resource_id = UUID\
status = pending_approval\
```\
\
---\
\
# 65. Approval engine\
\
Instead of hard-coding approval rules into every screen, create configurable policies.\
\
For example:\
\
```text\
approval_rules\
────────────────────\
action_type\
minimum_amount\
required_approvers\
different_approver_required\
enabled\
```\
\
Then:\
\
```text\
Transfer \u003c threshold\
        ↓\
1 approval\
\
Transfer ≥ threshold\
        ↓\
2 approvals\
```\
\
The exact thresholds should be configured according to the bank's actual policies and regulatory requirements rather than embedded in application code.\
\
---\
\
# 66. Admin action UI\
\
Every sensitive action should have the same interface.\
\
```text\
ACTION\
─────────────────────────\
Account: ****4821\
\
Operation:\
Freeze account\
\
Reason:\
[______________________]\
\
Duration:\
[______________________]\
\
Approval:\
Required\
\
[Cancel]\
[Submit]\
```\
\
Then the admin gets:\
\
```text\
Action submitted\
\
Action ID:\
ACT-20260921-83920\
\
Status:\
PENDING APPROVAL\
```\
\
---\
\
# 67. Approval center\
\
### `/admin/approvals`\
\
```text\
PENDING APPROVALS\
────────────────────────────────────\
\
ACT-83920\
Freeze account\
Requested by: Operations Admin\
Reason: Customer request\
\
[Review]\
\
ACT-83921\
Transfer approval\
Amount: $25,000\
Requested by: Finance Admin\
\
[Review]\
```\
\
Review page:\
\
```text\
REQUEST DETAILS\
────────────────────\
Who requested it\
What is changing\
Why\
Affected resource\
Previous state\
Proposed state\
Risk checks\
Supporting documents\
Audit history\
\
[Reject] [Approve]\
```\
\
---\
\
# 68. Audit viewer\
\
### `/admin/audit`\
\
Filters:\
\
```text\
Actor\
Action\
Resource\
Customer\
Date\
Status\
IP/session\
Approval\
```\
\
Example:\
\
```text\
2026-09-21 12:14\
admin@example.com\
account.freeze\
ACC-4821\
SUCCESS\
\
2026-09-21 12:11\
finance@example.com\
transfer.approve\
TRX-8391\
SUCCESS\
```\
\
Auditors should be able to reconstruct the complete history without being able to modify it.\
\
---\
\
# 69. Supabase administrative layer\
\
Now separate **bank administration** from **Supabase infrastructure administration**.\
\
```text\
BANK ADMIN\
│\
├── Customers\
├── Accounts\
├── Transactions\
├── Transfers\
├── KYC\
├── Fraud\
└── Reports\
\
TECHNICAL ADMIN\
│\
├── Database\
├── Auth\
├── Storage\
├── Functions\
├── Realtime\
├── Logs\
└── Configuration\
```\
\
A bank operations administrator shouldn't automatically inherit the technical administrator's permissions.\
\
---\
\
# 70. Supabase Auth panel\
\
### `/admin/supabase/auth`\
\
Useful views:\
\
```text\
Users\
Sessions\
Authentication events\
MFA status\
Provider/login information\
```\
\
Actions should be individually permissioned:\
\
```text\
auth.users.read\
auth.sessions.revoke\
auth.user.disable\
auth.password.reset\
auth.mfa.manage\
```\
\
Supabase provides administrative Auth APIs, but privileged Auth operations should remain server-side. citeturn0search0\
\
---\
\
# 71. Storage panel\
\
### `/admin/supabase/storage`\
\
```text\
Buckets\
│\
├── customer-documents\
├── statements\
├── profile-assets\
└── internal-documents\
```\
\
Each bucket should have an explicit access policy.\
\
The admin UI can provide:\
\
```text\
List\
Search\
View metadata\
Download when authorized\
Upload\
Archive\
Delete when explicitly permitted\
```\
\
Deletion of regulatory/customer documents should generally be subject to retention rules rather than a casual delete button.\
\
---\
\
# 72. Database panel\
\
### `/admin/supabase/database`\
\
```text\
TABLES\
VIEWS\
FUNCTIONS\
TRIGGERS\
INDEXES\
RLS POLICIES\
DATABASE ACTIVITY\
MIGRATIONS\
```\
\
For production, I'd make schema modification deployment-based:\
\
```text\
Migration\
   ↓\
Review\
   ↓\
Staging\
   ↓\
Test\
   ↓\
Production deployment\
   ↓\
Audit\
```\
\
rather than letting an administrator arbitrarily alter production tables from the browser.\
\
---\
\
# 73. Logs\
\
### `/admin/supabase/logs`\
\
Tabs:\
\
```text\
All\
Auth\
Database\
API\
Storage\
Functions\
Realtime\
```\
\
Filters:\
\
```text\
Time\
Severity\
Request ID\
User\
Function\
Status\
Error\
```\
\
This is extremely useful when an admin sees:\
\
\u003e \"Transfer failed.\"\
\
They can trace:\
\
```text\
Transfer\
 ↓\
API request\
 ↓\
Edge Function\
 ↓\
Database\
 ↓\
Error/log\
```\
\
---\
\
# 74. Security events\
\
Create a dedicated:\
\
### `/admin/security`\
\
with:\
\
```text\
Failed admin logins\
New admin devices/sessions\
MFA changes\
Role changes\
Permission changes\
Suspicious activity\
Mass data access\
Large administrative operations\
Configuration changes\
```\
\
High-risk events can trigger notifications.\
\
---\
\
# 75. Admin session management\
\
An admin should be able to view their own sessions:\
\
```text\
CURRENT SESSION\
iPhone\
Nigeria\
Active now\
\
OTHER SESSIONS\
Mac\
Last active: 2 hours ago\
\
Windows\
Last active: yesterday\
```\
\
Security action:\
\
```text\
Revoke session\
```\
\
A Super Admin/security role may be permitted to revoke another staff member's sessions.\
\
---\
\
# 76. Emergency controls\
\
A security administrator can have an emergency mode:\
\
```text\
SYSTEM SECURITY\
────────────────────\
\
[Lock new admin logins]\
\
[Disable high-risk operations]\
\
[Require MFA for all staff]\
\
[Pause transfer approvals]\
\
[Emergency maintenance mode]\
```\
\
These should be carefully permissioned, audited and designed so that emergency controls cannot themselves be abused.\
\
---\
\
# 77. System health\
\
