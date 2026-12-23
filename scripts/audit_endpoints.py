import os, re

client_dir = 'client/src'
server_file = 'server/fix-routes.ts'
transfer_file = 'server/routes-transfer.ts'
index_file = 'server/index.ts'

with open(server_file) as f:
    server_code = f.read()
with open(transfer_file) as f:
    transfer_code = f.read()
with open(index_file) as f:
    index_code = f.read()

server_all = server_code + '\n' + transfer_code + '\n' + index_code

client_endpoints = set()
for root, dirs, files in os.walk(client_dir):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            path = os.path.join(root, file)
            with open(path) as f:
                content = f.read()
            matches = re.findall(r'[\'\"`]((?:/api/)[a-zA-Z0-9_\-/\${}:]+)[\'\"`]', content)
            for m in matches:
                clean = re.sub(r'\$\{[^}]+\}', ':param', m)
                client_endpoints.add((clean, file))

print(f'Total distinct API endpoints called from client: {len(client_endpoints)}')

missing = []
for ep, file in sorted(client_endpoints):
    base = ep.split('?')[0]
    base_placeholder = base.replace(':param', 'PLACEHOLDER_PARAM')
    pattern_str = re.escape(base_placeholder).replace('PLACEHOLDER_PARAM', r':[a-zA-Z0-9_]+')
    if not re.search(pattern_str, server_all):
        missing.append((ep, file))

print(f'\n=== GENUINELY UNMATCHED CLIENT ENDPOINTS: {len(missing)} ===')
for ep, file in missing:
    print(f'{ep:<55} (called in {file})')
