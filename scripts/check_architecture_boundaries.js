#!/usr/bin/env node
/**
 * Architecture Boundary Enforcement Script
 * Fails if any UI component, page, layout, hook, or context imports Firebase SDK
 * directly instead of going through src/backend/ or BackendContext.
 */
import fs from 'fs';
import path from 'path';

const PROTECTED_DIRS = [
  'src/components',
  'src/pages',
  'src/layouts',
  'src/hooks',
  'src/context'
];

const FORBIDDEN_PATTERNS = [
  /from\s+['"]firebase\//,
  /from\s+['"][^'"]*\/firebase(?:\.js)?['"]/,
  /from\s+['"][^'"]*\/backend\//
];

function scanDir(dir, violations = []) {
  if (!fs.existsSync(dir)) return violations;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      scanDir(full, violations);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry)) {
      const content = fs.readFileSync(full, 'utf-8');
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(content)) {
          violations.push({ file: full, pattern: pattern.toString() });
        }
      }
    }
  }
  return violations;
}

const allViolations = [];
for (const d of PROTECTED_DIRS) {
  scanDir(path.resolve(process.cwd(), d), allViolations);
}

if (allViolations.length > 0) {
  console.error('❌ [Architecture Boundary Violation] Direct Firebase/backend imports found:');
  for (const v of allViolations) {
    console.error(`  - ${v.file} matched ${v.pattern}`);
  }
  process.exit(1);
}

console.log('✓ [Architecture Boundary] 0 direct Firebase/backend imports in UI, hooks, or contexts.');
