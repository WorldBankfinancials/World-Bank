import os
import re

print("=== DEEP FORENSIC SCAN FOR HARDCODED DATA & DEMO VALUES ===")

patterns = [
    (r'\b[a-zA-Z0-9_.+-]+@gmail\.com\b', 'hardcoded @gmail.com address'),
    (r'\bdemo_[a-zA-Z0-9_]+\b', 'demo_ prefix variable or token'),
    (r'\b4789-5532-1098-7654\b', 'hardcoded account number 4789-5532...'),
    (r'\b(John Doe|Jane Doe|Alice Smith|Bob Jones)\b', 'mock placeholder name'),
    (r'\$2[abxy]?\$\d{2}\$[a-zA-Z0-9./]{53}', 'hardcoded bcrypt hash literal in client'),
    (r'Bearer\s+[a-zA-Z0-9_\-\.]{20,}', 'hardcoded Bearer token in file'),
]

findings = []

for root, dirs, files in os.walk('.'):
    if any(s in root for s in ['node_modules', '.git', 'dist', '.aistudio', 'scripts', '.cache']):
        continue
    for f in files:
        if f.endswith(('.ts', '.tsx', '.js', '.json')):
            p = os.path.join(root, f)
            with open(p, 'r', errors='ignore') as file:
                lines = file.readlines()
                for idx, line in enumerate(lines, 1):
                    # Skip test or documentation files
                    if 'SETUP_GUIDE' in p or 'test' in p:
                        continue
                    for pat, desc in patterns:
                        matches = re.findall(pat, line)
                        for m in matches:
                            findings.append((p, idx, desc, m, line.strip()))

print(f"Total suspicious hardcoded items found: {len(findings)}")
for p, idx, desc, val, line in findings[:40]:
    print(f"⚠️  {p}:{idx} [{desc}] -> {val}")
    print(f"    Line: {line[:90]}\n")
