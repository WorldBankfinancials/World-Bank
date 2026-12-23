import os
import re

missing_imports = []
print("=== SCANNING FOR BROKEN RELATIVE IMPORTS IN CLIENT & SERVER ===")

for root, dirs, files in os.walk('.'):
    if any(s in root for s in ['node_modules', '.git', 'dist', '.aistudio']):
        continue
    for f in files:
        if f.endswith(('.ts', '.tsx')):
            p = os.path.join(root, f)
            with open(p, 'r', errors='ignore') as file:
                content = file.read()
                matches = re.findall(r'(?:import|from)\s+[\'\"`]([\.\/][^\'\"`]+|@\/[^\'\"`]+)[\'\"`]', content)
                for m in matches:
                    if m.startswith('@/'):
                        target = os.path.join('client/src', m[2:])
                    elif m.startswith('@shared/'):
                        target = os.path.join('shared', m[8:])
                    elif m.startswith('.'):
                        target = os.path.normpath(os.path.join(root, m))
                    else:
                        continue
                    
                    found = False
                    for ext in ['', '.ts', '.tsx', '.js', '.jsx', '.json', '.d.ts', '/index.ts', '/index.tsx', '/index.js']:
                        cand = target + ext
                        if os.path.exists(cand) and not os.path.isdir(cand):
                            found = True
                            break
                    if not found and not m.endswith(('.css', '.svg', '.png', '.jpg', '.webp')):
                        missing_imports.append((p, m, target))

print(f"Total missing/broken imports found: {len(missing_imports)}")
for p, m, target in missing_imports[:30]:
    print(f"❌ {p} -> {m} (looked at: {target})")
