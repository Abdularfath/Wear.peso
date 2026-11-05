import os
import re

def analyze_directory(base_dir):
    results = {}
    for root, dirs, files in os.walk(base_dir):
        for file in files:
            if file.endswith('.jsx') or file.endswith('.js'):
                path = os.path.join(root, file)
                with open(path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    
                # Extract Links
                links = re.findall(r'<Link\s+[^>]*to=["\'](.*?)["\']', content)
                # Extract Navigates
                navigates = re.findall(r'navigate\(["\'](.*?)["\']\)', content)
                # Extract Custom Hooks and Contexts
                hooks = re.findall(r'(use[A-Z][a-zA-Z0-9_]*)', content)
                # Extract Firebase collections
                collections = re.findall(r'(?:collection|doc)\(db,\s*[\'"]([a-zA-Z0-9_]+)[\'"]', content)
                
                results[os.path.relpath(path, base_dir)] = {
                    'links': list(set(links)),
                    'navigates': list(set(navigates)),
                    'hooks': list(set(hooks)),
                    'collections': list(set(collections))
                }
    return results

src_dir = r'D:\AL-Sultan_webstore\src'
data = analyze_directory(src_dir)

import json
with open('analysis.json', 'w') as f:
    json.dump(data, f, indent=2)

print("Analysis complete. Wrote to analysis.json.")
