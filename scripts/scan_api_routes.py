import os
import re

print("=== SCANNING CLIENT API CALLS VS SERVER REGISTERED ROUTES ===")

# 1. Extract all client API calls
client_endpoints = set()
pattern = re.compile(r'[\'\"`](/api/[a-zA-Z0-9_\-\/:]+)[\'\"`]')

for root, dirs, files in os.walk('client/src'):
    for f in files:
        if f.endswith(('.ts', '.tsx')):
            with open(os.path.join(root, f), 'r', errors='ignore') as file:
                content = file.read()
                matches = pattern.findall(content)
                for m in matches:
                    # normalize template literals or query params
                    clean = m.split('?')[0].split('${')[0].rstrip('/')
                    if clean.startswith('/api/'):
                        client_endpoints.add((clean, os.path.join(root, f)))

print(f"Total unique client API endpoint prefixes found: {len(set(c[0] for c in client_endpoints))}")

# 2. Extract all server registered routes
server_routes = []
route_pattern = re.compile(r'app\.(get|post|put|patch|delete)\s*\(\s*[\'\"`](/api/[^\'\"`]+)[\'\"`]')

for root, dirs, files in os.walk('server'):
    for f in files:
        if f.endswith(('.ts', '.js')):
            with open(os.path.join(root, f), 'r', errors='ignore') as file:
                content = file.read()
                matches = route_pattern.findall(content)
                for method, route in matches:
                    server_routes.append((method.upper(), route))

print(f"Total server API route handlers found: {len(server_routes)}")

# 3. Match client calls against server routes
unmatched = []
server_paths = [r[1] for r in server_routes]

def route_matches(client_path, server_path):
    # exact match
    if client_path == server_path:
        return True
    # parameterized match, e.g. /api/users/:id matches /api/users/ or /api/users
    server_regex = '^' + re.sub(r':[a-zA-Z0-9_]+', '[^/]+', server_path) + '$'
    if re.match(server_regex, client_path):
        return True
    # prefix match for dynamic string interpolations
    if server_path.startswith(client_path) or client_path.startswith(server_path.split('/:')[0]):
        return True
    return False

for endpoint, source in sorted(client_endpoints, key=lambda x: x[0]):
    matched = False
    for sp in server_paths:
        if route_matches(endpoint, sp):
            matched = True
            break
    if not matched:
        unmatched.append((endpoint, source))

print(f"\nUnmatched Client API Calls: {len(unmatched)}")
for ep, src in unmatched:
    print(f"⚠️  {ep:<40} called in {src}")
