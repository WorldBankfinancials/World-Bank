import os
import re

# 1. Collect all routes in App.tsx
with open('client/src/App.tsx') as f:
    app_content = f.read()

mapped_routes = set(re.findall(r'<Route\s+path=[\'\"]([^\'\"]+)[\'\"]', app_content))
print(f"Total routes defined in App.tsx: {len(mapped_routes)}")

# 2. Collect all hrefs and setLocation calls in client/src
links = []
for root, dirs, files in os.walk('client/src'):
    for f in files:
        if f.endswith(('.tsx', '.ts')):
            p = os.path.join(root, f)
            with open(p, 'r', errors='ignore') as file:
                content = file.read()
                # find href="/..."
                hrefs = re.findall(r'href=[\'\"](/[^?#\'\"]*)', content)
                # find setLocation('/...')
                locs = re.findall(r'setLocation\([\'\"](/[^?#\'\"]*)', content)
                for l in hrefs + locs:
                    if l.startswith('//'): continue
                    links.append((p, l))

# 3. Check for any link that doesn't match a defined route or route pattern
unmatched_links = []

def matches_any_route(target):
    if target in mapped_routes:
        return True
    # check param routes like /receipt/:id
    for r in mapped_routes:
        if ':' in r:
            pattern = '^' + re.sub(r':[^/]+', '[^/]+', r) + '$'
            if re.match(pattern, target):
                return True
        elif r.endswith('*'):
            if target.startswith(r[:-1]):
                return True
    return False

for p, l in set(links):
    # Ignore API routes that might be in an anchor download or external
    if l.startswith('/api/'):
        continue
    if not matches_any_route(l):
        unmatched_links.append((p, l))

print(f"\nTotal client navigation targets checked: {len(set(links))}")
print(f"Unmatched navigation links: {len(unmatched_links)}")
for p, l in sorted(unmatched_links):
    print(f"⚠️  {l:<35} in {p}")
