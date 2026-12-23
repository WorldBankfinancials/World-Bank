import os
import re

print("=== SCANNING FOR POTENTIALLY RISKY UNGUARDED PROPERTY ACCESS ===")

risky_patterns = [
    (r'\buserProfile\.(?!email|id|role)([a-zA-Z0-9_]+)\b', 'userProfile without optional chaining'),
    (r'\bselectedCustomer\.([a-zA-Z0-9_]+)\b', 'selectedCustomer without optional chaining'),
    (r'\bselectedTicket\.([a-zA-Z0-9_]+)\b', 'selectedTicket without optional chaining'),
    (r'\baccount\.(balance|accountNumber)\b', 'account balance/number without optional chaining'),
]

issues = []
for root, dirs, files in os.walk('client/src/pages'):
    for f in files:
        if f.endswith('.tsx'):
            p = os.path.join(root, f)
            with open(p, 'r', errors='ignore') as file:
                lines = file.readlines()
                for idx, line in enumerate(lines, 1):
                    # ignore comments or type definitions
                    if line.strip().startswith('//') or line.strip().startswith('*') or 'interface ' in line or 'type ' in line:
                        continue
                    for pat, desc in risky_patterns:
                        if re.search(pat, line) and '?.' not in line and 'if (' not in line:
                            issues.append((p, idx, line.strip()[:70], desc))

print(f"Total potential unguarded access points checked: {len(issues)}")
for p, idx, snippet, desc in issues[:15]:
    print(f"⚠️ {p}:{idx} -> {snippet} ({desc})")
