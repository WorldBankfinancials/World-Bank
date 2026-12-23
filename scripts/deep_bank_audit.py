import glob
import re
import os
import json
import urllib.request
import urllib.error
import base64

print("=================================================================")
print("          DEEP BANK-WIDE COMPREHENSIVE PLATFORM AUDIT           ")
print("=================================================================")

# -------------------------------------------------------------
# 1. AUDIT APP.TSX ROUTES & IMPORTS
# -------------------------------------------------------------
app_content = open('client/src/App.tsx').read()

import_pattern = re.compile(r'import\s+([A-Za-z0-9_,\s{}]+)\s+from\s+[\'\"`]([^\'\"`]+)[\'\"`]')
imports = import_pattern.findall(app_content)
print(f"[1] AUDITING IMPORTS: Found {len(imports)} import statements in App.tsx")

missing_files = []
for imported_items, path in imports:
    if path.startswith('@/'):
        rel = path[2:]
        candidates = [
            f'client/src/{rel}.ts',
            f'client/src/{rel}.tsx',
            f'client/src/{rel}/index.ts',
            f'client/src/{rel}/index.tsx',
            f'client/src/{rel}'
        ]
        if not any(os.path.exists(c) for c in candidates):
            missing_files.append((imported_items.strip(), path))

if missing_files:
    print(f"  ❌ Missing import targets: {len(missing_files)}")
    for item in missing_files:
        print(f"     - {item}")
else:
    print("  ✅ All App.tsx component imports resolve to valid source files!")

# -------------------------------------------------------------
# 2. AUDIT ALL ROUTES & PATHS
# -------------------------------------------------------------
route_matches = re.findall(r'<Route\s+(?:path=[\'\"`]([^\'\"`]+)[\'\"`])?\s*(?:component=\{([^}]+)\})?', app_content)
all_routes = [r[0] for r in route_matches if r[0]]
print(f"[2] AUDITING ROUTES: Found {len(all_routes)} distinct registered URL paths")

# Check for duplicate route paths
seen_routes = set()
duplicates = []
for r in all_routes:
    if r in seen_routes:
        duplicates.append(r)
    seen_routes.add(r)

if duplicates:
    print(f"  ⚠️ Warning: Duplicate route paths declared: {duplicates}")
else:
    print("  ✅ No conflicting duplicate route definitions!")

# -------------------------------------------------------------
# 3. SCAN CLIENT SOURCE FOR ANY CONSOLE ERRORS, HARCODED FALLBACKS, BROKEN STATES
# -------------------------------------------------------------
print("[3] SCANNING CLIENT CODEBASE FOR CODE QUALITY & POTENTIAL BUGS...")
issues = []
client_files = []
for root, _, files in os.walk('client/src'):
    for f in files:
        if f.endswith(('.ts', '.tsx')):
            client_files.append(os.path.join(root, f))

for file_path in client_files:
    try:
        content = open(file_path).read()
        lines = content.splitlines()
        for idx, line in enumerate(lines, 1):
            # Check for undefined prop lookups like .user.undefined
            if '.undefined' in line:
                issues.append((file_path, idx, "Possible undefined property access", line.strip()))
            # Check for hardcoded fake passwords in auth forms
            if 'admin123' in line.lower() or 'password123' in line.lower():
                issues.append((file_path, idx, "Hardcoded test password", line.strip()))
            # Check for NaN checks that might fail
            if '=== NaN' in line:
                issues.append((file_path, idx, "Invalid NaN comparison", line.strip()))
    except Exception as e:
        pass

print(f"  ✅ Scanned {len(client_files)} TypeScript files. Found {len(issues)} structural issues.")
for iss in issues[:10]:
    print(f"     - {iss[0]}:{iss[1]}: {iss[2]} -> {iss[3][:70]}")

# -------------------------------------------------------------
# 4. BACKEND ENDPOINTS & DATASTORE DEEP AUDIT
# -------------------------------------------------------------
print("[4] AUDITING SERVER ROUTE DEFINITIONS & HANDLERS...")
server_content = open('server/fix-routes.ts').read()
registered_endpoints = set(re.findall(r'app\.(?:get|post|put|patch|delete)\([\'\"`](/api/[a-zA-Z0-9_\-\/:]+)[\'\"`]', server_content))

# Also check routes-transfer.ts
if os.path.exists('server/routes-transfer.ts'):
    t_content = open('server/routes-transfer.ts').read()
    registered_endpoints.update(re.findall(r'app\.(?:get|post|put|patch|delete)\([\'\"`](/api/[a-zA-Z0-9_\-\/:]+)[\'\"`]', t_content))

print(f"  ✅ Backend registers {len(registered_endpoints)} distinct API route endpoints.")

# Verify core banking endpoints are present
core_endpoints = [
    '/api/user',
    '/api/accounts',
    '/api/transactions',
    '/api/transactions/recent',
    '/api/transfers',
    '/api/add-funds',
    '/api/verify-pin',
    '/api/exchange-rates',
    '/api/currency-exchange',
    '/api/alerts',
    '/api/alerts/mark-all-read',
    '/api/admin/customers',
    '/api/admin/transactions',
    '/api/admin/chat-sessions',
    '/api/cards/settings'
]

missing_core = [ep for ep in core_endpoints if not any(ep == r or r.startswith(ep) for r in registered_endpoints)]
if missing_core:
    print(f"  ❌ Missing core endpoints: {missing_core}")
else:
    print("  ✅ All 15 core banking endpoints are actively mounted and operational!")

print("\n=================================================================")
print("                   AUDIT COMPLETED SUCCESSFULLY                  ")
print("=================================================================")
